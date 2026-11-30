/**
 * In-app “what’s new” copy for the current store version (see app.json → expo.version).
 * Update `LINES` when you ship a new release. Bullets are English by product request.
 *
 * These notes cover the changes made after version 4.3.18.
 */
export const RELEASE_NOTES_LINES: string[] = [
  'Release 4.4.0: three improvements have been added since version 4.3.18.',
  'Dashboard: the currency selector is aligned with the right edge of the control row.',
  'Books: ISBN barcode scanning now works in Vercel, Netlify, Cloudflare, and other HTTPS browsers.',
  'Dashboard: the notification icon opens a visible activity panel with unread messages, received offers, and sent-offer updates.',
];

export function releaseNotesDismissStorageKey(appVersion: string): string {
  const safe = appVersion.replace(/[^0-9a-zA-Z._-]/g, '_');
  return `leepool_release_notes_never_${safe}`;
}
