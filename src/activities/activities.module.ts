import { Module } from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { ActivitiesController } from './activities.controller';
import { DatabaseService } from '../database/database.service';
import { WebSocketsModule } from '../websockets/websockets.module';

@Module({
  imports: [WebSocketsModule],
  controllers: [ActivitiesController],
  providers: [ActivitiesService, DatabaseService],
  exports: [ActivitiesService],
})
export class ActivitiesModule {}
