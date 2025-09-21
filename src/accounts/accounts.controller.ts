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
import { AccountsService } from './accounts.service';
import { ActivitiesService } from '../activities/activities.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RbacGuard } from '../auth/rbac.guard';
import { Permissions, Permission } from '../auth/rbac.decorator';
import { CreateAccountDto, UpdateAccountDto } from '../dto/account.dto';
import { CreateActivityDto, UpdateActivityDto } from '../dto/activity.dto';

@Controller('accounts')
@UseGuards(JwtAuthGuard, RbacGuard)
export class AccountsController {
  constructor(
    private readonly accountsService: AccountsService,
    private readonly activitiesService: ActivitiesService,
  ) {}

  @Post()
  @Permissions(Permission.ACCOUNTS_WRITE)
  create(@Body() createAccountDto: CreateAccountDto, @Request() req: any) {
    return this.accountsService.create(createAccountDto, req.user.id as number);
  }

  @Get()
  @Permissions(Permission.ACCOUNTS_READ)
  findAll() {
    return this.accountsService.findAll();
  }

  @Get(':id')
  @Permissions(Permission.ACCOUNTS_READ)
  findOne(@Param('id') id: string) {
    return this.accountsService.findOne(id);
  }

  @Patch(':id')
  @Permissions(Permission.ACCOUNTS_WRITE)
  update(@Param('id') id: string, @Body() updateAccountDto: UpdateAccountDto) {
    return this.accountsService.update(id, updateAccountDto);
  }

  @Delete(':id')
  @Permissions(Permission.ACCOUNTS_WRITE)
  remove(@Param('id') id: string) {
    this.accountsService.remove(id);
    return { message: 'Account deleted successfully' };
  }

  // Account Activities Routes
  @Get(':id/activities')
  @Permissions(Permission.ACTIVITIES_READ)
  getAccountActivities(@Param('id') id: string) {
    return this.activitiesService.findByAccountId(id);
  }

  @Post(':id/activities')
  @Permissions(Permission.ACTIVITIES_WRITE)
  createAccountActivity(
    @Param('id') id: string,
    @Body() createActivityDto: CreateActivityDto,
    @Request() req: any,
  ) {
    createActivityDto.accountId = id;
    return this.activitiesService.create(createActivityDto, req.user.id as string);
  }

  @Get(':id/activities/:activityId')
  @Permissions(Permission.ACTIVITIES_READ)
  getAccountActivity(
    @Param('id') id: string,
    @Param('activityId') activityId: string,
  ) {
    return this.activitiesService.findOneByAccount(id, activityId);
  }

  @Patch(':id/activities/:activityId')
  @Permissions(Permission.ACTIVITIES_WRITE)
  updateAccountActivity(
    @Param('id') id: string,
    @Param('activityId') activityId: string,
    @Body() updateActivityDto: UpdateActivityDto,
  ) {
    return this.activitiesService.updateByAccount(id, activityId, updateActivityDto);
  }

  @Delete(':id/activities/:activityId')
  @Permissions(Permission.ACTIVITIES_WRITE)
  removeAccountActivity(
    @Param('id') id: string,
    @Param('activityId') activityId: string,
  ) {
    this.activitiesService.removeByAccount(id, activityId);
    return { message: 'Activity deleted successfully' };
  }
}
