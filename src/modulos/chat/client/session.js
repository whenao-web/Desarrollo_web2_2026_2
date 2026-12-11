// TODO: sesion temporal mientras el otro grupo hace el login real.
// Cuando lo tengan solo hay que cambiar este archivo (dejando getUser, login y logout).
// Usamos sessionStorage y no localStorage: asi cada pestaña puede ser un usuario distinto
// y probamos el chat con varias personas en el mismo navegador.

const KEY = 'utap-chat-user'

export const getUser = () => {
  try {
    const user = JSON.parse(sessionStorage.getItem(KEY))
    return user?.id ? user : null
  } catch {
    return null
  }
}

export const login = async (email) => {
  const response = await fetch('api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error)

  sessionStorage.setItem(KEY, JSON.stringify(data))
  return data
}

export const logout = () => sessionStorage.removeItem(KEY)
