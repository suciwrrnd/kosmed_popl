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

const KELUHAN_RULES = {
  'Demam': {
    saran: 'Kompres hangat di dahi/lipatan ketiak, perbanyak minum air putih (minimal 8-10 gelas), dan istirahat total. Jika demam > 3 hari atau di atas 39°C, segera ke klinik/puskesmas.',
    kataKunciObat: ['paracetamol', 'panadol', 'sanmol', 'ibuprofen', 'demam']
  },
  'Pusing': {
    saran: 'Segera duduk atau berbaring, hindari menatap layar HP/laptop terlalu lama, minum segelas air putih hangat, dan pastikan kamu tidak telat makan.',
    kataKunciObat: ['paracetamol', 'panadol', 'bodrex', 'pusing', 'sakit kepala']
  },
  'Sakit Kepala': {
    saran: 'Istirahatkan mata di ruangan redup, minum air putih yang cukup, dan kurangi konsumsi kafein berlebih.',
    kataKunciObat: ['paracetamol', 'panadol', 'bodrex', 'ibuprofen', 'sakit kepala']
  },
  'Sakit Perut': {
    saran: 'Hindari makanan pedas, asam, bersantan, dan kopi untuk sementara. Konsumsi makanan lunak seperti bubur atau pisang, serta perbanyak air hangat.',
    kataKunciObat: ['promag', 'mylanta', 'polysilane', 'antasida', 'diapet', 'oralit', 'maag', 'perut']
  },
  'Mual': {
    saran: 'Minum air hangat atau teh jahe sedikit demi sedikit, makan dalam porsi kecil tapi sering, dan hindari langsung berbaring setelah makan.',
    kataKunciObat: ['promag', 'mylanta', 'antasida', 'antimo', 'mual', 'maag']
  },
  'Batuk': {
    saran: 'Minum air putih hangat (bisa dicampur madu & jeruk nipis), hindari minuman dingin/es dan gorengan sementara waktu.',
    kataKunciObat: ['obh', 'siladex', 'woods', 'komix', 'vicks', 'batuk']
  },
  'Pilek': {
    saran: 'Perbanyak minum air hangat, hirup uap air panas untuk melegakan hidung tersumbat, dan perbanyak asupan vitamin C (jeruk, jambu, atau suplemen).',
    kataKunciObat: ['decolgen', 'neozep', 'procold', 'mixagrip', 'rhinos', 'vitamin c', 'pilek', 'flu']
  },
  'Sakit Tenggorokan': {
    saran: 'Kumur dengan air garam hangat 2-3 kali sehari, perbanyak air putih, dan hindari makanan berminyak atau terlalu pedas.',
    kataKunciObat: ['strepsils', 'degir', 'fg troches', 'tenggorokan']
  },
  'Lemas': {
    saran: 'Cek kembali pola makan dan jam tidurmu. Segera konsumsi makanan bergizi seimbang (karbohidrat kompleks + protein) dan minum air putih.',
    kataKunciObat: ['enervon', 'vitamin', 'sangobion', 'imboost']
  },
  'Nyeri Otot': {
    saran: 'Lakukan peregangan ringan, kompres hangat pada area yang nyeri, dan pastikan tubuh terhidrasi dengan baik.',
    kataKunciObat: ['counterpain', 'salonpas', 'paracetamol', 'ibuprofen', 'nyeri']
  }
};

