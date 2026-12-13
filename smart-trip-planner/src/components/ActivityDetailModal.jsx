
import { useRef, useState } from 'react'
import { validateActivity } from '../utils/validators'
import useDialogAccessibility from '../hooks/useDialogAccessibility'

export default function ActivityDetailModal({
  activity,
  onSave,
  onClose,
}) {
  const dialogRef = useRef(null)

  const [form, setForm] = useState(() => ({
    title: activity?.title || '',
    description: activity?.description || '',
    category: activity?.category || 'Sightseeing',
    duration: activity?.duration || '',
    cost: activity?.cost ?? '',
    time: activity?.time || '',
  }))

  const [errors, setErrors] = useState({})

  useDialogAccessibility(dialogRef, onClose)

  function handleChange(e) {
    const { name, value } = e.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    setErrors((current) => ({
      ...current,
      [name]: '',
    }))
  }

  function handleSubmit(e) {
    e.preventDefault()

    const result = validateActivity(form)

    if (!result.isValid) {
      setErrors(result.errors)
      return
    }

    onSave({
      ...form,
      duration: Number(form.duration),
      cost: Number(form.cost),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-modal-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 id="activity-modal-title" className="text-xl font-bold">
            {activity ? 'Edit Activity' : 'Add Activity'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="activity-title" className="mb-1 block text-sm">
              Activity title
            </label>

            <input
              id="activity-title"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full rounded-lg border border-stone-300 p-3"
              required
            />

            {errors.title && (
              <p role="alert" className="mt-1 text-sm text-red-600">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="activity-description"
              className="mb-1 block text-sm"
            >
              Description
            </label>

            <textarea
              id="activity-description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-lg border border-stone-300 p-3"
            />

            {errors.description && (
              <p role="alert" className="mt-1 text-sm text-red-600">
                {errors.description}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="activity-category"
              className="mb-1 block text-sm"
            >
              Category
            </label>

            <select
              id="activity-category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full rounded-lg border border-stone-300 p-3"
            >
              <option value="Sightseeing">Sightseeing</option>
              <option value="Food">Food</option>
              <option value="Transit">Transit</option>
              <option value="Hotel">Hotel</option>
              <option value="Entertainment">Entertainment</option>
            </select>

            {errors.category && (
              <p role="alert" className="mt-1 text-sm text-red-600">
                {errors.category}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="activity-duration"
                className="mb-1 block text-sm"
              >
                Duration (minutes)
              </label>

              <input
                id="activity-duration"
                name="duration"
                type="number"
                min="1"
                value={form.duration}
                onChange={handleChange}
                className="w-full rounded-lg border border-stone-300 p-3"
                required
              />

              {errors.duration && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.duration}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="activity-cost"
                className="mb-1 block text-sm"
              >
                Estimated cost
              </label>

              <input
                id="activity-cost"
                name="cost"
                type="number"
                min="0"
                value={form.cost}
                onChange={handleChange}
                className="w-full rounded-lg border border-stone-300 p-3"
                required
              />

              {errors.cost && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.cost}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="activity-time" className="mb-1 block text-sm">
              Time
            </label>

            <input
              id="activity-time"
              name="time"
              value={form.time}
              onChange={handleChange}
              placeholder="e.g. 10:00 AM"
              className="w-full rounded-lg border border-stone-300 p-3"
            />
          </div>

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
              Save Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
