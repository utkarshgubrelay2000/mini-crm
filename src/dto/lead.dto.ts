import { IsString, IsOptional, IsEnum, MaxLength, MinLength } from 'class-validator';
import { LeadStatus } from '../entities/lead.entity';

export class CreateLeadDto {
  @IsString({ message: 'Name must be a string' })
  @MinLength(1, { message: 'Name is required' })
  @MaxLength(200, { message: 'Name must not exceed 200 characters' })
  name: string;

  @IsOptional()
  @IsString({ message: 'Company must be a string' })
  @MaxLength(200, { message: 'Company must not exceed 200 characters' })
  company?: string;

  @IsOptional()
  @IsEnum(LeadStatus, { message: 'Invalid lead status' })
  status?: LeadStatus;
}

export class UpdateLeadDto {
  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  @MinLength(1, { message: 'Name cannot be empty' })
  @MaxLength(200, { message: 'Name must not exceed 200 characters' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'Company must be a string' })
  @MaxLength(200, { message: 'Company must not exceed 200 characters' })
  company?: string;

  @IsOptional()
  @IsEnum(LeadStatus, { message: 'Invalid lead status' })
  status?: LeadStatus;
}