export function IconHapticsController({
  size = 18,
  stroke = 1.9
}: {
  readonly size?: number;
  readonly stroke?: number | string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Left vibration lines */}
      <path d="M2.5 9.5a7.5 7.5 0 0 0 0 5" />
      <path d="M4.6 10.5a4.5 4.5 0 0 0 0 3" />
      {/* Right vibration lines */}
      <path d="M21.5 9.5a7.5 7.5 0 0 1 0 5" />
      <path d="M19.4 10.5a4.5 4.5 0 0 1 0 3" />
      {/* DualSense silhouette */}
      <path d="M8.5 7.5h7a3.2 3.2 0 0 1 3.1 2.4l1 4.2a2.2 2.2 0 0 1-3.8 1.9l-1.5-1.5a1.5 1.5 0 0 0-1.1-.5h-2.4a1.5 1.5 0 0 0-1.1.5l-1.5 1.5a2.2 2.2 0 0 1-3.8-1.9l1-4.2A3.2 3.2 0 0 1 8.5 7.5z" />
      {/* Sticks / Touchpad */}
      <path d="M9.5 7.5v2.2h5V7.5" />
    </svg>
  );
}
