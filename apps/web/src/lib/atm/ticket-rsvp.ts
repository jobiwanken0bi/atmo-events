type TicketingWithViewerTickets =
	| {
			viewerTickets?: Array<{ status?: string }>;
	  }
	| null
	| undefined;

/** ATM adds the checkout token and matching terminal status on app return. */
export function isTicketCheckoutReturn(url: URL): boolean {
	const marker = url.searchParams.get('tickets');
	const status = url.searchParams.get('status');
	const hasToken = (url.searchParams.get('session')?.trim().length ?? 0) > 0;
	return (
		hasToken &&
		((marker === 'success' && status === 'success') ||
			(marker === 'cancelled' && status === 'cancelled'))
	);
}

/** Only an active ATM-issued ticket is strong enough to trigger an automatic RSVP. */
export function hasActiveViewerTicket(ticketing: TicketingWithViewerTickets): boolean {
	return ticketing?.viewerTickets?.some((ticket) => ticket.status === 'active') ?? false;
}

/** Remove the bearer checkout token and one-shot return markers from browser history. */
export function ticketReturnUrlWithoutCheckoutParams(url: URL): string {
	const clean = new URL(url);
	clean.searchParams.delete('tickets');
	clean.searchParams.delete('session');
	clean.searchParams.delete('status');
	clean.searchParams.delete('rsvp');
	return `${clean.pathname}${clean.search}${clean.hash}`;
}
