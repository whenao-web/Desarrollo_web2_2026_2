import { test } from 'node:test'
import assert from 'node:assert/strict'

import { createAuthenticator } from '../chat-socket.js'

// Repositorios falsos: solo existe la sesion 'token-ana', que es de Ana (id 1)
const ana = { id: 1, name: 'Ana', careerId: 10, careerName: 'Sistemas' }
const users = { findById: async (id) => (id === ana.id ? ana : null) }
const sessions = { usuarioSesion: async (token) => (token === 'token-ana' ? { id: 1, name: 'Ana' } : undefined) }

const authenticate = createAuthenticator({ users, sessions })

test('con un token de sesion valido se conecta como su dueño', async () => {
  assert.deepEqual(await authenticate('token-ana'), ana)
})

test('sin token, con un token inventado o que no es texto no se conecta', async () => {
  assert.equal(await authenticate(undefined), null)
  assert.equal(await authenticate(''), null)
  assert.equal(await authenticate('token-falso'), null)
  assert.equal(await authenticate(1), null) // el userId de antes ya no sirve
})

test('si la sesion es de alguien que ya no esta en el directorio no se conecta', async () => {
  const sinUsuario = createAuthenticator({
    users: { findById: async () => null },
    sessions
  })
  assert.equal(await sinUsuario('token-ana'), null)
})
