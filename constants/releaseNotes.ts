/**
 * In-app “what’s new” copy for the current store version (see app.json → expo.version).
 * Update `LINES` when you ship a new release. Bullets are English by product request.
 *
 * These notes cover the ten changes made after version 4.3.8.
 */
export const RELEASE_NOTES_LINES: string[] = [
  'Release 4.3.18: ten changes have been added since version 4.3.8.',
  'PWA: restored the LeePool typography, manifest, icons, and install assets across the web deployments.',
  'Dashboard: increased the mobile bottom navigation height and improved label visibility.',
  'Bitcoin: mining, block height, progress, and currency controls now use compact fixed-size icon buttons.',
  'Dashboard: mining and block information panels open below their buttons without moving the controls.',
  'Dashboard: opening one information panel now closes any other open panel.',
  'Dashboard: open panels now push the statistic cards down instead of covering them.',
  'Dashboard: the mining icon is purple, the currency icon is green, and the hashrate is highlighted in bold purple.',
  'Dashboard: the block-height panel is aligned with the right edge of the controls on mobile screens.',
  'Bitcoin: restored the next difficulty adjustment and remaining block count from the current Mempool API.',
  'Dashboard: corrected the final block-height panel spacing so it no longer leaves a gap at the right edge.',
];

export function releaseNotesDismissStorageKey(appVersion: string): string {
  const safe = appVersion.replace(/[^0-9a-zA-Z._-]/g, '_');
  return `leepool_release_notes_never_${safe}`;
}
