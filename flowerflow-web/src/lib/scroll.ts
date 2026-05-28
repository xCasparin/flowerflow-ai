/**
 * Sticky-nav-aware smooth scroll helper.
 * Scrolls to the given section id; passes "home" to scroll to top.
 * No-ops on the server (SSR-safe).
 */
export function scrollToSection(id: string): void {
  if (typeof window === "undefined") return;
  if (id === "home") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}
