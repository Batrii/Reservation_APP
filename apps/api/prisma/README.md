# Reservation database specification

SPEC-001 through SPEC-008 target PostgreSQL 17 and Prisma 7.8.0. The reservation migration is pending approval. The existing Better Auth migration stays intact.

## Catalog and ownership

City names and slugs and sport names are independently unique using database text equality. The migration includes Football, Tennis and Volleyball. The three city names and slugs await confirmation. Adding a city or sport only requires inserting a row.

Each field has one city and one sport. Its name can repeat. Description, address, image URL, indoor flag, operational status, positive capacity and positive slot duration are required. Set activation flags explicitly for cities and schedules.

Business IDs are PostgreSQL UUIDs generated on insert. Reservation.userId matches the text key on Better Auth's user table. New foreign keys restrict deletion of referenced parents and propagate key updates. Use INACTIVE to retire a field. Account deletion is blocked while reservations exist, including cancelled ones. Existing Better Auth cascades remain unchanged.

## Operating hours and availability

Each field has at most one schedule per ISO weekday (Monday 1 to Sunday 7). Missing or inactive rows provide no opening hours. Use minutes since midnight, with 0 ≤ opening < closing ≤ 1440. A closing value of 1440 means midnight on the next date. Overnight periods are outside this initial representation.

For a requested date, use the Africa/Casablanca weekday and convert local boundaries to instants using that IANA zone. Never assume a constant UTC offset. Reservation and closure times use timestamptz(3). Interpret intervals as half-open, including the start and excluding the end.

Future availability calculations should require an ACTIVE field and an active schedule. Generate candidates using the field duration within the opening period, exclude past starts and remove intervals overlapping closures or PENDING or CONFIRMED reservations. Overlap means existing.startAt < candidate.endAt and existing.endAt > candidate.startAt. CANCELLED, REJECTED and COMPLETED do not block. No slots or availability flags are persisted.

## Integrity and query paths

The schedule primary key combines field and weekday. Field indexes support city-first and sport-first filtering with status. Time indexes support field calendars, closure lookups and user history ordered by start time.

The migration adds SQL checks for positive capacity and duration, schedule bounds and strictly ordered intervals. Reservations default to CONFIRMED. The partial GiST constraint combines UUID equality via btree_gist with tstzrange overlap. It covers inserts and updates, including reactivation. Concurrent conflicting writes cannot both commit. Treat SQLSTATE 23P01 as a booking conflict.

This constraint only compares reservations. It does not enforce opening hours, closure conflicts, slot alignment or current time. Once the closure policy is decided, coordinate closure and booking writes in transactions using the same field row lock before checking availability. Preserve custom SQL when generating future migrations. Prisma db push alone omits these protections.

## Review before deployment

Confirm the target database, migration history and availability of btree_gist. The deploy command applies every pending migration. Have the database administrator provision the extension if necessary. After explicit approval run the following from the workspace root.

```sh
pnpm --filter api exec prisma migrate status
pnpm --filter api exec prisma migrate deploy
```

On an approved disposable database, verify that adjacent reservations and overlapping reservations on different fields succeed. Race two overlapping active inserts for one field and expect only one commit. Test cancellation followed by rebooking and rejected reactivation. Check invalid intervals, invalid minutes and protected parent deletes.

## Open decisions

- Which three cities and slugs should be added? Should inactive cities prevent booking?
- Can a reservation cover several slots? How should slots align and how should repeated or skipped local times be handled?
- Should a closure overlapping existing bookings be rejected or trigger a review? No automatic cancellation is defined.
