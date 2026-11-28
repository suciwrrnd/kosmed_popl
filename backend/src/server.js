require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cron = require('node-cron');

const db = require('./db');
const authMiddleware = require('./middleware/authMiddleware');
const { sendWhatsAppMessage } = require('./services/whatsappService');
const { analyzeFood, analyzeKeluhan } = require('./services/recommendationService');
const { writeLog, loggerMiddleware, getLogsHandler } = require('./logger');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'kosmed_popl_secret_key_2026';

app.use(cors());
app.use(express.json());
app.use(loggerMiddleware);
app.get('/api/logs', getLogsHandler);

// Helper tanggal hari ini (YYYY-MM-DD)
const getTodayStr = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });

// ============================================================
// 1. AUTHENTICATION & USER PROFILE
// ============================================================
app.post('/api/auth/register', (req, res) => {
  const { nama, username, password, no_wa } = req.body;
  if (!nama || !username || !password || !no_wa) {
    return res.status(400).json({ message: 'Semua field (Nama, Username, Password, No. WhatsApp) wajib diisi.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password minimal 6 karakter.' });
  }

  try {
    const hashed = bcrypt.hashSync(password, 10);
    const stmt = db.prepare('INSERT INTO users (nama, username, password, no_wa) VALUES (?, ?, ?, ?)');
    const info = stmt.run(nama.trim(), username.trim().toLowerCase(), hashed, no_wa.trim());

    const userId = info.lastInsertRowid;
    db.prepare('INSERT INTO air (user_id, tanggal, jumlah, target) VALUES (?, ?, 0, 8)').run(userId, getTodayStr());

    const user = { id: userId, nama: nama.trim(), username: username.trim().toLowerCase(), no_wa: no_wa.trim() };
    const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });

    // Kirim pesan selamat datang ke WA user
    sendWhatsAppMessage(
      user.no_wa,
      `Halo *${user.nama}*! 👋\nAkun *KosMed* kamu berhasil terdaftar.\nNomor ini akan menerima peringatan otomatis jika stok obatmu menipis/habis serta jadwal reminder kesehatan harianmu.`
    );

    res.status(201).json({ token, user });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ message: 'Username sudah digunakan, silakan pilih username lain.' });
    }
    res.status(500).json({ message: 'Gagal mendaftar: ' + err.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan password wajib diisi.' });
  }

  const row = db.prepare('SELECT * FROM users WHERE username = ?').get(username.trim().toLowerCase());
  if (!row || !bcrypt.compareSync(password, row.password)) {
    return res.status(401).json({ message: 'Username atau password salah.' });
  }

  const user = { id: row.id, nama: row.nama, username: row.username, no_wa: row.no_wa };
  const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const row = db.prepare('SELECT id, nama, username, no_wa FROM users WHERE id = ?').get(req.user.id);
  if (!row) return res.status(404).json({ message: 'User tidak ditemukan.' });
  res.json(row);
});

app.put('/api/auth/profile', authMiddleware, (req, res) => {
  const { nama, no_wa } = req.body;
  if (!nama || !no_wa) return res.status(400).json({ message: 'Nama dan No. WhatsApp wajib diisi.' });
  db.prepare('UPDATE users SET nama = ?, no_wa = ? WHERE id = ?').run(nama.trim(), no_wa.trim(), req.user.id);
  const updated = db.prepare('SELECT id, nama, username, no_wa FROM users WHERE id = ?').get(req.user.id);
  res.json(updated);
});

// ============================================================
// 2. STOK OBAT + AUTO WHATSAPP ALERT JIKA STOK KRITIS/HABIS
// ============================================================
app.get('/api/obat', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM obat WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json(rows);
});

app.post('/api/obat', authMiddleware, async (req, res) => {
  const { nama, kegunaan, stok } = req.body;
  const stokInt = Math.max(0, parseInt(stok) || 0);
  const info = db.prepare('INSERT INTO obat (user_id, nama, kegunaan, stok) VALUES (?, ?, ?, ?)')
    .run(req.user.id, nama, kegunaan, stokInt);

  const created = db.prepare('SELECT * FROM obat WHERE id = ?').get(info.lastInsertRowid);

  // Jika stok awal langsung <= 1, kirim peringatan WA
  if (stokInt <= 1) {
    const user = db.prepare('SELECT nama, no_wa FROM users WHERE id = ?').get(req.user.id);
    const statusText = stokInt === 0 ? '*HABIS (0)*' : '*KRITIS (sisa 1)*';
    await sendWhatsAppMessage(
      user.no_wa,
      `⚠️ *Peringatan Stok Obat KosMed*\n\nHalo ${user.nama}, stok obat *${nama}* (${kegunaan}) kamu saat ini ${statusText}.\nSegera restock agar tetap aman saat dibutuhkan!`
    );
  }

  res.status(201).json(created);
});

