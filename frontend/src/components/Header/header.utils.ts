export function getInitials(name: string | undefined) {
  if (!name) return '?';

  const [first = '', second = ''] = name.trim().split(/\s+/);

  return `${first[0] ?? ''}${second[0] ?? ''}`.toUpperCase();
}