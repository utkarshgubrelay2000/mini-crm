import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { LeadsModule } from './leads/leads.module';
import { AccountsModule } from './accounts/accounts.module';
import { ActivitiesModule } from './activities/activities.module';
import { WebSocketsModule } from './websockets/websockets.module';
import { CsrfMiddleware } from './security/csrf.middleware';
import { CsrfController } from './security/csrf.controller';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60000, // 1 minute
        limit: 60, // 60 requests per minute
      },
      {
        name: 'auth',
        ttl: 900000, // 15 minutes
        limit: 5, // 5 auth attempts per 15 minutes
      },
    ]),
    AuthModule, 
    LeadsModule, 
    AccountsModule, 
    ActivitiesModule, 
    WebSocketsModule
  ],
  controllers: [AppController, CsrfController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(CsrfMiddleware)
      .exclude(
        'auth/login',
        'auth/signup',
        'auth/refresh',
        'csrf/token',
        { path: 'ws/*', method: RequestMethod.ALL },
      )
      .forRoutes('*');
  }
}
