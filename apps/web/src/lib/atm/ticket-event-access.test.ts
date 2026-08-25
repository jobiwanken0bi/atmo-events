import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import TicketsSection from '../../../../../packages/ui/src/event-view/TicketsSection.svelte';
import {
	getEventTicketAccessPresentation,
	hasViewableViewerTicket,
	isTicketTierBuyable,
	type EventTicketingView
} from '../../../../../packages/ui/src/event-view/tickets.js';

function ticketing(overrides: Partial<EventTicketingView> = {}): EventTicketingView {
	return {
		environment: 'live',
		tiers: [],
		viewerTickets: [],
		...overrides
	};
}

describe('event-page ticket access', () => {
	it('keeps a usable active ticket reachable after the event ends', () => {
		const state = ticketing({
			viewerTickets: [
				{
					id: 'ticket-1',
					ticketNumber: '0001',
					status: 'active',
					scanUrl: 'https://checkout.example/tickets/scan/secret'
				}
			]
		});

		expect(hasViewableViewerTicket(state)).toBe(true);
		expect(getEventTicketAccessPresentation(state, true, false)).toBe('standalone');
	});

	it('does not add past-event ticket UI for unusable or inactive tickets', () => {
		expect(
			getEventTicketAccessPresentation(
				ticketing({
					viewerTickets: [
						{ id: 'no-pass', ticketNumber: '0002', status: 'active' },
						{
							id: 'refunded',
							ticketNumber: '0003',
							status: 'refunded',
							scanUrl: 'https://checkout.example/tickets/scan/refunded'
						}
					]
				}),
				true,
				false
			)
		).toBe('hidden');
	});

	it('preserves the upcoming ticket-purchase entry point', () => {
		expect(
			getEventTicketAccessPresentation(
				ticketing({
					tiers: [
						{
							tierId: 'general',
							title: 'General admission',
							status: 'available',
							availableQuantity: 20,
							maxPerOrder: 4
						}
					]
				}),
				false,
				false
			)
		).toBe('modal');
	});

	it('keeps a pending result modal-only until an issued ticket is viewable', () => {
		expect(
			getEventTicketAccessPresentation(ticketing({ purchaseStatus: 'processing' }), true, false)
		).toBe('modal');
	});

	it('keeps an upcoming external-RSVP event ticket action standalone', () => {
		const upcoming = ticketing({
			tiers: [
				{
					tierId: 'general',
					title: 'General admission',
					status: 'available',
					availableQuantity: 20,
					maxPerOrder: 4
				}
			]
		});
		expect(getEventTicketAccessPresentation(upcoming, false, true)).toBe('standalone');
	});

	it('makes stale available inventory non-buyable after the event ends', () => {
		const tier = { status: 'available', availableQuantity: 20 };
		expect(isTicketTierBuyable(tier, false)).toBe(true);
		expect(isTicketTierBuyable(tier, true)).toBe(false);
	});

	it('renders past-event ticket access without purchase controls', () => {
		const { body } = render(TicketsSection, {
			props: {
				ticketing: ticketing({
					tiers: [
						{
							tierId: 'general',
							title: 'General admission',
							status: 'available',
							availableQuantity: 20,
							maxPerOrder: 4
						}
					],
					viewerTickets: [
						{
							id: 'ticket-1',
							ticketNumber: '0001',
							status: 'active',
							scanUrl: 'https://checkout.example/tickets/scan/secret'
						}
					]
				}),
				loggedIn: true,
				hostName: 'Event host',
				standalone: true,
				salesClosed: true,
				open: true
			}
		});

		expect(body).toContain('View ticket');
		expect(body).toContain('href="https://checkout.example/tickets/scan/secret"');
		expect(body).toContain('Ticket sales have ended');
		expect(body).not.toContain('Buy tickets');
	});
});
