import type { KeyboardEvent } from 'react';

/**
 * Props agar elemen non-tombol (mis. bagian SVG) bisa diklik DAN dipakai dengan keyboard:
 * fokus lewat Tab, aktif dengan Enter/Spasi, dan terbaca pembaca layar sebagai tombol.
 */
export function pressable(onActivate: () => void, label: string, opts: { disabled?: boolean; pressed?: boolean } = {}) {
  if (opts.disabled) return {};
  return {
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': label,
    ...(opts.pressed !== undefined ? { 'aria-pressed': opts.pressed } : {}),
    onClick: onActivate,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onActivate(); }
    },
  };
}
