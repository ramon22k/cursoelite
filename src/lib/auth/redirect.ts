export function safeRedirectPath(value: string): string {
  if (value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')) {
    return value
  }
  return '/dashboard'
}
