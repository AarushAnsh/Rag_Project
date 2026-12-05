import { useState, type FormEvent } from 'react'
import { askQuestion, type ChatReply } from '../api'

type Message = { role: 'user'; text: string } | { role: 'bot'; reply: ChatReply } | { role: 'error'; text: string }

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)

  async function send(e: FormEvent) {
    e.preventDefault()
    const q = question.trim()
    if (!q || busy) return
    setQuestion('')
    setMessages((m) => [...m, { role: 'user', text: q }])
    setBusy(true)
    try {
      const reply = await askQuestion(q)
      setMessages((m) => [...m, { role: 'bot', reply }])
    } catch (err) {
      setMessages((m) => [...m, { role: 'error', text: err instanceof Error ? err.message : String(err) }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_2px_12px_rgba(120,80,40,0.08)]">
      <header className="flex items-center justify-between border-b border-stone-200/80 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full text-accent" />
          <h2 className="text-[15px] font-semibold text-stone-900">Chat</h2>
        </div>
        <button
          type="button"
          aria-label="Chat options"
          className="rounded-md p-1 text-stone-700 transition hover:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-[#B77945]/30"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="5" r="1.7" />
            <circle cx="12" cy="12" r="1.7" />
            <circle cx="12" cy="19" r="1.7" />
          </svg>
        </button>
      </header>

      <div className="flex min-h-80 flex-1 flex-col gap-3 bg-linear-to-b from-[#FFFCF8] to-[#FBF1E6] px-5 py-5">
        {messages.length === 0 && (
          <div className="m-auto flex flex-col items-center text-center">
            <svg
              className="mb-4 h-16 w-16 text-accent"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M26 12c-9.4 0-17 6-17 13.5 0 3.4 1.6 6.5 4.2 8.9L11 42l8.4-3.6c2 .6 4.2 1 6.6 1 9.4 0 17-6 17-13.5S35.4 12 26 12Z" />
              <path d="M44 28c6.5.8 11 5 11 10.5 0 3-1.4 5.7-3.7 7.600L53 52l-7-3c-1.5.4-3.1.6-4.8.6-5 0-9.4-1.9-12-4.8" />
              <circle cx="20" cy="26" r="1.4" fill="currentColor" />
              <circle cx="30" cy="26" r="1.4" fill="currentColor" />
              <path d="M5 8l4 3M2 17h5M59 14l-4 3M61 24h-5" />
            </svg>
            <p className="text-[15px] font-semibold text-stone-900">Ask something about your documents</p>
            <p className="mt-1 text-sm text-stone-500">Answers include numbered sources you can open.</p>
          </div>
        )}
        {messages.map((m, i) =>
          m.role === 'bot' ? (
            <Answer key={i} reply={m.reply} />
          ) : m.role === 'user' ? (
            <p
              key={i}
              className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-sm leading-relaxed text-white shadow-sm"
            >
              {m.text}
            </p>
          ) : (
            <p
              key={i}
              role="alert"
              className="max-w-[85%] self-start rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {m.text}
            </p>
          ),
        )}
        {busy && (
          <div className="flex items-center gap-1 self-start rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3 shadow-sm">
            <span className="sr-only">Thinking…</span>
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:-0.3s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:-0.15s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent" />
          </div>
        )}
      </div>

      <form className="flex items-center gap-2 border-t border-stone-200/80 bg-white p-3" onSubmit={send}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="My Nova X1 fell in a pool for 2 hours. Is it covered?"
          className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-accent focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B77945]/25"
        />
        <button
          type="submit"
          disabled={busy}
          className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-accent focus:outline-none focus:ring-2 focus:ring-[#B77945]/40 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m22 2-7 20-4-9-9-4 20-7Z" />
            <path d="M22 2 11 13" />
          </svg>
          Send
        </button>
      </form>
    </section>
  )
}

// Turns "[1]" markers in the answer into chips; clicking one shows that source.
function Answer({ reply }: { reply: ChatReply }) {
  const [open, setOpen] = useState<number | null>(null)
  const parts = reply.answer.split(/(\[\d+\])/)
  const source = open === null ? null : reply.sources[open - 1]

  return (
    <div className="max-w-[90%] self-start rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3 shadow-sm">
      <p className="text-sm leading-relaxed text-stone-800">
        {parts.map((part, i) => {
          const n = part.match(/^\[(\d+)\]$/)?.[1]
          if (!n || !reply.sources[Number(n) - 1]) return part
          const active = open === Number(n)
          return (
            <button
              key={i}
              onClick={() => setOpen(active ? null : Number(n))}
              aria-pressed={active}
              className={`mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 align-text-top text-[11px] font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#B77945]/40 ${
                active ? 'bg-accent text-white' : 'bg-chip text-chip-link hover:bg-[#F0D8BF]'
              }`}
            >
              {n}
            </button>
          )
        })}
      </p>
      {source && (
        <blockquote className="mt-3 rounded-lg border border-[#EBD3BD]line border-l-4 border-l-accent bg-soft px-3.5 py-3">
          <strong className="text-sm font-semibold text-stone-900">
            [{open}] {source.title}
          </strong>
          <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-stone-600">{source.content}</p>
        </blockquote>
      )}
    </div>
  )
}