const LOADER_CSS = `
.letterbox-spin {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
}
.letterbox-spin span {
  display: block;
  border-radius: 999px;
  animation: letterbox-blink 1.05s ease-in-out infinite;
}
.letterbox-spin span:nth-child(2) { animation-delay: 0.18s; }
.letterbox-spin span:nth-child(3) { animation-delay: 0.36s; }
.letterbox-spin.is-md span { width: 1.05rem; height: 1.05rem; }
.letterbox-spin.is-sm span { width: 0.72rem; height: 0.72rem; }
@keyframes letterbox-blink {
  0%, 100% { opacity: 0.2; transform: scale(0.82); }
  45% { opacity: 1; transform: scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  .letterbox-spin span { animation: none; opacity: 1; }
}
`;

export function LetterboxLoader({
  label,
  size = "md",
  className = "mt-8",
}: {
  label?: string;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center gap-4 ${className}`} role="status">
      <style>{LOADER_CSS}</style>
      <div className={`letterbox-spin is-${size}`} aria-hidden="true">
        <span style={{ backgroundColor: "#ff8000" }} />
        <span style={{ backgroundColor: "#00e054" }} />
        <span style={{ backgroundColor: "#40bcf4" }} />
      </div>
      <p className="text-sm tracking-[0.18em]">Loading...</p>
      {label ? <span className="sr-only">{label}</span> : null}
    </div>
  );
}
