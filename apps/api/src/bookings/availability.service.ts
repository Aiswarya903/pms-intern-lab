import { Inject, Injectable } from "@nestjs/common"
import { and, eq, inArray } from "drizzle-orm"
import { addDays, eachNight, overlaps } from "@pms/domain"
import type { Database } from "@pms/db"
import { bookings, roomBlocks, rooms } from "@pms/db"
import { occupyingStatuses } from "@pms/domain"
import { DRIZZLE } from "../db.module"

export interface DayAvailability {
  date: string
  total: number
  available: number
}

@Injectable()
export class AvailabilityService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  async forRange(roomTypeId: number, from: string, to: string): Promise<DayAvailability[]> {
    const candidates = await this.db
      .select({ id: rooms.id })
      .from(rooms)
      .where(and(eq(rooms.roomTypeId, roomTypeId), eq(rooms.status, "in_service")))

    const ids = candidates.map((c) => c.id)
    if (ids.length === 0) return []

    const [stays, blocks] = await Promise.all([
      this.db
        .select({ roomId: bookings.roomId, checkIn: bookings.checkIn, checkOut: bookings.checkOut })
        .from(bookings)
        .where(and(inArray(bookings.roomId, ids), inArray(bookings.status, occupyingStatuses))),
      this.db
        .select({ roomId: roomBlocks.roomId, startsOn: roomBlocks.startsOn, endsOn: roomBlocks.endsOn })
        .from(roomBlocks)
        .where(inArray(roomBlocks.roomId, ids)),
    ])

    return eachNight(from, to).map((night) => {
      const day = { from: night, to: addDays(night, 1) }
      const occupied = stays.filter(
        (s) => s.roomId !== null && overlaps(day, { from: s.checkIn, to: s.checkOut }),
      ).length
      const blocked = blocks.filter((b) => overlaps(day, { from: b.startsOn, to: b.endsOn })).length
      return {
        date: night,
        total: ids.length,
        available: Math.max(0, ids.length - occupied - blocked),
      }
    })
  }
}
