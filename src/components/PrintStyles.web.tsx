import { useEffect } from "react";

/**
 * Web only (D53): lets the judges print a page cleanly. The app's screens are fixed-height
 * scroll areas; when printing, everything grows to its full height so no content is cut off,
 * and the app's colours are kept.
 */
const PRINT_CSS = `
@media print {
  @page { margin: 12mm; }
  html, body, #root { height: auto !important; min-height: 0 !important; overflow: visible !important; }
  #root * { overflow: visible !important; max-height: none !important; }
  #root div { flex-shrink: 0 !important; }
  * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
}
`;

export function PrintStyles() {
  useEffect(() => {
    const style = document.createElement("style");
    style.setAttribute("data-safecircle", "print");
    style.textContent = PRINT_CSS;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);
  return null;
}
