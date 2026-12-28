export const RESTRICTED_BIO_TERMS = [
  'school',
  'college',
  'university',
  'degree',
  'diploma',
  'student',
  'graduated',
  'graduation',
  'bachelor',
  'master of',
  'phd',
  'campus',
  'freshman',
  'sophomore',
  'junior year',
  'senior year',
  'years old',
] as const;

export const ALLOWED_HOSTS = new Set([
  'jehoshua.me',
  'hermann.jehoshua.me',
  'github.com',
  'www.linkedin.com',
  'www.youtube.com',
  'peerlist.io',
]);

export function hasLowercaseLetters(value: string): boolean {
  return /[a-z]/.test(value);
}

export function findRestrictedTerms(text: string): string[] {
  const lower = text.toLowerCase();
  return RESTRICTED_BIO_TERMS.filter((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(lower);
  });
}

export function isVerifiedHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && ALLOWED_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export function collectAllCopy(obj: unknown): string {
  if (typeof obj === 'string') return obj;
  if (Array.isArray(obj)) return obj.map(collectAllCopy).join(' ');
  if (obj && typeof obj === 'object') {
    return Object.values(obj as Record<string, unknown>)
      .map(collectAllCopy)
      .join(' ');
  }
  return '';
}

export function getCopyrightYear(date: Date = new Date()): number {
  return date.getFullYear();
}
