import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { LeadsService } from './leads.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RbacGuard } from '../auth/rbac.guard';
import { Permissions, Permission } from '../auth/rbac.decorator';
import { CreateLeadDto, UpdateLeadDto } from '../dto/lead.dto';

@Controller('leads')
@UseGuards(JwtAuthGuard, RbacGuard)
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Post()
  @Permissions(Permission.LEADS_WRITE)
  create(@Body() createLeadDto: CreateLeadDto, @Request() req: any) {
    return this.leadsService.create(createLeadDto, req.user.id as number);
  }

  @Get()
  @Permissions(Permission.LEADS_READ)
  findAll() {
    return this.leadsService.findAll();
  }

  @Get(':id')
  @Permissions(Permission.LEADS_READ)
  findOne(@Param('id') id: string) {
    return this.leadsService.findOne(+id);
  }

  @Patch(':id')
  @Permissions(Permission.LEADS_WRITE)
  update(@Param('id') id: string, @Body() updateLeadDto: UpdateLeadDto) {
    return this.leadsService.update(+id, updateLeadDto);
  }

  @Delete(':id')
  @Permissions(Permission.LEADS_WRITE)
  remove(@Param('id') id: string) {
    this.leadsService.remove(+id);
    return { message: 'Lead deleted successfully' };
  }
}
