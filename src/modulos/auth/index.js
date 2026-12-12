const express = require('express');
const crypto = require('node:crypto');
const ErrorHttp = require('../../compartido/ErrorHttp');
const { cifrarClave, compararClave } = require('./claves');
const repositorio = require('./repositorio');

function validar(req, res, next) {
  const { correo, clave } = req.body || {};
  const errores = [];
  if (typeof correo !== 'string' || !/^[^\s@]+@[^\s@]+$/.test(correo.trim())) {
    errores.push('Escribe un correo válido.');
  }
  if (typeof clave !== 'string' || !clave.trim() || clave.length > 128) {
    errores.push('Escribe tu contraseña (máximo 128 caracteres).');
  } else if (req.path === '/activar' && clave.trim().length < 8) {
    errores.push('Usa al menos 8 caracteres.');
  }
  if (errores.length) throw new ErrorHttp(400, errores.join(' '), errores);
  req.credenciales = { correo: correo.trim().toLowerCase(), clave };
  next();
}

function requiereSesion(repo) {
  return async (req, res, next) => {
    const token = /^Bearer (\S+)$/i.exec(req.get('authorization') || '')?.[1];
    const usuario = token && await repo.usuarioSesion(token);
    if (!usuario) throw new ErrorHttp(401, 'Inicia sesión de nuevo.');
    req.usuario = usuario;
    req.token = token;
    next();
  };
}

async function crearAuth(db = require('../../db')) {
  const repo = repositorio(db);
  await repo.iniciar();
  const router = express.Router();
  const proteger = requiereSesion(repo);
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const origen = req.get('origin');
    if (origen && origen !== req.protocol + '://' + req.get('host')) {
      throw new ErrorHttp(403, 'Usa el formulario del Campus.');
    }
    next();
  });

  router.get('/estado', (req, res) => res.json({ listo: true }));

  router.post('/activar', validar, async (req, res) => {
    const { correo, clave } = req.credenciales;
    const cuenta = await repo.buscar(correo);
    if (!cuenta) throw new ErrorHttp(404, 'El correo no figura en el directorio estudiantil.');
    if (cuenta.password_hash || !await repo.activar(cuenta.id, await cifrarClave(clave))) {
      throw new ErrorHttp(409, 'Esta cuenta ya está activa. Inicia sesión.');
    }
    res.status(201).json({ mensaje: 'Cuenta activada. Escribe tu contraseña para ingresar.' });
  });

  router.post('/login', validar, async (req, res) => {
    const { correo, clave } = req.credenciales;
    const cuenta = await repo.buscar(correo);
    if (!await compararClave(clave, cuenta?.password_hash)) {
      throw new ErrorHttp(401, 'Correo o contraseña incorrectos. Si es tu primera vez, activa la cuenta.');
    }
    const token = crypto.randomUUID();
    await repo.crearSesion(token, cuenta.id);
    const usuario = await repo.usuarioSesion(token);
    if (!usuario) throw new ErrorHttp(401, 'Vuelve a iniciar sesión.');
    res.json({ ...usuario, token });
  });

  router.get('/me', proteger, (req, res) => res.json(req.usuario));
  router.post('/logout', proteger, async (req, res) => {
    await repo.cerrar(req.token);
    res.sendStatus(204);
  });
  return router;
}

module.exports = { crearAuth, requiereSesion };
