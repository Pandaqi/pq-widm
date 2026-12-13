/** Toetsen die de rol tonen zolang je ze vasthoudt. */
export function isRolhoudToets(event: Pick<KeyboardEvent, "key">): boolean {
  return event.key === "Enter" || event.key === " ";
}
