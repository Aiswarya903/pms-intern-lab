import { Body, Controller, Headers, Param, Post } from "@nestjs/common"
import { DomainError } from "../common/domain-error"

@Controller("webhooks")
export class ChannelController {
  /**
   * Seeded surface gap (TASKS.md #4–#7): channel ingestion is not implemented.
   * The intern must verify the signature, deduplicate on event_id, apply the
   * event, and handle events that arrive before the booking they refer to.
   */
  @Post("channel/:code")
  async inbound(
    @Param("code") _code: string,
    @Body() _body: unknown,
    @Headers() _headers: Record<string, string>,
  ) {
    throw new DomainError("not_implemented", "Channel ingestion is not implemented yet", 501)
  }
}
