export default function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#0b1b33" />
      <path d="M21 11c-.9-1.3-2.5-2-4.7-2-2.7 0-4.3 1.2-4.3 3.1 0 4.6 9 2.1 9 7.1 0 2-1.8 3.3-4.8 3.3-2.2 0-4-.7-5.2-2" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="23.5" cy="23.5" r="2.5" fill="#f97316" />
    </svg>
  );
}
