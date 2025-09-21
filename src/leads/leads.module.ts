import { Module } from '@nestjs/common';
import { LeadsService } from './leads.service';
import { LeadsController } from './leads.controller';
import { DatabaseService } from '../database/database.service';

@Module({
  controllers: [LeadsController],
  providers: [LeadsService, DatabaseService],
})
export class LeadsModule {}
