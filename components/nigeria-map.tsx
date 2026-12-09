// Simplified Nigeria outline drawn as vector art, stored locally in code.
export function NigeriaMap({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ng-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C47B60" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#A65F46" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#B9AA96" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {/* Nigeria silhouette: north border, eastern edge along Cameroon,
          the Niger Delta notch in the south, western edge along Benin */}
      <path
        d="M 27 10
           L 38 6 L 47 8 L 55 6 L 64 9 L 72 7 L 79 12 L 82 20 L 87 27
           L 90 36 L 89 45 L 91 54 L 87 62 L 88 70 L 83 76 L 77 74
           L 72 79 L 68 87 L 64 93 L 61 86 L 57 79 L 51 77 L 47 82
           L 43 91 L 39 84 L 36 76 L 31 70 L 27 62 L 22 55 L 18 46
           L 13 37 L 15 28 L 20 19 Z"
        fill="url(#ng-fill)"
        stroke="#D8D0C4"
        strokeOpacity="0.7"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {/* Lagos / studio marker on the coast */}
      <circle cx="34" cy="72" r="1.6" fill="#F5F1EA" />
      <circle cx="34" cy="72" r="3.4" fill="none" stroke="#F5F1EA" strokeOpacity="0.4" strokeWidth="0.5" />
      {/* Niger Delta hint */}
      <path
        d="M 47 82 Q 52 86 57 79"
        fill="none"
        stroke="#F5F1EA"
        strokeOpacity="0.35"
        strokeWidth="0.6"
      />
    </svg>
  );
}
