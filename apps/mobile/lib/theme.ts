/** Design tokens — single source of truth for colors, spacing, typography. */

export const colors = {
  background: '#ffffff',
  surface: '#f5f6f8',
  border: '#e6e8eb',
  primary: '#2563eb',
  primaryText: '#ffffff',
  bubbleSent: '#2563eb',
  bubbleSentText: '#ffffff',
  bubbleReceived: '#f0f1f3',
  bubbleReceivedText: '#111111',
  text: '#111111',
  textMuted: '#6b7280',
  textLight: '#9ca3af',
  danger: '#dc2626',
  success: '#16a34a',
  // Deterministic avatar palette (index by name hash).
  avatars: [
    '#ef4444',
    '#f97316',
    '#eab308',
    '#22c55e',
    '#06b6d4',
    '#3b82f6',
    '#8b5cf6',
    '#ec4899',
  ],
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const typography = {
  title: { fontSize: 24, fontWeight: '700' as const },
  heading: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '400' as const },
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

/** Pick a stable avatar color from a name. */
export function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash |= 0;
  }
  return colors.avatars[Math.abs(hash) % colors.avatars.length];
}

/** Two-letter initials from a display name. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
