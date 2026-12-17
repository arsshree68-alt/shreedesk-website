export default function Logo({ className = '' }: { className?: string }) {
  return (
    <img
      src="/logo.png"
      alt="ShreeDesk"
      className={`${className} object-contain`}
    />
  );
}