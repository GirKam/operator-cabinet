import { describe, expect, test } from 'vitest';
import { canClose } from './close';

describe('canClose', () => {
  test('обычный клиент без комментария — можно закрыть', () => {
    expect(
      canClose({ status: 'open', client: 'Запад', comment: '' }),
    ).toEqual({ ok: true });
  });

  test('Север с одними пробелами — нельзя', () => {
    expect(
      canClose({ status: 'open', client: 'Север', comment: '   ' }),
    ).toEqual({ ok: false, reason: 'commentRequired' });
  });

  test('Север с текстом — можно', () => {
    expect(
      canClose({
        status: 'open',
        client: 'Север',
        comment: '  сканер перезапущен  ',
      }),
    ).toEqual({ ok: true });
  });

  test('уже закрытая заявка — нельзя', () => {
    expect(
      canClose({
        status: 'closed',
        client: 'Север',
        comment: 'закрыто ранее',
      }),
    ).toEqual({ ok: false, reason: 'alreadyClosed' });
  });
});
