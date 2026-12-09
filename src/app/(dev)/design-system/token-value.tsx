'use client';

/** The production CSS minifier shortens hex colours (#ff9933 → #f93); show the full form. */
function expandHex(value: string) {
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(value);
  return (
    short
      ? `#${short
          .slice(1)
          .map((c) => c + c)
          .join('')}`
      : value
  ).toUpperCase();
}

/**
 * Prints the live, computed value of a CSS custom property *as resolved where it is rendered*,
 * so a swatch inside a data-theme="light" section shows the light value.
 */
export function TokenValue({ name }: { name: `--${string}` }) {
  return (
    <code
      className="font-mono text-small text-fg-muted"
      ref={(el) => {
        if (el) el.textContent = expandHex(getComputedStyle(el).getPropertyValue(name).trim());
      }}
    />
  );
}
