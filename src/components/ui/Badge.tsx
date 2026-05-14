interface BadgeProps {
  status: 'confirmed' | 'cancelled' | 'completed' | 'free' | 'professional' | 'apprentice'
  className?: string
}

const config = {
  confirmed:    { label: 'Potvrđeno',     classes: 'bg-success/10 text-success border-success/20' },
  cancelled:    { label: 'Otkazano',      classes: 'bg-danger/10 text-danger border-danger/20' },
  completed:    { label: 'Završeno',      classes: 'bg-muted/10 text-muted border-border' },
  free:         { label: 'Besplatno',     classes: 'bg-accent/10 text-accent border-accent/20' },
  professional: { label: 'Profesionalac', classes: 'bg-accent/10 text-accent border-accent/20' },
  apprentice:   { label: 'Učenik',        classes: 'bg-surface text-muted border-border' },
}

export default function Badge({ status, className = '' }: BadgeProps) {
  const { label, classes } = config[status]
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium border rounded-full ${classes} ${className}`}
    >
      {label}
    </span>
  )
}
