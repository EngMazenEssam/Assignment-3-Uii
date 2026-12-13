
import { useState } from 'react'

export default function InlineEditor({
  title,
  initialValue = '',
  initialDate = '',
  showDate = false,
  onSave,
  onClose,
}) {
  const [name, setName] = useState(initialValue)
  const [date, setDate] = useState(initialDate)

  function handleSubmit(e) {
    e.preventDefault()

    if (!name.trim()) return

    onSave({
      title: name.trim(),
      date,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="day-editor-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id="day-editor-title" className="mb-5 text-xl font-bold">
          {title}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="day-name" className="mb-1 block text-sm">
              Day name
            </label>
            <input
              id="day-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-stone-300 p-3"
              required
            />
          </div>

          {showDate && (
            <div>
              <label htmlFor="day-date" className="mb-1 block text-sm">
                Date
              </label>
              <input
                id="day-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 p-3"
              />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 px-4 py-2"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-emerald-800 px-5 py-2 text-white"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
