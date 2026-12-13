# NOTES.md

## 1. Why is SELECT ... FOR UPDATE not enough when choosing a free room?

`SELECT ... FOR UPDATE` locks existing rows, but it cannot lock a booking that does not exist yet. Two concurrent requests may both find the same room available. A database exclusion constraint is needed to prevent overlapping bookings.

## 2. What if the process crashes between inserting bookings and booking_events?

Both inserts should happen inside a single database transaction. If the process crashes, the transaction rolls back, preventing a booking from being created without its corresponding event.

## 3. How does stale hold release without cron?

The system can check the hold expiry timestamp whenever availability is checked or a booking is confirmed. Expired holds are treated as inactive and no longer block the room.

## 4. Why use an exclusion constraint if the service already checks availability?

Service-level checks alone cannot prevent race conditions. Two requests may check availability simultaneously and both pass. The database exclusion constraint provides the final protection against overlapping bookings.