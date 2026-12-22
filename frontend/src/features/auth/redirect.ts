export function getSafeRedirect(raw: string | null): string {
  if (!raw) {
    return '/';
  }

  if (raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }

  return '/';
}
