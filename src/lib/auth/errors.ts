export function mapAuthError(message: string): string {
  if (message.toLowerCase().includes('invalid login credentials')) {
    return 'Email ou senha incorretos.'
  }
  return 'Não foi possível entrar. Tente novamente em instantes.'
}
