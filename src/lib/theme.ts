/** The stylesheet is class-driven, so the class is what follows the system. */
export function followSystemTheme(): void {
  if (typeof matchMedia !== "function") return;
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const apply = () => document.documentElement.classList.toggle("dark", dark.matches);
  apply();
  dark.addEventListener("change", apply);
}
