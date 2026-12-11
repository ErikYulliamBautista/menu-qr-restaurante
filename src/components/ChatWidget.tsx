import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { MAX_QUESTION_LENGTH, SUGGESTED_QUESTIONS, type ChatMessage } from '../utils/chatbot'

interface ChatWidgetProps {
  messages: ChatMessage[]
  onAsk: (question: string) => void
}

export function ChatWidget({ messages, onAsk }: ChatWidgetProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const launcherRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)

  // Focus goes into the panel when it opens and back to the launcher when it closes
  useEffect(() => {
    if (open) {
      inputRef.current?.focus()
    } else if (wasOpen.current) {
      launcherRef.current?.focus()
    }
    wasOpen.current = open
  }, [open])

  // Keep the newest message in view
  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [messages, open])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (draft.trim() === '') return
    onAsk(draft)
    setDraft('')
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') setOpen(false)
  }

  if (!open) {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-20">
        <div className="mx-auto flex max-w-md justify-end px-4">
          <button
            ref={launcherRef}
            type="button"
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
            className="pointer-events-auto min-h-11 rounded-full bg-emerald-700 px-5 font-semibold text-white shadow-lg"
          >
            💬 Asistente
          </button>
        </div>
      </div>
    )
  }

  return (
    <section
      role="dialog"
      aria-label="Asistente del menú"
      onKeyDown={handleKeyDown}
      className="fixed inset-x-2 bottom-20 z-30 mx-auto flex max-h-[70vh] max-w-md flex-col overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-xl"
    >
      <header className="flex items-center justify-between border-b border-gray-200 px-4 py-1">
        <h2 className="font-semibold">Asistente del menú</h2>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Cerrar asistente"
          className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-xl"
        >
          ✕
        </button>
      </header>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label="Conversación"
        className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={message.from === 'user' ? 'flex justify-end' : 'flex justify-start'}
          >
            <div
              className={`max-w-[85%] space-y-1 rounded-2xl px-3 py-2 text-sm ${
                message.from === 'user' ? 'bg-emerald-700 text-white' : 'bg-gray-100 text-gray-900'
              }`}
            >
              <span className="sr-only">{message.from === 'user' ? 'Tú: ' : 'Asistente: '}</span>
              {message.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div
        role="group"
        aria-label="Preguntas sugeridas"
        className="flex gap-2 overflow-x-auto border-t border-gray-200 px-3 py-2"
      >
        {SUGGESTED_QUESTIONS.map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => onAsk(question)}
            className="min-h-11 shrink-0 rounded-full border border-emerald-700 px-3 text-sm font-medium text-emerald-900"
          >
            {question}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-gray-200 p-3">
        <label htmlFor="chat-input" className="sr-only">
          Escribe tu pregunta
        </label>
        <input
          id="chat-input"
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={MAX_QUESTION_LENGTH}
          placeholder="Escribe tu pregunta..."
          autoComplete="off"
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-gray-300 px-3"
        />
        <button
          type="submit"
          disabled={draft.trim() === ''}
          aria-label="Enviar pregunta"
          className="min-h-11 min-w-11 rounded-lg bg-emerald-700 text-white disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
        >
          ➤
        </button>
      </form>

      <p className="px-3 pb-2 text-xs text-gray-600">
        Asistente automático. No confirma si un plato es seguro para tu alergia: consulta con el
        personal.
      </p>
    </section>
  )
}
