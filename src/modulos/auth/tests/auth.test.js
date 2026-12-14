const test = require('node:test');
const assert = require('node:assert/strict');
const { createClient } = require('@libsql/client');
const express = require('express');
const { crearAuth } = require('../index');
const { manejadorErrores } = require('../../../compartido/errores');
test('Grupo 5 con una base temporal', async t => {
  const db = createClient({ url: ':memory:' });
  let server;
  t.after(async () => {
    await new Promise(resolve => server ? server.close(resolve) : resolve());
    db.close();
  });
  await db.batch([
    'CREATE TABLE careers (id INTEGER PRIMARY KEY, name TEXT)',
    'CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, career_id INTEGER)',
    "INSERT INTO careers VALUES (3, 'Diseño')",
    "INSERT INTO users VALUES (19, 'Ana Gómez', 'ana.gomez@utap.test', 3)",
  ]);
  async function iniciar() {
    const app = express();
    app.use(express.json(), await crearAuth(db), manejadorErrores);
    server = app.listen(0, '127.0.0.1');
    await require('node:events').once(server, 'listening');
  }
  await iniciar();
  const pedir = (ruta, opciones) => fetch('http://127.0.0.1:' + server.address().port + ruta, opciones);
  const post = (ruta, datos) => pedir(ruta, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos),
  });
  const cuenta = { correo: 'ANA.GOMEZ@utap.test', clave: 'clave ficticia' };
  await t.test('Validación y activación única', async () => {
    assert.equal((await pedir('/estado')).status, 200);
    assert.equal((await post('/login', {})).status, 400);
    assert.equal((await post('/activar', { ...cuenta, clave: 'abc' })).status, 400);
    assert.equal((await post('/activar', { ...cuenta, correo: 'otro@utap.test' })).status, 404);
    assert.equal((await post('/login', cuenta)).status, 401);
    assert.equal((await post('/activar', cuenta)).status, 201);
    assert.equal((await post('/activar', cuenta)).status, 409);
    const { rows } = await db.execute('SELECT password_hash FROM users');
    assert.match(rows[0].password_hash, /^[a-f0-9]{32}:[a-f0-9]{128}$/);
  });
  const usuario = { id: 19, name: 'Ana Gómez', careerId: 3, careerName: 'Diseño' };
  const ingresar = async () => {
    const res = await post('/login', cuenta);
    assert.equal(res.status, 200);
    const { token, ...datos } = await res.json();
    assert.deepEqual(datos, usuario);
    assert.match(token, /^[a-f0-9-]{36}$/);
    return { Authorization: 'Bearer ' + token };
  };
  const headers = await ingresar();
  await new Promise(resolve => server.close(resolve));
  // Reinicia el módulo conservando la misma base SQL.
  await iniciar();
  await t.test('Persistencia, autorización y cierre', async () => {
    assert.equal((await post('/login', { ...cuenta, clave: 'incorrecta' })).status, 401);
    assert.equal((await pedir('/me')).status, 401);
    assert.deepEqual(await (await pedir('/me', { headers })).json(), usuario);
    assert.equal((await pedir('/logout', { method: 'POST', headers })).status, 204);
    assert.equal((await pedir('/me', { headers })).status, 401);
    const nuevo = await ingresar();
    await db.execute("UPDATE sesiones SET creado_en = datetime('now', '-2 hours')");
    assert.equal((await pedir('/me', { headers: nuevo })).status, 401);
  });
});
