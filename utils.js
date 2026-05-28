// js/utils.js
export function parseOperand(s) {
  const cleaned = s.replace(/,/g, '');
  if (cleaned.includes('/')) {
    const [n, d] = cleaned.split('/').map(Number);
    return n / d;
  }
  return Number(cleaned);
}

export function gcd(a, b) {
  return b ? gcd(b, a % b) : a;
}

export function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

export function simplifyFrac(s) {
  const [n, d] = s.split('/').map(Number);
  const g = gcd(n, d);
  return `${n/g}/${d/g}`;
}
