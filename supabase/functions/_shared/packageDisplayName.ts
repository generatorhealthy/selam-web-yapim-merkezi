// Old stored "Premium" order names are shown with current package names (stored rows unchanged).
export function packageDisplayName(name: string | null | undefined): string {
  return String(name ?? "").replace(/Premium\s*Plus/gi, "Expert OS Plus").replace(/Premium(?!\s*Plus)/gi, "Expert OS");
}
