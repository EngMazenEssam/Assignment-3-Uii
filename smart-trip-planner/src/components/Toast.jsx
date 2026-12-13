
export default function Toast({ message, onClose }) {
  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-[70] flex items-center gap-4 rounded-xl bg-stone-900 px-5 py-4 text-sm text-white shadow-lg"
    >
      <span>{message}</span>

      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="text-stone-300 hover:text-white"
      >
        ✕
      </button>
    </div>
  )
}