app.patch('/api/obat/:id/stok', authMiddleware, async (req, res) => {
  const { change } = req.body;
  const obat = db.prepare('SELECT * FROM obat WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!obat) return res.status(404).json({ message: 'Obat tidak ditemukan.' });

  const newStok = Math.max(0, obat.stok + (parseInt(change) || 0));
  db.prepare('UPDATE obat SET stok = ? WHERE id = ?').run(newStok, obat.id);

  let waNotified = false;
  // Kirim notifikasi WA jika stok berkurang dan mencapai <= 1
  if (change < 0 && newStok <= 1) {
    const user = db.prepare('SELECT nama, no_wa FROM users WHERE id = ?').get(req.user.id);
    const statusText = newStok === 0 ? '*SUDAH HABIS (0)* 🚨' : '*HAMPIR HABIS (sisa 1)* ⚠️';
    await sendWhatsAppMessage(
      user.no_wa,
      `⚠️ *Peringatan Stok Obat KosMed*\n\nHalo ${user.nama}, stok obat *${obat.nama}* (${obat.kegunaan}) kamu ${statusText}.\nJangan lupa beli persediaan baru ya!`
    );
    waNotified = true;
  }

  const updated = db.prepare('SELECT * FROM obat WHERE id = ?').get(obat.id);
  res.json({ ...updated, waNotified });
});

app.delete('/api/obat/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM obat WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

// ============================================================
// 3. MAKANAN + SMART NUTRITION RECOMMENDATION
// ============================================================
app.get('/api/makanan', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM makanan WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json(rows);
});

app.post('/api/makanan', authMiddleware, (req, res) => {
  const { nama, waktu, kategori } = req.body;
  const analysis = analyzeFood(nama, kategori);
  const tanggal = new Date().toLocaleDateString('id-ID');

  const info = db.prepare(
    'INSERT INTO makanan (user_id, nama, waktu, kategori, rekomendasi, tanggal) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.user.id, nama, waktu, analysis.kategori, analysis.rekomendasi, tanggal);

  const created = db.prepare('SELECT * FROM makanan WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

app.delete('/api/makanan/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM makanan WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

// ============================================================
// 4. TRACKER AIR MINUM
// ============================================================
app.get('/api/air', authMiddleware, (req, res) => {
  const today = getTodayStr();
  let row = db.prepare('SELECT * FROM air WHERE user_id = ?').get(req.user.id);

  if (!row) {
    db.prepare('INSERT INTO air (user_id, tanggal, jumlah, target) VALUES (?, ?, 0, 8)').run(req.user.id, today);
    row = { user_id: req.user.id, tanggal: today, jumlah: 0, target: 8 };
  } else if (row.tanggal !== today) {
    // Reset hitungan gelas otomatis saat berganti hari
    db.prepare('UPDATE air SET tanggal = ?, jumlah = 0 WHERE user_id = ?').run(today, req.user.id);
    row.tanggal = today;
    row.jumlah = 0;
  }

  res.json(row);
});

app.post('/api/air/tambah', authMiddleware, (req, res) => {
  const today = getTodayStr();
  let row = db.prepare('SELECT * FROM air WHERE user_id = ?').get(req.user.id);
  if (!row) {
    db.prepare('INSERT INTO air (user_id, tanggal, jumlah, target) VALUES (?, ?, 1, 8)').run(req.user.id, today);
  } else {
    const currentJumlah = row.tanggal === today ? row.jumlah + 1 : 1;
    db.prepare('UPDATE air SET tanggal = ?, jumlah = ? WHERE user_id = ?').run(today, currentJumlah, req.user.id);
  }
  const updated = db.prepare('SELECT * FROM air WHERE user_id = ?').get(req.user.id);
  res.json(updated);
});

app.put('/api/air/target', authMiddleware, (req, res) => {
  const target = Math.max(1, parseInt(req.body.target) || 8);
  const today = getTodayStr();
  const row = db.prepare('SELECT * FROM air WHERE user_id = ?').get(req.user.id);
  if (!row) {
    db.prepare('INSERT INTO air (user_id, tanggal, jumlah, target) VALUES (?, ?, 0, ?)').run(req.user.id, today, target);
  } else {
    db.prepare('UPDATE air SET target = ? WHERE user_id = ?').run(target, req.user.id);
  }
  const updated = db.prepare('SELECT * FROM air WHERE user_id = ?').get(req.user.id);
  res.json(updated);
});

// ============================================================
// 5. REMINDER + TEST KIRIM WA
// ============================================================
app.get('/api/reminder', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM reminder WHERE user_id = ? ORDER BY waktu ASC').all(req.user.id);
  res.json(rows.map(r => ({ ...r, aktif: Boolean(r.aktif) })));
});

app.post('/api/reminder', authMiddleware, (req, res) => {
  const { judul, waktu, kategori } = req.body;
  const info = db.prepare(
    'INSERT INTO reminder (user_id, judul, waktu, kategori, aktif) VALUES (?, ?, ?, ?, 1)'
  ).run(req.user.id, judul, waktu, kategori || 'lainnya');

  const created = db.prepare('SELECT * FROM reminder WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ ...created, aktif: Boolean(created.aktif) });
});

app.put('/api/reminder/:id', authMiddleware, (req, res) => {
  const { judul, waktu, kategori } = req.body;
  db.prepare('UPDATE reminder SET judul = ?, waktu = ?, kategori = ? WHERE id = ? AND user_id = ?')
    .run(judul, waktu, kategori, req.params.id, req.user.id);
  const updated = db.prepare('SELECT * FROM reminder WHERE id = ?').get(req.params.id);
  res.json({ ...updated, aktif: Boolean(updated.aktif) });
});

app.patch('/api/reminder/:id/toggle', authMiddleware, (req, res) => {
  const row = db.prepare('SELECT * FROM reminder WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!row) return res.status(404).json({ message: 'Reminder tidak ditemukan.' });
  const nextStatus = row.aktif ? 0 : 1;
  db.prepare('UPDATE reminder SET aktif = ? WHERE id = ?').run(nextStatus, row.id);
  res.json({ ...row, aktif: Boolean(nextStatus) });
});

app.delete('/api/reminder/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM reminder WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

// ============================================================
// 6. KELUHAN KESEHATAN + SMART HEALTH RECOMMENDATION + WA ALERT BERAT
// ============================================================
app.get('/api/keluhan', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM keluhan WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json(rows);
});

app.post('/api/keluhan', authMiddleware, async (req, res) => {
  const { jenis, intensitas, tanggal, catatan } = req.body;
  const userObatList = db.prepare('SELECT * FROM obat WHERE user_id = ?').all(req.user.id);
  const rekomendasi = analyzeKeluhan(jenis, intensitas, userObatList);

  const info = db.prepare(
    'INSERT INTO keluhan (user_id, jenis, intensitas, tanggal, catatan, rekomendasi) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.user.id, jenis, intensitas, tanggal, catatan || '', rekomendasi);

  // Kirim ringkasan rekomendasi penanganan ke WA user saat mencatat keluhan
  const user = db.prepare('SELECT nama, no_wa FROM users WHERE id = ?').get(req.user.id);
  await sendWhatsAppMessage(
    user.no_wa,
    `🩺 *Catatan Keluhan & Saran KosMed*\n\nHalo ${user.nama}, kamu baru saja mencatat keluhan *${jenis}* (Intensitas: ${intensitas.toUpperCase()}).\n\n*Rekomendasi Penanganan:*\n${rekomendasi}`
  );

  const created = db.prepare('SELECT * FROM keluhan WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

app.delete('/api/keluhan/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM keluhan WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

// ============================================================
// 7. TRACKER TIDUR
// ============================================================
app.get('/api/tidur', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM tidur WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json(rows);
});

app.post('/api/tidur', authMiddleware, (req, res) => {
  const { tanggal, jam_tidur, jam_bangun, catatan } = req.body;
  const [h1, m1] = jam_tidur.split(':').map(Number);
  const [h2, m2] = jam_bangun.split(':').map(Number);
  let t1 = h1 * 60 + m1;
  let t2 = h2 * 60 + m2;
  if (t2 < t1) t2 += 24 * 60;
  const durasi = Math.round(((t2 - t1) / 60) * 10) / 10;

  const info = db.prepare(
    'INSERT INTO tidur (user_id, tanggal, jam_tidur, jam_bangun, durasi, catatan) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.user.id, tanggal, jam_tidur, jam_bangun, durasi, catatan || '');

  const created = db.prepare('SELECT * FROM tidur WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

app.delete('/api/tidur/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM tidur WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

// ============================================================
// 8. CRON JOB: PENGINGAT JADWAL OTOMATIS KE WHATSAPP (TIAP MENIT)
// ============================================================
cron.schedule('* * * * *', async () => {
  const now = new Date();
  const timeWIB = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' });
  const todayWIB = getTodayStr();

  const dueReminders = db.prepare(`
    SELECT r.*, u.nama as user_nama, u.no_wa 
    FROM reminder r 
    JOIN users u ON r.user_id = u.id 
    WHERE r.aktif = 1 AND r.waktu = ? AND (r.last_sent_date IS NULL OR r.last_sent_date != ?)
  `).all(timeWIB, todayWIB);

  for (const rem of dueReminders) {
    const emojiMap = { obat: '💊', air: '💧', makan: '🍽️', tidur: '🌙', lainnya: '🔔' };
    const emoji = emojiMap[rem.kategori] || '🔔';

    await sendWhatsAppMessage(
      rem.no_wa,
      `${emoji} *Reminder KosMed (${rem.waktu} WIB)*\n\nHalo *${rem.user_nama}*, waktunya:\n👉 *${rem.judul}*\n\nTetap jaga kesehatan ya!`
    );

    db.prepare('UPDATE reminder SET last_sent_date = ? WHERE id = ?').run(todayWIB, rem.id);
    writeLog('INFO', 'CRON-WA', `Reminder "${rem.judul}" terkirim ke ${rem.no_wa}`);
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', service: 'KosMed Backend API' });
});

app.listen(PORT, () => {
  console.log(` KosMed Backend berjalan di http://localhost:${PORT}`);
});