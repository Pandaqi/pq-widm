const ID_PATROON = /^[a-z0-9][a-z0-9-]*$/;

export function isGeldigId(id: unknown): id is string {
  return typeof id === "string" && ID_PATROON.test(id);
}
