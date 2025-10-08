import {
  IsBoolean,
  IsJSON,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';
import { IsValidGrants } from './IsValidGrants';

export class CreatePolicyDto {
  @IsValidGrants({ message: 'Invalid AccessControl grants structure' })
  grants: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = false;

  @IsOptional()
  @IsString()
  updatedBy?: string;
}


export class UpdatePolicyDto extends PartialType(CreatePolicyDto) { }
