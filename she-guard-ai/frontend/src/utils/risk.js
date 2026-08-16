export function riskLevel(score) {
  if (score <= 29) return { label: 'Safe', tier: 'safe', color: 'text-safe', dot: 'bg-safe' }
  if (score <= 59) return { label: 'Suspicious', tier: 'suspicious', color: 'text-warn', dot: 'bg-warn' }
  if (score <= 79) return { label: 'High Risk', tier: 'high_risk', color: 'text-orange-400', dot: 'bg-orange-400' }
  return { label: 'Potential Emergency', tier: 'emergency', color: 'text-danger', dot: 'bg-danger' }
}

export function routeTierMeta(tier) {
  switch (tier) {
    case 'safe':
      return { label: 'Safest Route', emoji: '🟢', color: 'text-safe', badge: 'badge-safe' }
    case 'balanced':
      return { label: 'Balanced Route', emoji: '🟡', color: 'text-warn', badge: 'badge-warn' }
    default:
      return { label: 'Higher Risk', emoji: '🔴', color: 'text-danger', badge: 'badge-danger' }
  }
}

export function formatTime(dateString) {
  if (!dateString) return ''
  const d = new Date(dateString)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function formatDate(dateString) {
  if (!dateString) return ''
  const d = new Date(dateString)
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
}
