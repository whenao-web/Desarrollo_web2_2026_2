import { getUser, login } from './session.js'

const CHAT_PAGE = './'

// si ya entro antes lo mandamos directo al chat
if (getUser()) location.replace(CHAT_PAGE)

const form = document.getElementById('login-form')
const emailInput = document.getElementById('email')
const errorText = document.getElementById('login-error')

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  errorText.textContent = ''

  try {
    await login(emailInput.value)
    location.replace(CHAT_PAGE)
  } catch (error) {
    errorText.textContent = error.message || 'No se pudo iniciar sesión'
  }
})
