import { describe, expect, it } from 'vitest';
import { hasEventEnded } from './ticket-sales-window';

describe('hasEventEnded', () => {
	const now = Date.parse('2026-08-24T16:00:00.000Z');

	it('closes sales at the exact event end instant', () => {
		expect(hasEventEnded('2026-08-24T16:00:00.000Z', now)).toBe(true);
		expect(hasEventEnded('2026-08-24T15:59:59.999Z', now)).toBe(true);
	});

	it('keeps sales open before the event ends', () => {
		expect(hasEventEnded('2026-08-24T16:00:00.001Z', now)).toBe(false);
	});

	it('leaves missing or malformed legacy ends to ATM tier sale windows', () => {
		expect(hasEventEnded(undefined, now)).toBe(false);
		expect(hasEventEnded(null, now)).toBe(false);
		expect(hasEventEnded('not-a-date', now)).toBe(false);
	});
});
