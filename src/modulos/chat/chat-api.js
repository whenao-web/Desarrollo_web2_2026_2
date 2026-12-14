import express from 'express'

// Express 5 atrapa solo los errores de las funciones async y los manda a
// manejadorErrores (compartido/errores.js), asi que no hace falta envolverlas.

export const createChatApi = (users) => {
  const router = express.Router()
  router.use(express.json())

  router.get('/users', async (req, res) => {
    res.json(await users.findAll())
  })

  return router
}
