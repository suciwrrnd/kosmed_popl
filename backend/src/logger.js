const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '../data');
const logFile = path.join(logDir, 'kosmed.log');

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

function writeLog(level, source, message) {
  const waktu = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' });
  const barisLog = `[${waktu} WIB] [${level}] [${source}] ${message}\n`;

  if (level === 'ERROR') {
    console.error(barisLog.trim());
  } else {
    console.log(barisLog.trim());
  }

  try {
    fs.appendFileSync(logFile, barisLog, 'utf8');
  } catch (err) {
    console.error('Gagal menulis log:', err.message);
  }
}

function loggerMiddleware(req, res, next) {
  const start = Date.now();

  res.on('finish', () => {
    if (req.originalUrl.startsWith('/api/logs')) return;
    const durasi = Date.now() - start;
    const status = res.statusCode;
    const level = status >= 500 ? 'ERROR' : status >= 400 ? 'WARN' : 'INFO';
    writeLog(level, 'HTTP', `${req.method} ${req.originalUrl} -> ${status} (${durasi}ms)`);
  });

  next();
}

function getLogsHandler(req, res) {
  try {
    if (!fs.existsSync(logFile)) {
      return res.json({ success: true, total: 0, logs: [] });
    }
    const isi = fs.readFileSync(logFile, 'utf8').trim();
    const daftarLog = isi ? isi.split('\n').reverse().slice(0, 100) : [];
    res.json({ success: true, total: daftarLog.length, logs: daftarLog });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { writeLog, loggerMiddleware, getLogsHandler };