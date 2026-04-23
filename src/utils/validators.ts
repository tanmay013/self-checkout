export function isValidPincode(value: string): boolean {
  return /^\d{6}$/.test(value.trim());
}

export function isValidPhone(value: string): boolean {
  return /^\d{10}$/.test(value.trim());
}
