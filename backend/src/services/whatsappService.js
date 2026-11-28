async function sendWhatsAppMessage(targetPhone, message) {
  if (!targetPhone) return { status: false, reason: 'Nomor WA kosong' };

  // Normalisasi format nomor Indonesia (08xx -> 628xx)
  let formattedPhone = targetPhone.replace(/[^0-9]/g, '');
  if (formattedPhone.startsWith('0')) {
    formattedPhone = '62' + formattedPhone.slice(1);
  }

  const token = process.env.FONNTE_TOKEN;
  if (!token || token === 'ISI_TOKEN_FONNTE_KAMU_DISINI') {
    console.log(`\n[SIMULASI WA -> ${formattedPhone}]\n${message}\n-----------------------------------`);
    return { status: true, simulated: true };
  }

  try {
    const response = await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: {
        Authorization: token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        target: formattedPhone,
        message: message,
        countryCode: '62',
      }),
    });
    const result = await response.json();
    console.log(`[WA SENT -> ${formattedPhone}]`, result);
    return result;
  } catch (err) {
    console.error('[WA ERROR]', err.message);
    return { status: false, error: err.message };
  }
}

module.exports = { sendWhatsAppMessage };