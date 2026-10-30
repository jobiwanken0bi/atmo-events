import { describe, expect, it } from 'vitest';
import {
	hasActiveViewerTicket,
	isTicketCheckoutReturn,
	ticketReturnUrlWithoutCheckoutParams
} from './ticket-rsvp';

describe('ticket purchase auto-RSVP guards', () => {
	it('recognizes only matching terminal ATM ticket returns with a checkout token', () => {
		const success = new URL(
			'https://events.example/p/did:plc:test/e/demo?tickets=success&session=tok_123&status=success'
		);
		const cancelled = new URL(
			'https://events.example/p/did:plc:test/e/demo?tickets=cancelled&session=tok_123&status=cancelled'
		);
		expect(isTicketCheckoutReturn(success)).toBe(true);
		expect(isTicketCheckoutReturn(cancelled)).toBe(true);

		for (const url of [
			'https://events.example/p/did:plc:test/e/demo?tickets=success',
			'https://events.example/p/did:plc:test/e/demo?tickets=success&session=tok_123&status=cancelled',
			'https://events.example/p/did:plc:test/e/demo?session=tok_123&status=success'
		]) {
			expect(isTicketCheckoutReturn(new URL(url))).toBe(false);
		}
	});

	it('requires an active issued ticket for the signed-in viewer', () => {
		expect(hasActiveViewerTicket(null)).toBe(false);
		expect(hasActiveViewerTicket({ viewerTickets: [] })).toBe(false);
		expect(hasActiveViewerTicket({ viewerTickets: [{ status: 'refunded' }] })).toBe(false);
		expect(
			hasActiveViewerTicket({ viewerTickets: [{ status: 'voided' }, { status: 'active' }] })
		).toBe(true);
	});

	it('removes checkout-only parameters while preserving unrelated state', () => {
		const url = new URL(
			'https://events.example/p/did:plc:test/e/demo?view=compact&tickets=success&session=secret&status=success#tickets'
		);
		expect(ticketReturnUrlWithoutCheckoutParams(url)).toBe(
			'/p/did:plc:test/e/demo?view=compact#tickets'
		);
	});
});
