// Compares in time that does not depend on where the strings differ.
// An unset expected passcode never matches.
export function passcodeMatches(input: string, expected: string | undefined): boolean {
  if (!expected) return false;
  let diff = input.length ^ expected.length;
  const length = Math.max(input.length, expected.length);
  for (let i = 0; i < length; i++) {
    diff |= (input.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
  }
  return diff === 0;
}
