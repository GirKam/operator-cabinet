import { describe, expect, test } from 'vitest';
import type { Ticket } from './api';
import { splitQueue } from './queue';

const tickets: Ticket[] = [
  {
    id: 't-101',
    client: 'Запад',
    title: 'Не печатает этикетку',
    status: 'open',
    version: 1,
    closeComment: '',
  },
  {
    id: 't-103',
    client: 'Юг',
    title: 'Вопрос по накладной',
    status: 'closed',
    version: 2,
    closeComment: '',
  },
];

describe('splitQueue', () => {
  test('открытые остаются в очереди, закрытые уходят в отдельный список', () => {
    expect(splitQueue(tickets)).toEqual({
      open: [tickets[0]],
      closed: [tickets[1]],
    });
  });

  test('после закрытия заявка пропадает из очереди и появляется среди закрытых', () => {
    const afterClose: Ticket[] = [
      { ...tickets[0]!, status: 'closed', version: 2, closeComment: 'готово' },
      tickets[1]!,
    ];

    expect(splitQueue(afterClose)).toEqual({
      open: [],
      closed: [afterClose[0], afterClose[1]],
    });
  });
});
