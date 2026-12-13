import type { Member } from '../types'

interface AvatarProps {
  member: Member | null | undefined
  size?: 'xs' | 'sm' | 'md' | 'lg'
  className?: string
}

export function Avatar({ member, size = 'md', className = '' }: AvatarProps) {
  if (!member) {
    return (
      <span
        className={`avatar avatar-empty avatar-${size} ${className}`}
        role="img"
        aria-label="Unassigned"
        title="Unassigned"
      >
        ?
      </span>
    )
  }

  return (
    <span
      className={`avatar avatar-${member.color} avatar-${size} ${className}`}
      role="img"
      aria-label={member.name}
      title={member.name}
    >
      {member.initials}
    </span>
  )
}

interface AvatarStackProps {
  members: Member[]
  max?: number
  size?: 'xs' | 'sm' | 'md'
}

export function AvatarStack({ members, max = 4, size = 'sm' }: AvatarStackProps) {
  const visible = members.slice(0, max)
  const remaining = members.length - visible.length

  return (
    <span className="avatar-stack" aria-label={`Team members: ${members.map((m) => m.name).join(', ')}`}>
      {visible.map((member) => (
        <Avatar key={member.id} member={member} size={size} />
      ))}
      {remaining > 0 && (
        <span className={`avatar avatar-more avatar-${size}`} aria-label={`${remaining} more members`}>
          +{remaining}
        </span>
      )}
    </span>
  )
}
