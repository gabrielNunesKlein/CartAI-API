import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { CatalogModule } from './catalog/catalog.module';
import { ConfigModule } from '@nestjs/config';
import { CartModule } from './cart/cart.module';
import { ChatModule } from './chat/chat.module';
import { WebhooksController } from './webhooks.controller';
import { RawBodyMiddleware } from './middlewares/raw-body.middleware';
import { JsonBodyMiddleware } from './middlewares/json-body.middleware';
import { RevenueModule } from './revenue/revenue.module';
@Module({
  imports: [CatalogModule, CartModule, ChatModule, RevenueModule, ConfigModule.forRoot({ isGlobal: true })],
  controllers: [WebhooksController],
  providers: [],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(RawBodyMiddleware)
      .forRoutes({
        path: '/webhook/openai',
        method: RequestMethod.POST,
      })
      .apply(JsonBodyMiddleware)
      .forRoutes('*')
  }
}
