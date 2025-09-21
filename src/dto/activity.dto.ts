import { IsString, IsOptional, IsEnum, IsDateString, MaxLength } from 'class-validator';
import { ActivityType } from '../entities/activity.entity';

export class CreateActivityDto {
  @IsString({ message: 'Account ID must be a string' })
  accountId: string;

  @IsOptional()
  @IsEnum(ActivityType, { message: 'Type must be call, email, or demo' })
  type?: ActivityType;

  @IsOptional()
  @IsString({ message: 'Notes must be a string' })
  @MaxLength(2000, { message: 'Notes must not exceed 2000 characters' })
  notes?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Next follow-up must be a valid date' })
  nextFollowUp?: string;
}

export class UpdateActivityDto {
  @IsOptional()
  @IsEnum(ActivityType, { message: 'Type must be call, email, or demo' })
  type?: ActivityType;

  @IsOptional()
  @IsString({ message: 'Notes must be a string' })
  @MaxLength(2000, { message: 'Notes must not exceed 2000 characters' })
  notes?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Next follow-up must be a valid date' })
  nextFollowUp?: string;
}