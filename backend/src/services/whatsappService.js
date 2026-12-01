const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');
const pino = require('pino');
const path = require('path');

let sock = null;
let isConnected = false;

async function initWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState(
    path.join(__dirname, '../data/wa_session')
  );
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    auth: state,
    browser: ['Ubuntu', 'Chrome', '20.0.04'],
    logger: pino({ level: 'silent' }),
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', ({ connection, qr }) => {
    if (qr) {
      console.log('\n[WA] Scan QR berikut memakai WhatsApp pengirim:');
      qrcode.generate(qr, { small: true });
    }
    if (connection === 'open') {
      isConnected = true;
      console.log('[WA] WhatsApp terhubung dan siap mengirim reminder!');
    } else if (connection === 'close') {
      isConnected = false;
      initWhatsApp();
    }
  });
}

initWhatsApp();

async function sendWhatsAppMessage(targetPhone, message) {
  if (!targetPhone) return { status: false, reason: 'Nomor WA kosong' };

  let formattedPhone = targetPhone.replace(/[^0-9]/g, '');
  if (formattedPhone.startsWith('0')) {
    formattedPhone = '62' + formattedPhone.slice(1);
  }

  if (!isConnected || !sock) {
    console.log(`\n[SIMULASI WA -> ${formattedPhone}]\n${message}\n-----------------------------------`);
    return { status: true, simulated: true };
  }

  try {
    // 1. Cek jika target sama dengan nomor pengirim (Self-Chat)
    const ownNumber = sock.user?.id?.split(':')[0]?.split('@')[0];
    let targetJid = `${formattedPhone}@s.whatsapp.net`;

    if (ownNumber && ownNumber === formattedPhone) {
      targetJid = `${ownNumber}@s.whatsapp.net`;
    } else {
      // 2. Verifikasi JID resmi nomor tujuan di server WhatsApp
      const [result] = await sock.onWhatsApp(formattedPhone);
      if (!result || !result.exists) {
        console.error(`[WA ERROR] Nomor ${formattedPhone} tidak terdaftar di WhatsApp`);
        return { status: false, reason: 'Nomor tidak terdaftar di WhatsApp' };
      }
      targetJid = result.jid;
    }

    const sentMsg = await sock.sendMessage(targetJid, { text: message });
    console.log(`[WA SENT -> ${targetJid}] ID: ${sentMsg?.key?.id}`);
    return { status: true, messageId: sentMsg?.key?.id };
  } catch (err) {
    console.error('[WA ERROR]', err.message);
    return { status: false, error: err.message };
  }
}

module.exports = { sendWhatsAppMessage };
