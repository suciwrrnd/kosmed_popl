import { useState } from 'react'
import './App.css'
import DataService from './services/DataService'

import Dashboard from './components/Dashboard'
import Obat from './components/Obat'
import Makanan from './components/Makanan'
import Air from './components/Air'
import Reminder from './components/Reminder'
import Keluhan from './components/Keluhan'
import Tidur from './components/Tidur'
import Ringkasan from './components/Ringkasan'

function App() {
  const [user, setUser] = useState(() => DataService.getCurrentUser())
  const [isLoginPanel, setIsLoginPanel] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // State Form Login & Register
  const [loginForm, setLoginForm] = useState({ username: '', password: '' })
  const [regForm, setRegForm] = useState({ nama: '', username: '', no_wa: '', password: '' })

  // State Edit Profil / Nomor WA
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [profileForm, setProfileForm] = useState({ nama: user?.nama || '', no_wa: user?.no_wa || '' })

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const loggedUser = await DataService.login(loginForm.username, loginForm.password)
      setUser(loggedUser)
      setProfileForm({ nama: loggedUser.nama, no_wa: loggedUser.no_wa })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const newUser = await DataService.register(regForm)
      setUser(newUser)
      setProfileForm({ nama: newUser.nama, no_wa: newUser.no_wa })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    try {
      const updated = await DataService.updateProfile(profileForm)
      setUser(updated)
      setShowProfileModal(false)
      alert('Profil & Nomor WhatsApp berhasil diperbarui!')
    } catch (err) {
      alert(err.message)
    }
  }

  const handleLogout = () => {
    DataService.logout()
    setUser(null)
    setActiveTab('dashboard')
    setMobileMenuOpen(false)
  }

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId)
    setMobileMenuOpen(false)
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard setTab={handleSelectTab} />
      case 'obat': return <Obat />
      case 'makanan': return <Makanan />
      case 'air': return <Air />
      case 'reminder': return <Reminder />
      case 'keluhan': return <Keluhan />
      case 'tidur': return <Tidur />
      case 'ringkasan': return <Ringkasan />
      default: return <Dashboard setTab={handleSelectTab} />
    }
  }

  const NavItem = ({ id, icon, label }) => (
    <li className="nav-item">
      <a
        className={`nav-link km-navlink ${activeTab === id ? 'active' : ''}`}
        href="#"
        onClick={(e) => {
          e.preventDefault()
          handleSelectTab(id)
        }}
      >
        <i className={`fa-solid ${icon} me-2 me-xl-1`}></i>{label}
      </a>
    </li>
  )

  if (user) {
    return (
      <div id="main-app">
        <nav className="navbar navbar-expand-xl km-navbar fixed-top">
          <div className="container-fluid px-3 px-md-4">
            <a
              className="navbar-brand km-brand"
              href="#"
              onClick={(e) => {
                e.preventDefault()
                handleSelectTab('dashboard')
              }}
            >
              <i className="fa-solid fa-heart-pulse me-2"></i>KosMed
            </a>

            <button
              className="navbar-toggler km-navbar-toggler border-0"
              type="button"
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <i className={`fa-solid ${mobileMenuOpen ? 'fa-xmark' : 'fa-bars'} text-white fs-4`}></i>
            </button>

            <div className={`collapse navbar-collapse ${mobileMenuOpen ? 'show km-mobile-menu' : ''}`}>
              <ul className="navbar-nav mx-auto gap-1 my-2 my-xl-0">
                <NavItem id="dashboard" icon="fa-gauge" label="Dashboard" />
                <NavItem id="obat" icon="fa-pills" label="Stok Obat" />
                <NavItem id="makanan" icon="fa-utensils" label="Makanan" />
                <NavItem id="air" icon="fa-droplet" label="Air Minum" />
                <NavItem id="reminder" icon="fa-bell" label="Reminder" />
                <NavItem id="keluhan" icon="fa-notes-medical" label="Keluhan" />
                <NavItem id="tidur" icon="fa-moon" label="Tidur" />
                <NavItem id="ringkasan" icon="fa-chart-bar" label="Ringkasan" />
              </ul>

              <div className="d-flex flex-column flex-xl-row align-items-stretch align-items-xl-center gap-2 pt-2 pt-xl-0 border-top border-xl-0 border-light border-opacity-25">
                <button
                  className="btn btn-sm btn-outline-light d-flex align-items-center justify-content-center gap-2"
                  onClick={() => {
                    setProfileForm({ nama: user.nama, no_wa: user.no_wa })
                    setShowProfileModal(true)
                    setMobileMenuOpen(false)
                  }}
                  title="Atur Nomor WhatsApp"
                >
                  <i className="fa-brands fa-whatsapp text-success"></i>
                  <span className="text-truncate" style={{ maxWidth: '140px' }}>{user.nama}</span>
                </button>
                <button
                  className="btn btn-sm btn-outline-light d-flex align-items-center justify-content-center gap-2"
                  onClick={handleLogout}
                  title="Keluar"
                >
                  <i className="fa-solid fa-right-from-bracket"></i>
                  <span className="d-xl-none">Keluar</span>
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Modal Pengaturan Nomor WhatsApp User */}
        {showProfileModal && (
          <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content km-modal p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold text-maroon mb-0"><i className="fa-brands fa-whatsapp text-success me-2"></i>Pengaturan Akun & WhatsApp</h5>
                  <button className="btn-close" onClick={() => setShowProfileModal(false)}></button>
                </div>
                <form onSubmit={handleSaveProfile}>
                  <div className="mb-3">
                    <label className="km-label">Nama Lengkap</label>
                    <input type="text" className="km-input" value={profileForm.nama} onChange={e => setProfileForm({ ...profileForm, nama: e.target.value })} required />
                  </div>
                  <div className="mb-4">
                    <label className="km-label">Nomor WhatsApp Aktif (untuk Notifikasi)</label>
                    <input type="text" className="km-input" placeholder="081234567890" value={profileForm.no_wa} onChange={e => setProfileForm({ ...profileForm, no_wa: e.target.value })} required />
                    <small className="text-muted">Peringatan stok obat habis & jadwal reminder akan dikirim ke nomor ini.</small>
                  </div>
                  <button type="submit" className="btn-km-primary w-100">Simpan Perubahan</button>
                </form>
              </div>
            </div>
          </div>
        )}

        <div className="km-main-content">
          {renderTab()}
        </div>
      </div>
    )
  }

  return (
    <div id="auth-screen">
      <div className="auth-left">
        <div className="auth-brand-wrap animate-fade-in">
          <div className="auth-logo-circle mb-4">
            <i className="fa-solid fa-heart-pulse"></i>
          </div>
          <h1 className="auth-brand-title">KosMed</h1>
          <p className="auth-brand-sub">Health Tracker untuk Anak Kos</p>
          <div className="auth-features mt-4">
            <div className="auth-feature-item"><i className="fa-solid fa-pills"></i> Pantau stok obatmu</div>
            <div className="auth-feature-item"><i className="fa-brands fa-whatsapp"></i> Notifikasi otomatis ke WhatsApp</div>
            <div className="auth-feature-item"><i className="fa-solid fa-utensils"></i> Analisis & rekomendasi gizi harian</div>
            <div className="auth-feature-item"><i className="fa-solid fa-notes-medical"></i> Saran penanganan keluhan sakit</div>
          </div>
        </div>
      </div>
      <div className="auth-right">
        {isLoginPanel ? (
          <div id="panel-login" className="auth-panel animate-slide-up">
            <h2 className="auth-panel-title">Masuk</h2>
            <p className="auth-panel-sub">Selamat datang kembali!</p>
            {error && <div className="auth-error">{error}</div>}
            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="km-label">Username</label>
                <div className="km-input-icon-wrap">
                  <i className="fa-solid fa-user km-input-icon"></i>
                  <input type="text" className="km-input km-input-icon-pad w-100" placeholder="Masukkan username" value={loginForm.username} onChange={e => setLoginForm({ ...loginForm, username: e.target.value })} required />
                </div>
              </div>
              <div className="mb-4">
                <label className="km-label">Password</label>
                <div className="km-input-icon-wrap">
                  <i className="fa-solid fa-lock km-input-icon"></i>
                  <input type="password" className="km-input km-input-icon-pad w-100" placeholder="Masukkan password" value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} required />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-km-primary w-100 mb-3" style={{ padding: '12px', borderRadius: '10px' }}>
                <i className="fa-solid fa-arrow-right-to-bracket me-2"></i>{loading ? 'Memproses...' : 'Masuk'}
              </button>
              <p className="text-center auth-switch-text">
                Belum punya akun? <a href="#" onClick={(e) => { e.preventDefault(); setError(''); setIsLoginPanel(false) }} className="auth-link">Daftar sekarang</a>
              </p>
            </form>
          </div>
        ) : (
          <div id="panel-register" className="auth-panel animate-slide-up">
            <h2 className="auth-panel-title">Daftar</h2>
            <p className="auth-panel-sub">Buat akun KosMed & hubungkan WhatsApp-mu.</p>
            {error && <div className="auth-error">{error}</div>}
            <form onSubmit={handleRegister}>
              <div className="mb-3">
                <label className="km-label">Nama Lengkap</label>
                <div className="km-input-icon-wrap">
                  <i className="fa-solid fa-id-card km-input-icon"></i>
                  <input type="text" className="km-input km-input-icon-pad w-100" placeholder="Nama kamu" value={regForm.nama} onChange={e => setRegForm({ ...regForm, nama: e.target.value })} required />
                </div>
              </div>
              <div className="mb-3">
                <label className="km-label">Nomor WhatsApp (untuk Notifikasi)</label>
                <div className="km-input-icon-wrap">
                  <i className="fa-brands fa-whatsapp km-input-icon"></i>
                  <input type="text" className="km-input km-input-icon-pad w-100" placeholder="Contoh: 081234567890" value={regForm.no_wa} onChange={e => setRegForm({ ...regForm, no_wa: e.target.value })} required />
                </div>
              </div>
              <div className="mb-3">
                <label className="km-label">Username</label>
                <div className="km-input-icon-wrap">
                  <i className="fa-solid fa-user km-input-icon"></i>
                  <input type="text" className="km-input km-input-icon-pad w-100" placeholder="Buat username unik" value={regForm.username} onChange={e => setRegForm({ ...regForm, username: e.target.value })} required />
                </div>
              </div>
              <div className="mb-4">
                <label className="km-label">Password</label>
                <div className="km-input-icon-wrap">
                  <i className="fa-solid fa-lock km-input-icon"></i>
                  <input type="password" className="km-input km-input-icon-pad w-100" placeholder="Min. 6 karakter" value={regForm.password} onChange={e => setRegForm({ ...regForm, password: e.target.value })} required />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-km-primary w-100 mb-3" style={{ padding: '12px', borderRadius: '10px' }}>
                <i className="fa-solid fa-user-plus me-2"></i>{loading ? 'Mendaftar...' : 'Buat Akun'}
              </button>
              <p className="text-center auth-switch-text">
                Sudah punya akun? <a href="#" onClick={(e) => { e.preventDefault(); setError(''); setIsLoginPanel(true) }} className="auth-link">Masuk di sini</a>
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

export default App