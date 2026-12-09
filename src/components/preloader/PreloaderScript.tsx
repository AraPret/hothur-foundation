import { PRELOADER_SEEN_KEY } from './constants';

/*
 * Runs during HTML parsing, before the overlay is parsed, so it can never flash:
 *   - `.js` on <html>: JS is available, so the bloom starts from its hidden state.
 *   - `.preloader-seen`: the intro already played this session, so the overlay stays hidden.
 * The overlay's own CSS fallback still hides it after 2s if the app never hydrates.
 */
const SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem(${JSON.stringify(
  PRELOADER_SEEN_KEY,
)})==='1')d.classList.add('preloader-seen')}catch(e){}})();`;

export function PreloaderScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
