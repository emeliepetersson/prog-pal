export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Turns Supabase auth errors into short Swedish messages. */
export function authErrorMessage(error: { message?: string; code?: string; status?: number }): string {
  const code = error.code ?? '';
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit' || error.status === 429) {
    return 'För många försök. Vänta en stund och försök igen.';
  }
  if (code === 'otp_expired' || code === 'invalid_credentials') {
    return 'Koden är fel eller har gått ut. Försök igen eller begär en ny kod.';
  }
  if (error.message?.toLowerCase().includes('network')) {
    return 'Ingen internetanslutning. Kontrollera nätet och försök igen.';
  }
  return 'Något gick fel. Försök igen.';
}
