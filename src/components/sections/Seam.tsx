const COLOR = {
  dark: '#070b1f',
  elevated: '#0e1433',
  sunken: '#050817',
  light: '#faf7f0',
} as const;

/** 120px gradient that joins two differently themed sections. */
export function Seam({ from, to }: { from: keyof typeof COLOR; to: keyof typeof COLOR }) {
  return (
    <div
      aria-hidden="true"
      className="h-[120px]"
      style={{ background: `linear-gradient(in oklab, ${COLOR[from]}, ${COLOR[to]})` }}
    />
  );
}
