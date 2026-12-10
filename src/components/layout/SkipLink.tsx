'use client';

/** First link on the page. Works without JS; with JS it also moves focus past Lenis's anchors. */
export function SkipLink() {
  return (
    <a
      href="#main"
      onClick={(event) => {
        const main = document.getElementById('main');
        if (!main) return;
        event.preventDefault();
        main.focus();
      }}
      className="sr-only rounded-pill bg-brand-saffron px-5 py-3 font-semibold text-brand-navy focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-5 focus:py-3"
    >
      Skip to content
    </a>
  );
}
