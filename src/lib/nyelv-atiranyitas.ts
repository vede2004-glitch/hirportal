/** Az accept-language első (legelőnyösebb) nyelve magyar-e. */
export function magyarBongeszo(acceptLanguage: string | null | undefined): boolean {
  const first = (acceptLanguage ?? "").split(",")[0]?.split(";")[0]?.trim().toLowerCase() ?? "";
  return first === "hu" || first.startsWith("hu-");
}
