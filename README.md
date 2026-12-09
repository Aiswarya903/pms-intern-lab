# PMS intern lab

A small hotel PMS: rooms, categories, bookings, availability, a mocked channel
manager. PostgreSQL does the hard part — an exclusion constraint on
`daterange(check_in, check_out, '[)')` makes a double booking impossible.

Your job is everything the database cannot see.

## Run it

```bash
pnpm bootstrap      # postgres + migrate + seed
pnpm api:dev        # http://localhost:4000
pnpm demo           # reproduce the three seeded defects
```

Requires Node 24, pnpm 12, Docker.

## What is where

| Path | What |
|---|---|
| `packages/domain` | stay/date math, booking state machine — **contains a seeded bug (D1)** |
| `packages/contracts` | zod schemas shared by API and web |
| `packages/db` | Drizzle schema, migrations, seed |
| `apps/api` | NestJS on Fastify. `bookings/` is the exercise |
| `apps/web` | React bookings UI — the second half of the task, not in the base yet |
| `scripts/demo.sh` | proves D1, D2, D3 are live |

## The three seeded defects

| Id | Where | Symptom |
|---|---|---|
| D1 | `packages/domain/src/stay.ts` | checkout day counts as occupied → same-day turnaround impossible |
| D2 | `apps/api/src/bookings/bookings.controller.ts` | inverted and zero-night stays accepted |
| D3 | `apps/api/src/bookings/booking.service.ts` | check-then-insert race → 500 instead of 409 |

`pnpm test` is **red on purpose**: two unit tests in `packages/domain` fail
until D1 is fixed. `TASKS.md` has the full list.

## House rules

- The exclusion constraint stays. Do not drop it, disable it, or bypass it.
- Property dates are calendar days in `Asia/Kolkata`, never UTC timestamps.
- 409 for conflicts, 422 for bad input, never 500 for something a guest did.