function analyzeFood(namaMakanan, kategoriInput) {
  const n = namaMakanan.toLowerCase();
  let kategori = kategoriInput;

  if (!kategori) {
    if (FOOD_DB.kurang_sehat.some(kw => n.includes(kw))) kategori = 'kurang_sehat';
    else if (FOOD_DB.sehat.some(kw => n.includes(kw))) kategori = 'sehat';
    else if (FOOD_DB.cukup_sehat.some(kw => n.includes(kw))) kategori = 'cukup_sehat';
    else kategori = 'cukup_sehat';
  }

  let rekomendasi = '';
  if (kategori === 'kurang_sehat') {
    if (n.includes('mie') || n.includes('indomie') || n.includes('sedaap')) {
      rekomendasi = 'Mie instan tinggi natrium & rendah serat. Imbangi dengan minum 2 gelas air putih ekstra, dan di jam makan berikutnya perbanyak sayuran hijau (bayam/sawi/brokoli), buah tinggi kalium (pisang/jeruk), serta protein rebus seperti telur rebus.';
    } else if (n.includes('goreng') || n.includes('bakwan') || n.includes('cireng') || n.includes('kfc') || n.includes('burger')) {
      rekomendasi = 'Makanan berminyak/tinggi lemak jenuh dapat memicu radang tenggorokan & kolesterol. Perbanyak konsumsi serat (buah apel, pepaya, salad sayur) serta minum air hangat atau teh hijau tanpa gula.';
    } else if (n.includes('boba') || n.includes('soda') || n.includes('manis') || n.includes('donat') || n.includes('cake')) {
      rekomendasi = 'Konsumsi gula berlebih membuat energi cepat turun (sugar crash). Segera minum air putih yang banyak dan pilih camilan tinggi serat/protein seperti kacang-kacangan, yogurt plain, atau buah potong.';
    } else {
      rekomendasi = 'Kategori makanan kurang sehat. Untuk menyeimbangkan nutrisi harianmu, perbanyak asupan sayur hijau, buah-buahan segar, protein tanpa lemak (dada ayam/ikan/tempe kukus), dan penuhi target air putih.';
    }
  } else if (kategori === 'cukup_sehat') {
    rekomendasi = 'Sudah cukup mengenyangkan! Agar nutrisinya lebih lengkap, pastikan menambahkan porsi sayur (seperti tumis kangkung/sop) dan 1 porsi buah segar setelah makan.';
  } else {
    rekomendasi = 'Pilihan makanan yang sangat baik! Pertahankan asupan gizi seimbang seperti ini dan tetap jaga hidrasi tubuh.';
  }

  return { kategori, rekomendasi };
}

function analyzeKeluhan(jenis, intensitas, userObatList = []) {
  const rule = KELUHAN_RULES[jenis] || {
    saran: 'Istirahat yang cukup, perbanyak minum air putih hangat, dan pantau perkembangan gejala dalam 24 jam ke depan.',
    kataKunciObat: ['paracetamol', 'vitamin']
  };

  // Cek apakah user punya obat yang cocok di stok kosnya
  const obatCocok = userObatList.filter(obat => {
    const namaLower = obat.nama.toLowerCase();
    const gunaLower = obat.kegunaan.toLowerCase();
    return rule.kataKunciObat.some(kw => namaLower.includes(kw) || gunaLower.includes(kw));
  });

  let infoObat = '';
  if (obatCocok.length > 0) {
    const tersedia = obatCocok.filter(o => o.stok > 0);
    const habis = obatCocok.filter(o => o.stok === 0);
    if (tersedia.length > 0) {
      infoObat = ` 💊 Di kotak obat kosmu tersedia: ${tersedia.map(o => `${o.nama} (sisa ${o.stok})`).join(', ')}.`;
    } else if (habis.length > 0) {
      infoObat = ` ⚠️ Obat ${habis.map(o => o.nama).join(', ')} di stokmu sedang HABIS, segera beli stok baru!`;
    }
  } else {
    infoObat = ` 💡 Kamu belum mencatat obat khusus untuk keluhan ini di menu Stok Obat.`;
  }

  let peringatanIntensitas = '';
  if (intensitas === 'berat') {
    peringatanIntensitas = '🚨 PERHATIAN: Karena intensitas keluhan BERAT, sangat disarankan segera memeriksakan diri ke dokter/klinik terdekat atau hubungi teman kos untuk pendampingan.';
  }

  return `${peringatanIntensitas ? peringatanIntensitas + ' ' : ''}${rule.saran}${infoObat}`;
}

module.exports = { analyzeFood, analyzeKeluhan };