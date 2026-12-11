import express from 'express'

// express 4 no atrapa errores de funciones async, asi que los pasamos a next
const handle = (fn) => (req, res, next) => fn(req, res).catch(next)

export const createChatApi = (users) => {
  const router = express.Router()
  router.use(express.json())

  // TODO: login temporal, solo con el correo y sin contraseña.
  // Se cambia cuando el otro grupo termine el login real.
  router.post('/login', handle(async (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase()
    const user = await users.findByEmail(email)
    if (!user) return res.status(401).json({ error: 'Ese correo no está en el directorio' })
    res.json(user)
  }))

  router.get('/users', handle(async (req, res) => {
    res.json(await users.findAll())
  }))

  return router
}
