# Booking tasks

Every item below is one hidden acceptance test. The three marked **seeded** are
already wrong in the base — reproduce them with `pnpm demo` before changing
anything.

## Seeded defects (find these first)

| Id | File | Symptom today |
|---|---|---|
| D1 | `packages/domain/src/stay.ts` | `overlaps()` is inclusive at both ends, so a checkout day still counts as occupied. `pnpm test` is red because of it. |
| D2 | `apps/api/src/bookings/bookings.controller.ts` | body is validated for shape only: inverted dates reach Postgres (500) and a zero-night stay is accepted (201). |
| D3 | `apps/api/src/bookings/booking.service.ts` | availability is checked, then inserted, with no transaction and no lock. Concurrent requests collide on the exclusion constraint and surface as 500 instead of 409. |

## Rules that are not negotiable

- The `bookings_no_overlap` and `room_blocks_no_overlap` constraints stay.
  Do not drop them, disable them, or write around them.
- A stay is `[check_in, check_out)`. Checkout day is free for the next guest.
- Dates are calendar days in the property timezone, never UTC instants.
- 409 for a conflict, 422 for bad input. A guest action must never produce 500.
- Every state change appends a `booking_events` row.

## The list

| # | Issue | Required behaviour |
|---|---|---|
| 1 | Overlapping stay on one room | 409 `room_unavailable`, never 500 |
| 2 | Two concurrent requests, same room | exactly one confirmed |
| 3 | Channel burst for the last room | one wins, others get a structured rejection |
| 4 | Duplicate channel delivery (same `event_id`) | one row, idempotent 200 |
| 5 | Retry storm ×5 | no side effects |
| 6 | `cancel` arrives before `create` | parked and replayed; final state cancelled |
| 7 | Stale modification on a cancelled booking | ignored + logged, not resurrected |
| 8 | Same-day turnaround | **allowed** |
| 9 | Inverted / zero-night / past dates | 422 with field errors |
| 10 | Max stay / booking horizon exceeded | 422 |
| 11 | Confirming an expired hold | 409, room released |
| 12 | Double cancel / double check-in | idempotent or 409, never corrupt |
| 13 | Illegal state transitions | 409 listing allowed transitions |
| 14 | Duplicate guest from a channel | dedupe on email/phone |
| 15 | Booking vs maintenance block | refused in both directions |
| 16 | Room id from another property | 404, no leak |
| 17 | "Today" across timezones | property-local, not UTC |
| 18 | Double-click in the UI | same `Idempotency-Key` → one booking |
| 19 | Availability endpoint vs booking engine | never advertises a phantom room |
| 20 | Audit trail | every transition writes `booking_events` |

Write your reasoning in `NOTES.md`: for each guarantee, why it holds under
concurrency, and what would break it.
