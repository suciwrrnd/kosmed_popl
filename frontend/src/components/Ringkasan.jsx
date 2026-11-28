import React, { useState, useEffect } from 'react';
import DataService from '../services/DataService';

export default function Ringkasan() {
  const [air, setAir] = useState({ jumlah: 0, target: 8 });
  const [makanan, setMakanan] = useState([]);
  const [obat, setObat] = useState([]);
  const [tidur, setTidur] = useState([]);
  const [keluhan, setKeluhan] = useState([]);
  const [chartMode, setChartMode] = useState('skor'); // 'skor' | 'tidur' | 'makan'
  const [hoveredIdx, setHoveredIdx] = useState(null);

  useEffect(() => {
    Promise.all([
      DataService.getAir(),
      DataService.getMakanan(),
      DataService.getObat(),
      DataService.getTidur(),
      DataService.getKeluhan()
    ]).then(([a, m, o, t, k]) => {
      setAir(a);
      setMakanan(m);
      setObat(o);
      setTidur(t);
      setKeluhan(k);
    });
  }, []);

  const mSehat = makanan.filter(m => m.kategori === 'sehat').length;
  const mCukup = makanan.filter(m => m.kategori === 'cukup_sehat').length;
  const mKurang = makanan.filter(m => m.kategori === 'kurang_sehat').length;
  const rataRataTidur = tidur.length > 0
    ? Math.round(tidur.reduce((acc, t) => acc + (t.durasi || 0), 0) / tidur.length * 10) / 10
    : 0;
  const airPct = Math.min(Math.round((air.jumlah / (air.target || 8)) * 100), 100);

  // Kalkulasi Skor Kesehatan Keseluruhan
  let skor = 65;
  if (air.jumlah >= air.target) skor += 15;
  else if (air.jumlah >= Math.ceil(air.target / 2)) skor += 8;

  if (rataRataTidur >= 7 && rataRataTidur <= 9) skor += 10;
  else if (rataRataTidur >= 5) skor += 5;

  if (mSehat > mKurang) skor += 10;
  else if (mSehat + mCukup > 0) skor += 5;

  if (keluhan.some(k => k.intensitas === 'berat')) skor -= 10;
  skor = Math.max(0, Math.min(skor, 100));

  const skorLabel = skor >= 85 ? 'Sangat Prima' : skor >= 70 ? 'Cukup Baik' : 'Perlu Perhatian';
  const ringColor = skor >= 85 ? 'var(--color-safe)' : skor >= 70 ? '#d97706' : 'var(--maroon)';

  // Parameter SVG Donut Ring
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (skor / 100) * circumference;

  // Bangun data 7 hari terakhir (H-6 s.d. Hari Ini)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const isoDate = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
    const idDate = d.toLocaleDateString('id-ID');
    const labelHari = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });

    const tidurHariIni = tidur.filter(t => t.tanggal === isoDate);
    const durasiTidur = tidurHariIni.length > 0
      ? tidurHariIni.reduce((sum, t) => sum + (Number(t.durasi) || 0), 0)
      : 0;

    const makanHariIni = makanan.filter(m => m.tanggal === idDate || m.tanggal === isoDate);
    const jmlMakanSehat = makanHariIni.filter(m => m.kategori === 'sehat' || m.kategori === 'cukup_sehat').length;

    const keluhanHariIni = keluhan.filter(k => k.tanggal === isoDate);
    const isToday = i === 6;

    // Hitung skor harian
    let dailyScore = 60;
    if (isToday && air.jumlah >= air.target) dailyScore += 15;
    else if (isToday && air.jumlah > 0) dailyScore += 8;
    if (durasiTidur >= 7) dailyScore += 15;
    else if (durasiTidur > 0) dailyScore += 7;
    if (jmlMakanSehat > 0) dailyScore += 10;
    if (keluhanHariIni.length > 0) dailyScore -= 10;
    dailyScore = Math.max(20, Math.min(100, dailyScore));

    return {
      isoDate,
      labelHari,
      isToday,
      skor: dailyScore,
      tidur: Math.round(durasiTidur * 10) / 10,
      makanSehat: jmlMakanSehat,
      keluhanCount: keluhanHariIni.length,
    };
  });

  const getBarValue = (day) => {
    if (chartMode === 'tidur') return { val: day.tidur, max: 10, unit: 'j', color: 'var(--color-purple)' };
    if (chartMode === 'makan') return { val: day.makanSehat, max: 5, unit: 'x', color: 'var(--color-green)' };
    return { val: day.skor, max: 100, unit: '', color: 'var(--maroon)' };
  };

  return (
    <div className="tab-view animate-slide-up">
      <div className="page-header mb-4">
        <h2 className="page-title"><i className="fa-solid fa-chart-bar me-2"></i>Ringkasan Kesehatan</h2>
        <p className="page-subtitle">Visualisasi skor & rekapitulasi kondisi kesehatanmu 7 hari terakhir</p>
      </div>

      <div className="row g-4 mb-4">
        {/* Kartu Skor Kesehatan (SVG Circular Progress) */}
        <div className="col-md-4">
          <div className="km-card p-4 text-center skor-card h-100 d-flex flex-column justify-content-center">
            <h6 className="km-card-label mb-3">Skor Kesehatan Hari Ini</h6>
            <div className="skor-circle-wrap">
              <svg className="skor-svg" viewBox="0 0 140 140">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="var(--ivory-mid)"
                  strokeWidth="12"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 70 70)"
                  style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                />
              </svg>
              <div className="skor-number">{skor}</div>
            </div>
            <div className="skor-label">{skorLabel}</div>
            <small className="text-muted mt-1">Skala penilaian 0 – 100</small>
          </div>
        </div>

        {/* Kartu Statistik Ringkas 2x2 */}
        <div className="col-md-8">
          <div className="row g-3 h-100">
            <div className="col-6">
              <div className="km-card p-3 h-100">
                <h6 className="km-card-label"><i className="fa-solid fa-droplet me-1 text-blue"></i>Air Minum</h6>
                <div className="km-stat-big">{air.jumlah}<span className="km-stat-sep">/</span>{air.target}</div>
                <div className="km-stat-unit">gelas — {airPct}%</div>
              </div>
            </div>
            <div className="col-6">
              <div className="km-card p-3 h-100">
                <h6 className="km-card-label"><i className="fa-solid fa-moon me-1 text-purple"></i>Rata-rata Tidur</h6>
                <div className="km-stat-big">{rataRataTidur}</div>
                <div className="km-stat-unit">jam / malam</div>
              </div>
            </div>
            <div className="col-6">
              <div className="km-card p-3 h-100">
                <h6 className="km-card-label"><i className="fa-solid fa-utensils me-1 text-green"></i>Pola Makan</h6>
                <div style={{ fontSize: '.85rem', marginTop: '8px' }}>
                  <div className="d-flex justify-content-between"><span>✅ Sehat</span><strong>{mSehat}x</strong></div>
                  <div className="d-flex justify-content-between"><span>⚠️ Cukup</span><strong>{mCukup}x</strong></div>
                  <div className="d-flex justify-content-between"><span>❌ Kurang</span><strong>{mKurang}x</strong></div>
                </div>
              </div>
            </div>
            <div className="col-6">
              <div className="km-card p-3 h-100">
                <h6 className="km-card-label"><i className="fa-solid fa-notes-medical me-1 text-maroon"></i>Keluhan</h6>
                <div className="km-stat-big">{keluhan.length}</div>
                <div className="km-stat-unit">catatan riwayat</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grafik Interaktif 7 Hari Terakhir (KOS-17) */}
      <div className="km-card p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h5 className="fw-semibold text-maroon mb-0">
              <i className="fa-solid fa-chart-column me-2"></i>Grafik Tren Kesehatan 7 Hari Terakhir
            </h5>
            <small className="text-muted">Arahkan kursor atau klik batang grafik untuk melihat detail harian</small>
          </div>
          <div className="d-flex gap-2">
            <button
              type="button"
              className={`filter-btn ${chartMode === 'skor' ? 'active' : ''}`}
              onClick={() => setChartMode('skor')}
            >
              Skor Harian
            </button>
            <button
              type="button"
              className={`filter-btn ${chartMode === 'tidur' ? 'active' : ''}`}
              onClick={() => setChartMode('tidur')}
            >
              Jam Tidur
            </button>
            <button
              type="button"
              className={`filter-btn ${chartMode === 'makan' ? 'active' : ''}`}
              onClick={() => setChartMode('makan')}
            >
              Makan Sehat
            </button>
          </div>
        </div>

        {/* Detail Tooltip Bar yang Dipilih */}
        {hoveredIdx !== null && last7Days[hoveredIdx] && (
          <div className="p-2 px-3 mb-3 rounded d-flex flex-wrap justify-content-between align-items-center" style={{ background: 'var(--ivory-mid)', border: '1px solid var(--border-color)', fontSize: '.84rem' }}>
            <strong>📅 {last7Days[hoveredIdx].labelHari} {last7Days[hoveredIdx].isToday ? '(Hari Ini)' : ''}</strong>
            <div className="d-flex gap-3">
              <span>Skor: <strong>{last7Days[hoveredIdx].skor}/100</strong></span>
              <span>Tidur: <strong>{last7Days[hoveredIdx].tidur} jam</strong></span>
              <span>Makan Sehat: <strong>{last7Days[hoveredIdx].makanSehat}x</strong></span>
              <span>Keluhan: <strong>{last7Days[hoveredIdx].keluhanCount}</strong></span>
            </div>
          </div>
        )}

        <div className="bar-chart-wrap mt-3" style={{ height: '165px', paddingTop: '12px' }}>
          {last7Days.map((day, idx) => {
            const metric = getBarValue(day);
            const heightPct = Math.min(100, Math.max(8, Math.round((metric.val / metric.max) * 100)));
            const isSelected = hoveredIdx === idx;
            return (
              <div
                key={day.isoDate}
                className="bar-item"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => setHoveredIdx(idx)}
              >
                <span className="bar-val">{metric.val}{metric.unit}</span>
                <div
                  className="bar-fill"
                  style={{
                    height: `${heightPct}%`,
                    background: metric.color,
                    opacity: isSelected ? 1 : day.isToday ? 0.95 : 0.72,
                    transform: isSelected ? 'scaleY(1.04)' : 'none',
                    boxShadow: isSelected ? '0 4px 12px rgba(128,0,0,0.25)' : 'none',
                  }}
                ></div>
                <span className="bar-label" style={{ fontWeight: day.isToday ? '700' : '400', color: day.isToday ? 'var(--maroon)' : undefined }}>
                  {day.isToday ? 'Hari Ini' : day.labelHari}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rekomendasi Mingguan */}
      <div className="km-card p-4">
        <h5 className="fw-semibold text-maroon mb-3"><i className="fa-solid fa-lightbulb me-2"></i>Rekomendasi Mingguan</h5>
        <ul style={{ paddingLeft: '20px', lineHeight: '2', marginBottom: 0 }}>
          {air.jumlah < air.target && <li>Tambah konsumsi air minum, masih kurang <strong>{air.target - air.jumlah} gelas</strong> lagi.</li>}
          {rataRataTidur < 7 && rataRataTidur > 0 && <li>Tingkatkan durasi tidurmu, rata-rata masih <strong>{rataRataTidur} jam</strong> (disarankan 7–8 jam).</li>}
          {mKurang > mSehat && <li>Kurangi makanan kurang sehat, perbanyak konsumsi sayuran hijau, buah-buahan, dan protein kukus/rebus.</li>}
          {obat.some(o => parseInt(o.stok) <= 1) && <li>Segera beli stok obat yang hampir habis!</li>}
          {keluhan.length > 0 && <li>Keluhan terakhir: <strong>{keluhan[0].jenis}</strong> — {keluhan[0].rekomendasi}</li>}
          {air.jumlah >= air.target && rataRataTidur >= 7 && mSehat >= mKurang && keluhan.length === 0 && (
            <li className="text-success">Pertahankan! Pola hidupmu sudah sangat baik hari ini. 🎉</li>
          )}
        </ul>
      </div>
    </div>
  );
}