/**
 * Event records store absolute ISO instants. Treat the exact end instant as
 * closed; malformed or legacy records without an end keep relying on ATM's
 * tier-level sale window rather than inventing a cutoff.
 */
export function hasEventEnded(endsAt: string | null | undefined, nowMs = Date.now()): boolean {
	if (!endsAt) return false;
	const endsAtMs = Date.parse(endsAt);
	return Number.isFinite(endsAtMs) && endsAtMs <= nowMs;
}
