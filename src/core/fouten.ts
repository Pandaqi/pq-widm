export function leesFout(fout: unknown): string {
  if (fout instanceof Error) return fout.message;
  return String(fout);
}
