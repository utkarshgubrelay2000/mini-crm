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
import { ActivitiesService } from './activities.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RbacGuard } from '../auth/rbac.guard';
import { Permissions, Permission } from '../auth/rbac.decorator';
import { CreateActivityDto, UpdateActivityDto } from '../dto/activity.dto';

@Controller('activities')
@UseGuards(JwtAuthGuard, RbacGuard)
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Post()
  @Permissions(Permission.ACTIVITIES_WRITE)
  create(@Body() createActivityDto: CreateActivityDto, @Request() req: any) {
    return this.activitiesService.create(createActivityDto, req.user.id as string);
  }

  @Get()
  @Permissions(Permission.ACTIVITIES_READ)
  findAll() {
    return this.activitiesService.findAll();
  }

  @Get(':id')
  @Permissions(Permission.ACTIVITIES_READ)
  findOne(@Param('id') id: string) {
    return this.activitiesService.findOne(id);
  }

  @Patch(':id')
  @Permissions(Permission.ACTIVITIES_WRITE)
  update(
    @Param('id') id: string,
    @Body() updateActivityDto: UpdateActivityDto,
  ) {
    return this.activitiesService.update(id, updateActivityDto);
  }

  @Delete(':id')
  @Permissions(Permission.ACTIVITIES_WRITE)
  remove(@Param('id') id: string) {
    this.activitiesService.remove(id);
    return { message: 'Activity deleted successfully' };
  }
}
