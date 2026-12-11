// Letters a guest sealed in this browser, kept so they can be saved to a
// keepsake box if the guest signs in later.
const KEY = "dearly-noted:pending-claims";
const MAX = 20;

export type PendingClaim = { id: string; token: string };

export function readPendingClaims(): PendingClaim[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (c): c is PendingClaim =>
          typeof c === "object" &&
          c !== null &&
          typeof (c as PendingClaim).id === "string" &&
          typeof (c as PendingClaim).token === "string",
      )
      .slice(-MAX);
  } catch {
    return [];
  }
}

export function addPendingClaim(claim: PendingClaim) {
  try {
    const next = [...readPendingClaims(), claim].slice(-MAX);
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable: the letter still works, it just can't be saved later.
  }
}

export function clearPendingClaims() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
