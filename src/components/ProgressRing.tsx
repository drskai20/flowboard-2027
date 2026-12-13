import { useId } from 'react'

interface ProgressRingProps {
  value: number
  size?: number
  stroke?: number
  className?: string
  label?: string
}

export function ProgressRing({
  value,
  size = 64,
  stroke = 6,
  className = '',
  label,
}: ProgressRingProps) {
  const rawId = useId()
  const gradientId = `ring-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - clamped / 100)

  return (
    <span
      className={`progress-ring ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `${clamped}% complete`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--project-ring-from, var(--accent))" />
            <stop offset="100%" stopColor="var(--project-ring-to, #b795ff)" />
          </linearGradient>
        </defs>
        <circle
          className="progress-ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
        />
        <circle
          className="progress-ring-value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke={`url(#${gradientId})`}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="progress-ring-label">{clamped}%</span>
    </span>
  )
}
