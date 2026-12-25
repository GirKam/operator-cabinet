import { beforeEach, describe, expect, test } from 'vitest';
import {
  listTickets,
  postCloseTicket,
  postCreateTicket,
  resetTickets,
} from './api';
import { splitQueue } from './queue';

describe('учебный REST', () => {
  beforeEach(() => {
    resetTickets();
  });

  test('создание добавляет открытую заявку в очередь', async () => {
    const created = await postCreateTicket('Восток', 'Сломался терминал');

    expect(created.status).toBe('open');
    expect(created.client).toBe('Восток');
    expect(created.title).toBe('Сломался терминал');
    expect(created.id).toBe('t-105');

    const { open, closed } = splitQueue(listTickets());
    expect(open.map((ticket) => ticket.id)).toContain(created.id);
    expect(closed.map((ticket) => ticket.id)).not.toContain(created.id);
  });

  test('успешное закрытие убирает заявку из очереди и кладёт в закрытые', async () => {
    const result = await postCloseTicket('t-101', 'этикетка снова печатается', 1);
    expect(result.type).toBe('ok');
    if (result.type !== 'ok') {
      return;
    }

    expect(result.ticket.status).toBe('closed');
    expect(result.ticket.closeComment).toBe('этикетка снова печатается');

    const { open, closed } = splitQueue(listTickets());
    expect(open.map((ticket) => ticket.id)).not.toContain('t-101');
    expect(closed.map((ticket) => ticket.id)).toContain('t-101');
  });

  test('заявка t-104 закрывается и уходит из очереди в закрытые', async () => {
    const result = await postCloseTicket('t-104', 'накладная напечатана повторно', 1);
    expect(result.type).toBe('ok');
    if (result.type !== 'ok') {
      return;
    }

    expect(result.ticket.status).toBe('closed');
    expect(result.ticket.closeComment).toBe('накладная напечатана повторно');

    const { open, closed } = splitQueue(listTickets());
    expect(open.map((ticket) => ticket.id)).not.toContain('t-104');
    expect(closed.map((ticket) => ticket.id)).toContain('t-104');
  });
});
