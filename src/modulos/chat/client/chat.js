// el cliente de socket.io lo sirve el mismo servidor, asi las versiones siempre coinciden
import { io } from '/socket.io/socket.io.esm.min.js'
import { GENERAL, careerRoom, directRoom, esAutor } from './shared/rooms.js'
import { getUser, getToken, login, logout } from './session.js'
import { renderMessage, renderConversationItem, renderEmpty } from './render.js'
import { setupEmojiPicker } from './emoji-picker.js'

const me = getUser()
if (!me || !getToken()) login()
else startChat()

function startChat () {
  const $ = (id) => document.getElementById(id)
  const app = $('app')
  const messagesList = $('messages')
  const input = $('input')
  const search = $('search')

  const socket = io('/chat', { auth: { token: getToken() } })

  // todas las conversaciones que se ven en la barra lateral
  // room -> { room, kind: 'channel' | 'direct', title, subtitle, unread }
  const conversations = new Map()
  let contacts = []
  let activeRoom = null

  const addConversation = (conversation) => {
    if (!conversations.has(conversation.room)) {
      conversations.set(conversation.room, { unread: 0, ...conversation })
    }
    return conversations.get(conversation.room)
  }

  const addDirect = (contact) => addConversation({
    room: directRoom(me.id, contact.id),
    kind: 'direct',
    title: contact.name,
    subtitle: contact.careerName
  })

  addConversation({ room: GENERAL, kind: 'channel', title: 'General UTAP', subtitle: 'Toda la universidad' })
  addConversation({ room: careerRoom(me.careerId), kind: 'channel', title: me.careerName, subtitle: 'Tu carrera' })

  // --- barra lateral ---

  const renderSidebar = () => {
    for (const [list, kind] of [[$('channels'), 'channel'], [$('directs'), 'direct']]) {
      const items = [...conversations.values()].filter(c => c.kind === kind)
      list.replaceChildren(...items.map(c =>
        renderConversationItem({ ...c, active: c.room === activeRoom }, () => open(c.room))
      ))
      if (!items.length) list.append(renderEmpty('Busca a alguien en el directorio para escribirle'))
    }
  }

  const renderDirectory = () => {
    const text = search.value.trim().toLowerCase()
    const found = contacts.filter(c => c.id !== me.id && `${c.name} ${c.careerName}`.toLowerCase().includes(text))

    $('directory').replaceChildren(...found.map(contact =>
      renderConversationItem({ title: contact.name, subtitle: contact.careerName }, () => open(addDirect(contact).room))
    ))
    if (!found.length) $('directory').append(renderEmpty('Sin resultados'))
  }

  // --- conversacion abierta ---

  // mensajes de la conversacion abierta (id -> mensaje), para poder redibujar uno al borrarlo
  const shown = new Map()

  // abre el <dialog> de confirmacion y responde true si eligio "Eliminar"
  const confirmDialog = $('confirm-delete')
  const askDelete = () => new Promise((resolve) => {
    confirmDialog.returnValue = ''
    confirmDialog.addEventListener('close', () => resolve(confirmDialog.returnValue === 'ok'), { once: true })
    confirmDialog.showModal()
  })

  // clic fuera de la tarjeta (en el fondo oscuro) = cancelar
  confirmDialog.addEventListener('click', (event) => {
    if (event.target === confirmDialog) confirmDialog.close('cancel')
  })

  const buildMessage = (message) => {
    const own = esAutor(message.user.id, me.id)
    const showAuthor = conversations.get(message.room).kind === 'channel' // en privado ya se sabe quien es
    const onDelete = async () => {
      if (!(await askDelete())) return
      socket.emit('delete', { id: message.id }, ({ error }) => error && alert(error))
    }
    return renderMessage(message, { own, showAuthor, onDelete })
  }

  const showMessage = (message) => {
    shown.set(message.id, message)
    messagesList.querySelector('.empty')?.remove()
    messagesList.append(buildMessage(message))
    messagesList.scrollTop = messagesList.scrollHeight
  }

  const loadHistory = async () => {
    const room = activeRoom
    const { messages = [] } = await socket.emitWithAck('history', room)
    if (room !== activeRoom) return // el usuario cambio de chat mientras cargaba

    shown.clear()
    messagesList.replaceChildren(renderEmpty('Aún no hay mensajes. ¡Escribe el primero!'))
    messages.forEach(showMessage)
  }

  async function open (room) {
    const conversation = conversations.get(room)
    activeRoom = room
    conversation.unread = 0

    $('conversation-title').textContent = conversation.title
    $('conversation-subtitle').textContent = conversation.subtitle
    for (const control of [input, $('send'), $('emoji-button')]) control.disabled = false
    app.dataset.view = 'conversation' // en movil se pasa a la vista del chat
    renderSidebar()

    await loadHistory()
    input.focus()
  }

  // --- socket ---

  socket.on('message', (message) => {
    // si alguien me escribe por primera vez le creo la conversacion
    if (!conversations.has(message.room)) {
      if (message.user.id === me.id) return
      addDirect(message.user)
    }

    if (message.room === activeRoom) {
      showMessage(message)
    } else {
      conversations.get(message.room).unread++
      renderSidebar()
    }
  })

  // un mensaje borrado por su autor queda como "Se eliminó este mensaje" para todos en la sala
  socket.on('message-deleted', ({ id, room }) => {
    if (room !== activeRoom) return
    const message = shown.get(Number(id))
    if (!message) return
    message.deleted = true
    message.content = ''
    messagesList.querySelector(`[data-id="${Number(id)}"]`)?.replaceWith(buildMessage(message))
  })

  // si se cayo la conexion (ej: reiniciaron el servidor) recargo lo que me perdi
  socket.io.on('reconnect', () => {
    if (activeRoom) loadHistory()
  })

  // sin sesion, sesion vencida (dura 1 hora) o usuario que ya no esta en el directorio
  socket.on('connect_error', (error) => {
    if (error.message === 'Sesión no válida') {
      logout().then(login)
    }
  })

  // --- eventos de la pagina ---

  $('form').addEventListener('submit', (event) => {
    event.preventDefault()
    const content = input.value.trim()
    if (!content) return

    socket.emit('message', { room: activeRoom, content }, ({ error }) => error && alert(error))
    input.value = ''
  })

  search.addEventListener('input', renderDirectory)
  $('back').addEventListener('click', () => { app.dataset.view = 'list' })
  $('logout').addEventListener('click', () => {
    logout().then(login)
  })

  setupEmojiPicker({ button: $('emoji-button'), panel: $('emoji-panel'), input })

  // --- al entrar ---

  $('current-user').textContent = me.name
  $('current-career').textContent = me.careerName
  renderSidebar()

  Promise.all([
    socket.emitWithAck('conversations'),
    fetch('api/users').then(res => res.json())
  ]).then(([{ contacts: directs = [] }, users]) => {
    directs.forEach(addDirect)
    contacts = users
    renderSidebar()
    renderDirectory()
  })

  // en pantalla grande abrimos el general de una vez
  if (matchMedia('(min-width: 721px)').matches) open(GENERAL)
}
