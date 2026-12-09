/*
 * Runs during HTML parsing, before the overlay is parsed: adds `.js` to <html> so the bloom starts
 * from its hidden state instead of flashing the finished flower. Without JS the class is never
 * added and the overlay shows the static flower until its CSS fallback fades it.
 */
const SCRIPT = "document.documentElement.classList.add('js');";

export function PreloaderScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
