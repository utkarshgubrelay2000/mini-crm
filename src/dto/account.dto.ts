import { IsString, IsOptional, MaxLength, MinLength } from 'class-validator';

export class CreateAccountDto {
  @IsString({ message: 'Name must be a string' })
  @MinLength(1, { message: 'Name is required' })
  @MaxLength(200, { message: 'Name must not exceed 200 characters' })
  name: string;

  @IsOptional()
  @IsString({ message: 'Industry must be a string' })
  @MaxLength(100, { message: 'Industry must not exceed 100 characters' })
  industry?: string;
}

export class UpdateAccountDto {
  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  @MinLength(1, { message: 'Name cannot be empty' })
  @MaxLength(200, { message: 'Name must not exceed 200 characters' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'Industry must be a string' })
  @MaxLength(100, { message: 'Industry must not exceed 100 characters' })
  industry?: string;
}