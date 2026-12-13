// Eventos en tiempo real. Aqui no hay SQL, eso lo hacen los repositorios.
import { GENERAL, careerRoom, userRoom, canAccess, deliveryRooms, directPartner } from './shared/rooms.js'

const MAX_LENGTH = 500
const NO_ACCESS = { error: 'No tienes acceso a esta conversación' }

// para los eventos que responden (ack): si algo falla igual le contestamos al cliente
const respond = (handler) => async (...args) => {
  const reply = args.pop()
  if (typeof reply !== 'function') return
  try {
    reply(await handler(...args))
  } catch (error) {
    console.error(error)
    reply({ error: 'Error del servidor' })
  }
}

export const registerChatSocket = (chat, { users, messages }) => {
  // solo se pueden conectar los que estan en el directorio
  chat.use(async (socket, next) => {
    const user = await users.findById(Number(socket.handshake.auth.userId)).catch(() => null)
    if (!user) return next(new Error('Usuario no válido'))
    socket.data.user = user
    next()
  })

  chat.on('connection', (socket) => {
    const { user } = socket.data
    socket.join([GENERAL, careerRoom(user.careerId), userRoom(user.id)])

    socket.on('history', respond(async (room) => {
      if (!canAccess(user, room)) return NO_ACCESS
      return { messages: await messages.findByRoom(room) }
    }))

    // con quien ya he hablado por privado
    socket.on('conversations', respond(async () => {
      const rooms = await messages.findDirectRooms(user.id)
      const contacts = await Promise.all(rooms.map(room => users.findById(directPartner(room, user.id))))
      return { contacts: contacts.filter(Boolean) }
    }))

    socket.on('message', respond(async (data) => {
      const room = data?.room
      const content = String(data?.content ?? '').trim()
      if (!content || content.length > MAX_LENGTH) return { error: 'Mensaje vacío o muy largo' }
      if (!canAccess(user, room)) return NO_ACCESS

      const message = await messages.save({ room, userId: user.id, content })
      chat.to(deliveryRooms(room)).emit('message', { ...message, user })
      return { ok: true }
    }))

    // solo el autor puede borrar; el servidor lo comprueba en la consulta
    socket.on('delete', respond(async (data) => {
      const id = Number(data?.id)
      if (!Number.isInteger(id)) return { error: 'Mensaje no válido' }

      const room = await messages.deleteOwn({ id, userId: user.id })
      if (!room) return { error: 'No puedes borrar este mensaje' }

      chat.to(deliveryRooms(room)).emit('message-deleted', { id, room })
      return { ok: true }
    }))
  })
}
