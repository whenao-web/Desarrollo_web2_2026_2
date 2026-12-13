// Funciones que solo crean elementos HTML.
// Usamos textContent y no innerHTML para que nadie pueda meter un <script> en un mensaje.

const timeFormat = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' })

const element = (tag, className, text) => {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

export const renderMessage = (message, { own, showAuthor, onDelete }) => {
  const item = element('li', own ? 'message message--own' : 'message')
  item.dataset.id = String(message.id)

  if (showAuthor && !own) item.append(element('span', 'message__author', message.user.name))

  // como en WhatsApp: la burbuja se queda pero avisa que se borro
  if (message.deleted) {
    item.classList.add('message--deleted')
    const notice = element('p', 'message__deleted')
    notice.append(element('span', null, '🚫'), own ? 'Eliminaste este mensaje' : 'Se eliminó este mensaje')
    notice.firstChild.setAttribute('aria-hidden', 'true')
    item.append(notice)
  } else {
    item.append(element('p', null, message.content))
  }

  const time = element('time', null, timeFormat.format(new Date(message.createdAt)))
  time.dateTime = message.createdAt
  item.append(time)

  if (own && onDelete && !message.deleted) {
    const button = element('button', 'message__delete', 'Borrar')
    button.type = 'button'
    button.addEventListener('click', onDelete)
    item.append(button)
  }

  return item
}

// sirve para canales, chats privados y contactos del directorio
export const renderConversationItem = ({ title, subtitle, unread = 0, active = false }, onClick) => {
  const item = element('li')
  const button = element('button', 'conversation-item')
  button.type = 'button'
  if (active) button.setAttribute('aria-current', 'true')

  const text = element('span', 'conversation-item__text')
  text.append(element('span', 'conversation-item__title', title))
  if (subtitle) text.append(element('small', null, subtitle))
  button.append(text)

  if (unread > 0) {
    const badge = element('span', 'badge', String(unread))
    badge.setAttribute('aria-label', `${unread} sin leer`)
    button.append(badge)
  }

  button.addEventListener('click', onClick)
  item.append(button)
  return item
}

export const renderEmpty = (text) => element('li', 'empty', text)
