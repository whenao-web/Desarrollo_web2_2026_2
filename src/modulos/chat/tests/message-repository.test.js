import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createClient } from '@libsql/client'

import { createUserRepository } from '../repositories/user-repository.js'
import { createMessageRepository } from '../repositories/message-repository.js'

// Cada prueba usa una base nueva en memoria: no toca datos/utap.db
let messages
let mensaje

beforeEach(async () => {
  const db = createClient({ url: ':memory:' })
  await createUserRepository(db).init()
  await db.batch([
    "INSERT INTO careers (id, name) VALUES (1, 'Sistemas')",
    "INSERT INTO users (id, name, email, career_id) VALUES (1, 'Ana', 'ana@utap.edu.co', 1)",
    "INSERT INTO users (id, name, email, career_id) VALUES (2, 'Carlos', 'carlos@utap.edu.co', 1)"
  ], 'write')

  messages = createMessageRepository(db)
  await messages.init()
  mensaje = await messages.save({ room: 'general', userId: 1, content: 'hola' })
})

test('solo el autor puede borrar su mensaje', async () => {
  // Carlos (2) intenta borrar el mensaje de Ana (1): no se borra
  assert.equal(await messages.deleteOwn({ id: mensaje.id, userId: 2 }), null)
  const [intacto] = await messages.findByRoom('general')
  assert.equal(intacto.deleted, false)
  assert.equal(intacto.content, 'hola')

  // Ana sí puede: devuelve la sala para avisarles a los demás
  assert.equal(await messages.deleteOwn({ id: mensaje.id, userId: 1 }), 'general')
})

test('un mensaje borrado queda marcado y sin su texto', async () => {
  await messages.deleteOwn({ id: mensaje.id, userId: 1 })

  const [borrado] = await messages.findByRoom('general')
  assert.equal(borrado.deleted, true)
  assert.equal(borrado.content, '')
})

test('no se puede borrar dos veces ni un mensaje que no existe', async () => {
  await messages.deleteOwn({ id: mensaje.id, userId: 1 })

  assert.equal(await messages.deleteOwn({ id: mensaje.id, userId: 1 }), null)
  assert.equal(await messages.deleteOwn({ id: 999, userId: 1 }), null)
})
