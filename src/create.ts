export type CreateDenial = 'clientRequired' | 'titleRequired';

export type CreateCheck =
  | { ok: true }
  | { ok: false; reason: CreateDenial };

export type CreateInput = {
  client: string;
  title: string;
};

/**
 * Client-side admission check for a new ticket.
 * Client and title must be nonempty after trim.
 */
export function canCreate({ client, title }: CreateInput): CreateCheck {
  if (client.trim() === '') {
    return { ok: false, reason: 'clientRequired' };
  }

  if (title.trim() === '') {
    return { ok: false, reason: 'titleRequired' };
  }

  return { ok: true };
}
