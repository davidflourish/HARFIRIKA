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
    <clipPath id="ng-flag-clip">
      <circle cx="50" cy="50" r="44" />
    </clipPath>
  </defs>

  <g clipPath="url(#ng-flag-clip)">
    {/* Nigerian flag: Green, White, Green */}
    <rect x="0" y="0" width="33.33" height="100" fill="#008751" />
    <rect x="33.33" y="0" width="33.34" height="100" fill="#FFFFFF" />
    <rect x="66.67" y="0" width="33.33" height="100" fill="#008751" />
  </g>

  {/* Subtle circular border */}
  <circle
    cx="50"
    cy="50"
    r="44"
    fill="none"
    stroke="#D8D0C4"
    strokeOpacity="0.7"
    strokeWidth="1"
  />
</svg>
  );
}
