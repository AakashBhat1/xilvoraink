const HOME_AFTER_SIGN_IN = '/account';

/** Where to go after signing in. Only pages of this site are accepted. */
export function readReturnPath(search: string): string {
  const next = new URLSearchParams(search).get('next') ?? '';
  return /^\/(?![/\\])[\w\-./?=&%]*$/.test(next) ? next : HOME_AFTER_SIGN_IN;
}

export function signInPathFor(returnPath: string): string {
  return `/login?next=${encodeURIComponent(returnPath)}`;
}
