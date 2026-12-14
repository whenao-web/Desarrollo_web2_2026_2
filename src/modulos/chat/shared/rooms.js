// Reglas de las salas. Lo usan el servidor y el navegador, asi no las escribimos dos veces.
//   general     -> toda la universidad
//   career:<id> -> solo los de esa carrera
//   dm:<a>-<b>  -> privado entre dos personas (ids de menor a mayor)

export const GENERAL = 'general'

export const careerRoom = (careerId) => `career:${careerId}`

export const directRoom = (a, b) => {
  const [x, y] = [Number(a), Number(b)].sort((m, n) => m - n)
  return `dm:${x}-${y}`
}

// cada usuario tiene su sala propia, por ahi le llegan los privados
export const userRoom = (userId) => `user:${userId}`

export const parseRoom = (room) => {
  if (room === GENERAL) return { type: 'general' }
  if (typeof room !== 'string') return null

  const career = /^career:(\d+)$/.exec(room)
  if (career) return { type: 'career', careerId: Number(career[1]) }

  const direct = /^dm:(\d+)-(\d+)$/.exec(room)
  if (direct) return { type: 'direct', userIds: [Number(direct[1]), Number(direct[2])] }

  return null
}

export const canAccess = (user, room) => {
  const parsed = parseRoom(room)
  if (!parsed) return false
  if (parsed.type === 'general') return true
  if (parsed.type === 'career') return parsed.careerId === user.careerId

  const [a, b] = parsed.userIds
  return a !== b && parsed.userIds.includes(user.id)
}

// a quien se le manda un mensaje de esa sala
export const deliveryRooms = (room) => {
  const parsed = parseRoom(room)
  return parsed?.type === 'direct' ? parsed.userIds.map(userRoom) : [room]
}

// solo el autor de un mensaje puede borrarlo
export const esAutor = (messageUserId, userId) => Number(messageUserId) === Number(userId)

export const directPartner = (room, userId) => {
  const parsed = parseRoom(room)
  if (parsed?.type !== 'direct') return null
  return parsed.userIds.find(id => id !== userId) ?? null
}
