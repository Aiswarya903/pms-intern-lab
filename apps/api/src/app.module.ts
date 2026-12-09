import "./load-env"
import { Module } from "@nestjs/common"
import { BookingsModule } from "./bookings/bookings.module"
import { ChannelModule } from "./channel/channel.module"
import { DbModule } from "./db.module"
import { HealthModule } from "./health/health.module"

@Module({
  imports: [DbModule, HealthModule, BookingsModule, ChannelModule],
})
export class AppModule {}
