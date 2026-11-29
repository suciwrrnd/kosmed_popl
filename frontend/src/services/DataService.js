const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const FOOD_DB = {
  kurang_sehat: [
    'mie instan','mie goreng','mie rebus','mie ayam','indomie','supermi','sarimi','pop mie',
    'sedaap','ramen instan','cup noodle','nissin','gorengan','tahu goreng','tempe goreng',
    'pisang goreng','bakwan','cireng','cimol','batagor','siomay goreng','risol goreng',
    'burger','pizza','hot dog','kentang goreng','french fries','nugget','sosis','kfc',
    'mcdonald','mcdo','jollibee','fried chicken','keripik','chips','chiki','pringles',
    'cheetos','chitato','soda','softdrink','coca cola','pepsi','fanta','sprite','boba',
    'teh manis','es teh manis','donat','donut','cake','kue manis','permen','coklat batang',
    'snickers','kitkat','kornet','sarden kaleng','bacon','ham'
  ],
  cukup_sehat: [
    'nasi putih','nasi goreng','ayam goreng','soto','bakso','gado-gado','kwetiau','bihun',
    'lontong','ketupat','martabak','siomay','pempek','nasi uduk','nasi kuning','nasi padang',
    'rendang','gulai'
  ],
  sehat: [
    'salad','sayur','sayuran','bayam','brokoli','wortel','kangkung','sawi','tomat','timun',
    'kacang panjang','buncis','buah','apel','pisang','jeruk','mangga','anggur','melon',
    'semangka','pepaya','jambu','nanas','stroberi','alpukat','ikan bakar','ikan rebus',
    'ikan kukus','ayam rebus','ayam kukus','ayam panggang','dada ayam','telur rebus',
    'telur kukus','tahu kukus','tempe kukus','tempe bakar','tahu rebus','nasi merah',
    'oatmeal','granola','roti gandum','quinoa','jus buah','smoothie','yogurt',
    'susu rendah lemak','teh hijau','sup ayam','sup sayur','bubur ayam','pecel','urap'
  ]
};

class DataService {
  _headers() {
    const token = localStorage.getItem('kosmed_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  }

  async _req(endpoint, options = {}) {
    const res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: { ...this._headers(), ...(options.headers || {}) }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Terjadi kesalahan pada server');
    return data;
  }

  // ── AUTH ───────────────────────────────────────────────
  async login(username, password) {
    const data = await this._req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    localStorage.setItem('kosmed_token', data.token);
    localStorage.setItem('kosmed_user', JSON.stringify(data.user));
    return data.user;
  }

  async register(payload) {
    const data = await this._req('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    localStorage.setItem('kosmed_token', data.token);
    localStorage.setItem('kosmed_user', JSON.stringify(data.user));
    return data.user;
  }

  getCurrentUser() {
    const raw = localStorage.getItem('kosmed_user');
    return raw ? JSON.parse(raw) : null;
  }

  async updateProfile(payload) {
    const user = await this._req('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    localStorage.setItem('kosmed_user', JSON.stringify(user));
    return user;
  }

  logout() {
    localStorage.removeItem('kosmed_token');
    localStorage.removeItem('kosmed_user');
  }

  // ── FOOD DETECTION (Preview Real-time di UI) ───────────
  detectFood(name) {
    const n = name.toLowerCase();
    for (const kw of FOOD_DB.kurang_sehat) if (n.includes(kw)) return { type: 'kurang_sehat', matched: kw };
    for (const kw of FOOD_DB.cukup_sehat)  if (n.includes(kw)) return { type: 'cukup_sehat', matched: kw };
    for (const kw of FOOD_DB.sehat)         if (n.includes(kw)) return { type: 'sehat', matched: kw };
    return { type: null, matched: '' };
  }

  // ── OBAT ───────────────────────────────────────────────
  getObat() { return this._req('/obat'); }
  addObat(obat) { return this._req('/obat', { method: 'POST', body: JSON.stringify(obat) }); }
  updateStokObat(id, change) { return this._req(`/obat/${id}/stok`, { method: 'PATCH', body: JSON.stringify({ change }) }); }
  deleteObat(id) { return this._req(`/obat/${id}`, { method: 'DELETE' }); }

  // ── MAKANAN ────────────────────────────────────────────
  getMakanan() { return this._req('/makanan'); }
  addMakanan(makanan) { return this._req('/makanan', { method: 'POST', body: JSON.stringify(makanan) }); }
  deleteMakanan(id) { return this._req(`/makanan/${id}`, { method: 'DELETE' }); }

  // ── AIR ────────────────────────────────────────────────
  getAir() { return this._req('/air'); }
  tambahAir() { return this._req('/air/tambah', { method: 'POST' }); }
  setTargetAir(target) { return this._req('/air/target', { method: 'PUT', body: JSON.stringify({ target }) }); }

  // ── REMINDER ───────────────────────────────────────────
  getReminder() { return this._req('/reminder'); }
  addReminder(reminder) { return this._req('/reminder', { method: 'POST', body: JSON.stringify(reminder) }); }
  updateReminder(id, reminder) { return this._req(`/reminder/${id}`, { method: 'PUT', body: JSON.stringify(reminder) }); }
  toggleReminder(id) { return this._req(`/reminder/${id}/toggle`, { method: 'PATCH' }); }
  deleteReminder(id) { return this._req(`/reminder/${id}`, { method: 'DELETE' }); }

  // ── KELUHAN ────────────────────────────────────────────
  getKeluhan() { return this._req('/keluhan'); }
  addKeluhan(keluhan) { return this._req('/keluhan', { method: 'POST', body: JSON.stringify(keluhan) }); }
  deleteKeluhan(id) { return this._req(`/keluhan/${id}`, { method: 'DELETE' }); }

  // ── TIDUR ──────────────────────────────────────────────
  getTidur() { return this._req('/tidur'); }
  addTidur(tidur) { return this._req('/tidur', { method: 'POST', body: JSON.stringify(tidur) }); }
  deleteTidur(id) { return this._req(`/tidur/${id}`, { method: 'DELETE' }); }
}

export default new DataService();