export type TicketStatus = 'open' | 'closed';

export type CloseDenial = 'alreadyClosed' | 'commentRequired';

export type CloseCheck =
  | { ok: true }
  | { ok: false; reason: CloseDenial };

/**
 * Client-side admission check. Server still decides; version conflicts
 * are handled by the close scenario, not here.
 *
 * Client policy lives in this function only:
 * «Север» requires trim(comment) nonempty; other clients do not.
 */
export type CloseInput = {
  status: TicketStatus;
  client: string;
  comment: string;
};

const CLIENT_SEVER = 'Север';

export function canClose({ status, client, comment }: CloseInput): CloseCheck {
  if (status === 'closed') {
    return { ok: false, reason: 'alreadyClosed' };
  }

  if (client === CLIENT_SEVER && comment.trim() === '') {
    return { ok: false, reason: 'commentRequired' };
  }

  return { ok: true };
}
