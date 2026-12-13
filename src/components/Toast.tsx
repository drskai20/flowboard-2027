import { useEffect } from 'react'
import { Check, Info, Trash2, X } from 'lucide-react'

export interface ToastMessage {
  id: number
  message: string
  tone?: 'success' | 'info' | 'danger'
  actionLabel?: string
  onAction?: () => void
}

interface ToastProps {
  toast: ToastMessage
  onDismiss: () => void
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 5600)
    return () => window.clearTimeout(timer)
  }, [toast.id, onDismiss])

  const Icon = toast.tone === 'danger' ? Trash2 : toast.tone === 'info' ? Info : Check

  return (
    <div className={`toast toast-${toast.tone ?? 'success'}`} role="status" aria-live="polite">
      <span className="toast-icon" aria-hidden="true">
        <Icon size={16} strokeWidth={2.4} />
      </span>
      <p className="toast-message">{toast.message}</p>
      {toast.actionLabel && toast.onAction && (
        <button
          className="toast-action"
          type="button"
          onClick={() => {
            toast.onAction?.()
            onDismiss()
          }}
        >
          {toast.actionLabel}
        </button>
      )}
      <button className="toast-close" type="button" onClick={onDismiss} aria-label="Dismiss notification">
        <X size={15} />
      </button>
    </div>
  )
}
