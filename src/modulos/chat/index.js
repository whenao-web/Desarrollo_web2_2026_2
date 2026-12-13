// Modulo del chat (grupo de Chat). Se monta en /chat desde src/app.js:
//   app.use('/chat', await createChat({ io, db }))
// Viene del repositorio chat-utap: se conservan sus archivos y su estructura.
import express from 'express'
import { join } from 'node:path'
import { readFile } from 'node:fs/promises'

import { createUserRepository } from './repositories/user-repository.js'
import { createMessageRepository } from './repositories/message-repository.js'
import { registerChatSocket } from './chat-socket.js'
import { createChatApi } from './chat-api.js'
// las sesiones las crea el login del grupo 5 (/api/auth); solo las leemos para saber quien es quien
import createAuthRepository from '../auth/repositorio.js'

const root = import.meta.dirname

export const createChat = async ({ io, db }) => {
  const users = createUserRepository(db)
  const messages = createMessageRepository(db)
  await users.init()
  await messages.init()

  // la primera vez que arranca, la base esta vacia: carga el directorio de ejemplo
  if ((await users.findAll()).length === 0) {
    const directory = JSON.parse(await readFile(join(root, 'data/estudiantes-ejemplo.json'), 'utf8'))
    await users.importDirectory(directory)
    console.log(`Chat: directorio de ejemplo cargado (${directory.students.length} estudiantes ficticios)`)
  }

  // namespace propio para no chocar con lo que hagan los demas grupos
  const sessions = createAuthRepository(db)
  registerChatSocket(io.of('/chat'), { users, messages, sessions })

  const router = express.Router()
  router.use('/api', createChatApi(users))
  router.use('/shared', express.static(join(root, 'shared')))
  router.use(express.static(join(root, 'client')))
  return router
}
