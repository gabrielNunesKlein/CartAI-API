import { Module } from "@nestjs/common";
import { RevenueService } from "./revenue.service";
import { RevenueController } from "./revenue.controller";
import { LlmService } from "../shared/llm.service"
import { PostgresService } from "../shared/postgres.service";
import { ChatService } from "src/chat/chat.service";

@Module({
    controllers: [RevenueController],
    providers: [RevenueService, ChatService, PostgresService, LlmService],
    imports: []
})
export class RevenueModule {}