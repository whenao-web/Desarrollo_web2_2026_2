// Carga un directorio de estudiantes en la base del chat.
//   node scripts/seed-chat.mjs                 -> datos de prueba del chat
//   node scripts/seed-chat.mjs otro.json       -> otro archivo con el mismo formato
// (El servidor ya carga los datos de prueba solo, la primera vez que arranca.)
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createRequire } from 'node:module'

import { createUserRepository } from '../src/modulos/chat/repositories/user-repository.js'

const require = createRequire(import.meta.url)
const db = require('../src/db.js')

const file = process.argv[2] ?? join(import.meta.dirname, '../src/modulos/chat/data/estudiantes-ejemplo.json')
const directory = JSON.parse(await readFile(file, 'utf8'))

const users = createUserRepository(db)
await users.init()
await users.importDirectory(directory)

console.log(`Listo: ${directory.careers.length} carreras y ${directory.students.length} estudiantes`)
