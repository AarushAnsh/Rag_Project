import { useEffect, useState, type ChangeEvent } from 'react'
import { listDocuments, uploadDocument, type Doc } from '../api'

export function Documents() {
  const [docs, setDocs] = useState<Doc[]>([])
  const [status, setStatus] = useState('')

  async function refresh() {
    setDocs(await listDocuments())
  }

  useEffect(() => {
    refresh()
  }, [])

  async function onFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    try {
      // one at a time, so we stay inside Gemini's free-tier rate limits
      for (const [i, file] of files.entries()) {
        setStatus(`Uploading ${i + 1} of ${files.length}: ${file.name}…`)
        await uploadDocument(file)
        await refresh()
      }
      setStatus('')
    } catch (err) {
      setStatus(err instanceof Error ? err.message : String(err))
    }
  }

  return (
    <section className="h-fit overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_2px_12px_rgba(120,80,40,0.08)]">
      <header className="flex items-center justify-between border-b border-stone-200/80 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <FileIcon className="h-4.5 w-4.5 text-accent" filled />
          <h2 className="text-[15px] font-semibold text-stone-900">Documents</h2>
        </div>
        {docs.length > 0 && (
          <span className="rounded-full bg-chip px-2.5 py-0.5 text-xs font-semibold text-chip-link">{docs.length}</span>
        )}
      </header>

      <div className="p-4">
        <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed border-[#E3B993] bg-soft px-4 py-7 text-center transition hover:border accent hover:bg-tint focus-within:border-accent focus-within:ring-2 focus-within:ring-[#B77945]/25">
          <input type="file" accept=".md,.txt" multiple onChange={onFiles} className="sr-only" />
          <svg
            className="mb-1 h-8 w-8 text-accent"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 18a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17 8.5a4.5 4.5 0 0 1 .5 8.98M12 20V11m0 0-3 3m3-3 3 3" />
          </svg>
          <span className="text-sm font-semibold text-stone-900">Upload .md or .txt files</span>
          <span className="text-xs text-stone-500">Click to browse</span>
        </label>

        {status && (
          <p className="mt-3 rounded-lg border border-line bg-soft px-3 py-2 text-sm text-stone-700">{status}</p>
        )}

        {docs.length === 0 ? (
          <p className="mt-5 text-center text-sm text-stone-500">No documents yet.</p>
        ) : (
          <ul className="mt-3">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center gap-3 rounded-lg px-1 py-2.5 hover:bg-soft">
                <FileIcon className="h-4.5 w-4.5 shrink-0 text-stone-700" />
                <span className="min-w-0 flex-1 truncate text-sm text-stone-800">{d.title}</span>
                <span className="shrink-0 rounded-full bg-chip px-2.5 py-0.5 text-xs font-medium text-chip-link">
                  {d.chunks} {d.chunks === 1 ? 'chunk' : 'chunks'}
                </span>
                <button
                  type="button"
                  aria-label={`More options for ${d.title}`}
                  className="shrink-0 rounded-md p-1 text-stone-700 transition hover:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-[#B77945]/30"
                >
                  <KebabIcon />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function FileIcon({ className, filled }: { className?: string; filled?: boolean }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5" stroke={filled ? '#fff' : 'currentColor'} />
      <path d="M9 13h6M9 17h6" stroke={filled ? '#fff' : 'currentColor'} />
    </svg>
  )
}

function KebabIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="5" r="1.7" />
      <circle cx="12" cy="12" r="1.7" />
      <circle cx="12" cy="19" r="1.7" />
    </svg>
  )
}