import { SimplePool } from 'nostr-tools/pool';
import * as nip04 from 'nostr-tools/nip04';
import { loadKeys, RELAYS, type NostrKeys } from '@/utils/nostr';
import { getDmReadCursor } from '@/utils/nostrDmReadCursor';
import { tryParseStructuredNostrMessage } from '@/utils/offerMessages';

export type ActivityNotificationSummary = {
  unreadMessages: number;
  receivedOffers: number;
  offerUpdates: number;
};

const EMPTY_SUMMARY: ActivityNotificationSummary = {
  unreadMessages: 0,
  receivedOffers: 0,
  offerUpdates: 0,
};

type IncomingEvent = {
  id: string;
  pubkey: string;
  created_at: number;
  content: string;
};

async function countForKeys(keys: NostrKeys): Promise<ActivityNotificationSummary> {
  const pool = new SimplePool();
  try {
    const events = await pool.querySync([...RELAYS], {
      kinds: [4],
      '#p': [keys.publicKey],
      limit: 200,
    }) as IncomingEvent[];

    const byPeer = new Map<string, IncomingEvent[]>();
    for (const event of events) {
      const peerEvents = byPeer.get(event.pubkey) ?? [];
      peerEvents.push(event);
      byPeer.set(event.pubkey, peerEvents);
    }

    const summary = { ...EMPTY_SUMMARY };
    for (const [peerHex, peerEvents] of byPeer) {
      const cursor = await getDmReadCursor(keys.publicKey, peerHex);
      const unread = peerEvents.filter((event) => cursor === null || event.created_at > cursor);
      const limitedUnread = cursor === null ? unread.slice(0, 9) : unread;

      for (const event of limitedUnread) {
        let plaintext: string;
        try {
          plaintext = await nip04.decrypt(keys.privateKey, peerHex, event.content);
        } catch {
          continue;
        }

        const structured = tryParseStructuredNostrMessage(plaintext);
        if (structured?.type === 'offer') {
          summary.receivedOffers += 1;
        } else if (
          structured?.type === 'offer_accepted' ||
          structured?.type === 'offer_rejected' ||
          structured?.type === 'offer_cancelled'
        ) {
          summary.offerUpdates += 1;
        } else {
          summary.unreadMessages += 1;
        }
      }
    }

    return summary;
  } finally {
    pool.destroy();
  }
}

export async function getActivityNotificationSummary(): Promise<ActivityNotificationSummary> {
  const keys = await loadKeys();
  if (!keys) return EMPTY_SUMMARY;

  try {
    return await countForKeys(keys);
  } catch {
    return EMPTY_SUMMARY;
  }
}
