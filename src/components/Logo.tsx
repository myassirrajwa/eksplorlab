interface Props { className?: string }

export default function Logo({ className = 'h-9 w-9' }: Props) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-brand-600" />
      <path d="M24 14h16M28 14v14L16 48a4 4 0 0 0 3.5 6h25a4 4 0 0 0 3.5-6L36 28V14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="27" cy="44" r="3" fill="#a8d5b1" />
      <circle cx="37" cy="40" r="2.5" fill="#ffffff" />
    </svg>
  );
}
