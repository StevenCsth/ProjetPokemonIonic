/** Identifiant unique léger (crypto.randomUUID n'existe que dans les contextes sécurisés). */
export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
