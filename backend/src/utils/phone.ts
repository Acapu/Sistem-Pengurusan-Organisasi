const PHONE_RE = /^(\+60|0)\d{8,10}$/

export function isValidPhone(phone: string): boolean {
  return PHONE_RE.test(phone.replace(/[\s\-().]/g, ''))
}

export function normalizePhone(phone: string): string {
  const clean = phone.replace(/[\s\-().]/g, '')
  return clean.startsWith('0') ? '+60' + clean.slice(1) : clean
}
