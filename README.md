# KosMed

**KosMed** merupakan aplikasi web untuk membantu anak kos dan mahasiswa dalam memantau serta mengelola data kesehatan sehari-hari secara terintegrasi, mulai dari pencatatan pola makan, hidrasi, tidur, keluhan kesehatan, stok obat, hingga pengingat otomatis melalui WhatsApp.

## 🌐 Live Deployment

Aplikasi KosMed sudah di-deploy secara publik dan dapat diakses langsung melalui tautan berikut:

* **Live Demo URL:** [https://kosmed.duckdns.org](https://kosmed.duckdns.org)
* **Repository GitHub:** [https://github.com/suciwrrnd/kosmed_popl](https://github.com/suciwrrnd/kosmed_popl)

---

## 📋 Latar Belakang

Anak kos dan mahasiswa memiliki aktivitas yang cukup padat, seperti kuliah, mengerjakan tugas, mengikuti organisasi, dan menjalani berbagai kegiatan sehari-hari, sehingga sering kali kurang memperhatikan kesehatan diri. Kebiasaan sederhana seperti minum air yang cukup, menjaga pola makan, mengatur waktu tidur, memantau stok obat, serta mencatat keluhan kesehatan dapat terabaikan karena kesibukan dan kurangnya pengingat.

Oleh karena itu, KosMed dikembangkan sebagai aplikasi web yang membantu anak kos dan mahasiswa mengatur serta memantau kebiasaan kesehatan sehari-hari dalam satu tempat melalui fitur stok obat, tracker makanan, air minum, reminder, keluhan, tidur, dan ringkasan mingguan.

---

## ✨ Fitur Utama

1. **Autentikasi Pengguna:** Registrasi dan login akun pengguna untuk menyimpan riwayat kesehatan secara personal.
2. **Stok Obat:** Pencatatan daftar obat pribadi beserta jumlah stok dan tanggal kedaluwarsa.
3. **Tracker Makanan & Air Minum:** Pemantauan asupan makanan harian dan target konsumsi air putih.
4. **Tracker Tidur & Keluhan Kesehatan:** Pencatatan durasi/kualitas tidur harian serta catatan keluhan atau gejala kesehatan.
5. **Reminder Otomatis via WhatsApp:** Penjadwalan pengingat minum obat, minum air, atau aktivitas kesehatan yang terhubung langsung ke WhatsApp pengguna.
6. **Ringkasan Mingguan:** Laporan rekapitulasi kondisi kesehatan, kepatuhan minum obat, dan pola hidup dalam satu minggu.

---

## 🛠️ Teknologi & Arsitektur Deployment

* **Frontend:** React (Vite)
* **Backend:** Node.js v22, Express.js
* **Database:** SQLite (`node:sqlite`)
* **Integrasi Notifikasi:** Baileys (WhatsApp Web API)
* **Infrastruktur Cloud & Server:**
  * **Cloud Hosting:** AWS EC2 (Ubuntu 22.04 LTS)
  * **Web Server & Reverse Proxy:** Nginx
  * **Process Manager:** PM2
  * **Domain & Keamanan:** DuckDNS & Let's Encrypt SSL/TLS (HTTPS)

---

## 💻 Cara Menjalankan Secara Lokal (Development)

### Prasyarat
* Node.js versi **22.x** atau lebih baru
* npm

### 1. Clone Repository
```bash
git clone https://github.com/suciwrrnd/kosmed_popl.git
cd kosmed_popl
```

### 2. Jalankan Backend
```bash
cd backend
npm install
npm start
```
*Server backend akan berjalan pada `http://localhost:5000`. Saat pertama kali dijalankan, scan QR Code WhatsApp yang muncul di terminal menggunakan fitur **Perangkat Tertaut** di WhatsApp.*

### 3. Jalankan Frontend
Buka terminal baru, lalu jalankan:
```bash
cd frontend
npm install
npm run dev
```
*Aplikasi frontend akan berjalan pada `http://localhost:5173`.*

---

## 🐳 Docker

Aplikasi juga tersedia dalam bentuk container image melalui Docker Hub:

* **Docker Image:** `nabila539/kosmed-popl:version-UTS`
* **Docker Hub:** [https://hub.docker.com/r/nabila539/kosmed-popl](https://hub.docker.com/r/nabila539/kosmed-popl)

### Menjalankan dengan Docker
```bash
docker pull nabila539/kosmed-popl:version-UTS
docker run -d -p 5000:5000 --name kosmed-app nabila539/kosmed-popl:version-UTS
```

---

## 👥 Kelompok

* **Rozatun Nabila**
* **Suci Wiranda**
