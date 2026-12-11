// Panel de emojis con la API Popover de HTML (sin librerias).
// El navegador ya lo cierra solo con Esc o haciendo clic afuera.

const EMOJIS = [
  '😀', '😂', '🤣', '😊', '😍', '😎', '🤔', '😅',
  '😢', '😭', '😡', '😴', '🤯', '🥳', '😇', '🙃',
  '👍', '👎', '👏', '🙌', '🙏', '💪', '👋', '🤝',
  '✌️', '👀', '❤️', '🔥', '⭐', '✨', '🎉', '💯',
  '✅', '❌', '📚', '✏️', '💻', '📌', '⏰', '☕'
]

const MARGIN = 8

export const setupEmojiPicker = ({ button, panel, input }) => {
  panel.replaceChildren(...EMOJIS.map(emoji => {
    const item = document.createElement('button')
    item.type = 'button'
    item.className = 'emoji-panel__item'
    item.textContent = emoji
    // lo pone donde esta el cursor y deja el panel abierto por si quiere poner mas
    item.addEventListener('click', () => input.setRangeText(emoji, input.selectionStart, input.selectionEnd, 'end'))
    return item
  }))

  // el popover sale centrado por defecto, lo movemos encima del boton
  panel.addEventListener('toggle', (event) => {
    if (event.newState !== 'open') return input.focus()

    const rect = button.getBoundingClientRect()
    const left = Math.min(rect.left, innerWidth - panel.offsetWidth - MARGIN)
    panel.style.left = `${Math.max(MARGIN, left)}px`
    panel.style.bottom = `${innerHeight - rect.top + MARGIN}px`
  })
}
