const crypto = require('node:crypto');
const scrypt = require('node:util').promisify(crypto.scrypt);

async function cifrarClave(clave) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = await scrypt(clave, sal, 64);
  return sal + ':' + hash.toString('hex');
}

async function compararClave(clave, guardada) {
  const [sal, esperado] = (guardada || '').split(':');
  const hash = await scrypt(clave, sal || crypto.randomBytes(16), 64);
  return /^[a-f0-9]{128}$/.test(esperado) &&
    crypto.timingSafeEqual(hash, Buffer.from(esperado, 'hex'));
}

module.exports = { cifrarClave, compararClave };
