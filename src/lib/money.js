export function formatNaira(naira) {
  const value = Number(naira) || 0;
  return `₦${value.toLocaleString("en-NG")}`;
}

export function nairaToKobo(naira) {
  return Math.round(Number(naira) * 100);
}

export const DEFAULT_DELIVERY_FEE = 1500;
