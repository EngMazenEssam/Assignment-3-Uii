
import { useEffect } from 'react'

export default function useDialogAccessibility(
  dialogRef,
  onClose,
  closeOnEscape = true,
) {
  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    const previousFocus = document.activeElement

    function getFocusableElements() {
      return Array.from(
        dialog.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter(
        (element) =>
          !element.hasAttribute('hidden') &&
          element.getAttribute('aria-hidden') !== 'true',
      )
    }

    const focusableElements = getFocusableElements()

    if (focusableElements.length > 0) {
      focusableElements[0].focus()
    } else {
      dialog.focus()
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape' && closeOnEscape) {
        event.preventDefault()
        onClose?.()
        return
      }

      if (event.key !== 'Tab') return

      const elements = getFocusableElements()

      if (elements.length === 0) {
        event.preventDefault()
        dialog.focus()
        return
      }

      const firstElement = elements[0]
      const lastElement = elements[elements.length - 1]

      if (
        event.shiftKey &&
        document.activeElement === firstElement
      ) {
        event.preventDefault()
        lastElement.focus()
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)

      if (
        previousFocus instanceof HTMLElement &&
        document.contains(previousFocus)
      ) {
        previousFocus.focus()
      }
    }
  }, [dialogRef, onClose, closeOnEscape])
}
