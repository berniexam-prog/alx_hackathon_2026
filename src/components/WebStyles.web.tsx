import { useEffect } from "react";

/**
 * Web only (D53).
 * - Wide screens: the floating tabs sit on the header's centre line.
 * - Phone-width screens: the floating tab bar moves to the bottom so it does not cover the
 *   header (logo, SOS, Exit).
 * - Printing: the fixed-height scroll areas grow to full height so nothing is cut off, and the
 *   app's colours are kept.
 */
const WEB_CSS = `
@media screen and (min-width: 641px) {
  /* Centre the floating tabs on the 60 px header (D54). */
  [class*="navigationMenuRoot"] { top: 10px !important; }
}
@media screen and (max-width: 640px) {
  [class*="navigationMenuRoot"] { top: auto !important; bottom: 16px !important; box-shadow: 0 2px 12px rgba(0,0,0,0.18); }
  [class*="tabContent"] { padding-bottom: 72px; box-sizing: border-box; }
}
@media print {
  @page { margin: 12mm; }
  html, body, #root { height: auto !important; min-height: 0 !important; overflow: visible !important; }
  #root * { overflow: visible !important; max-height: none !important; }
  #root div { flex-shrink: 0 !important; }
  * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
}
`;

export function WebStyles() {
  useEffect(() => {
    const style = document.createElement("style");
    style.setAttribute("data-safecircle", "web");
    style.textContent = WEB_CSS;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);
  return null;
}
