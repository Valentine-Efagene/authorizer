import {
  IsBoolean,
  IsOptional,
  IsString,
} from 'class-validator';
import { PartialType } from '@nestjs/swagger';
import { IsValidGrants } from './IsValidGrants';
import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import sampleGrants from './policy.sample.json';

export class CreatePolicyDto {
  @ApiProperty({
    example: sampleGrants
  })
  @IsValidGrants({ message: 'Invalid AccessControl grants structure' })
  grants: Record<string, any>;

  @ApiPropertyOptional({
    example: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = false;

  @ApiPropertyOptional({
    example: 1
  })
  @IsOptional()
  @IsString()
  userId?: number;
}


export class UpdatePolicyDto extends PartialType(CreatePolicyDto) { }

export class CreatePolicyWithoutUserDto extends OmitType(CreatePolicyDto, ['userId']) { }
export class UpdatePolicyWithoutUserDto extends OmitType(UpdatePolicyDto, ['userId']) { }