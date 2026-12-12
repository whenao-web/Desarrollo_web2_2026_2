import express from 'express'
import ErrorHttp from '../../compartido/ErrorHttp.js'

export const createChatApi = (users) => {
  const router = express.Router()
  router.use(express.json())

  // TODO: login temporal, solo con el correo y sin contraseña.
  // Se cambia cuando el otro grupo termine el login real.
  // Express 5 lleva al manejador de errores los rechazos de funciones async.
  router.post('/login', async (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase()
    const user = await users.findByEmail(email)
    if (!user) throw new ErrorHttp(401, 'Ese correo no está en el directorio')
    res.json(user)
  })

  router.get('/users', async (req, res) => {
    res.json(await users.findAll())
  })

  return router
}
