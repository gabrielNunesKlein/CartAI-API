import { Body, Controller, Headers, Post } from "@nestjs/common";
import { CatalogService } from "./catalog/catalog.service";

@Controller('webhook')
export class WebhooksController {

    constructor(private readonly catalogService: CatalogService) {}

    @Post("openai")
    handleOpenAIWebhook(@Body() body: any, @Headers() headers: Record<string, string>){
        return this.catalogService.handleEmbeddingWebhook(body, headers)
    }
}