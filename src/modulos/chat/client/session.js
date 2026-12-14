// Sesion del chat. El login real lo hace el grupo 5 en /login/: al entrar guarda
// el usuario en 'utap-chat-user' y el token en 'utap-token' (sessionStorage).
// Usamos sessionStorage y no localStorage: asi cada pestaña puede ser un usuario distinto
// y probamos el chat con varias personas en el mismo navegador.

const USER_KEY = 'utap-chat-user'
const TOKEN_KEY = 'utap-token'

export const LOGIN_PAGE = '/login/'

export const getUser = () => {
  try {
    const user = JSON.parse(sessionStorage.getItem(USER_KEY))
    return user?.id ? user : null
  } catch {
    return null
  }
}

// el servidor del chat reconoce al usuario por este token, no por el id que diga el navegador
export const getToken = () => sessionStorage.getItem(TOKEN_KEY)

// sin sesion no hay chat: se va a la pagina de login del grupo 5
export const login = () => location.replace(LOGIN_PAGE)

// cierra la sesion tambien en el servidor, para que el token deje de servir
export const logout = async () => {
  const token = sessionStorage.getItem(TOKEN_KEY)
  sessionStorage.removeItem(USER_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
  if (!token) return
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` }
  }).catch(() => {})
}
