import {
    IsBoolean,
    IsNotEmpty,
    IsOptional,
    IsString,
    ValidateNested,
    IsArray,
    IsIn,
    ArrayNotEmpty,
    IsObject,
    IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, OmitType } from '@nestjs/swagger';

export class PolicyResourceDto {
    @IsString()
    path: string;

    @IsArray()
    @ArrayNotEmpty()
    @IsString({ each: true })
    methods: string[];
}

export enum Effect {
    ALLOW = "Allow",
    DENY = "Deny",
}

export class PolicyStatementDto {
    @IsEnum(Effect)
    effect: Effect;

    @IsArray()
    @ArrayNotEmpty()
    @ValidateNested({ each: true })
    @Type(() => PolicyResourceDto)
    resources: PolicyResourceDto[];
}

/**
 * The entire policy document.
 * Example:
 * {
 *   "Version": "2025-10-08",
 *   "Statement": [...]
 * }
 */
export class PolicyDocumentDto {
    @IsOptional()
    @IsString()
    version?: string;

    @IsArray()
    @ArrayNotEmpty()
    @ValidateNested({ each: true })
    @Type(() => PolicyStatementDto)
    statements: PolicyStatementDto[];
}

// policy.schema.ts
export const PolicyJsonSchema = {
    type: 'object',
    properties: {
        version: { type: 'string', nullable: true },
        statements: {
            type: 'array',
            minItems: 1,
            items: {
                type: 'object',
                required: ['effect', 'resources'],
                properties: {
                    effect: { type: 'string', enum: ['Allow', 'Deny'] },
                    resources: {
                        type: 'array',
                        minItems: 1,
                        items: {
                            type: 'object',
                            required: ['path', 'methods'],
                            properties: {
                                path: { type: 'string', minLength: 1 },
                                methods: {
                                    type: 'array',
                                    minItems: 1,
                                    items: {
                                        type: 'string',
                                        pattern: '^[A-Z]+$', // e.g. GET, POST, DELETE
                                    },
                                },
                            },
                            additionalProperties: false,
                        },
                    },
                },
                additionalProperties: false,
            },
        },
    },
    required: ['statements'],
    additionalProperties: false,
} as const;



/**
 * DTO for creating a new RolePolicy.
 */
export class CreateRolePolicyDto {
    @ApiProperty({
        example: 'sales'
    })
    @IsString()
    @IsNotEmpty()
    roleName: string;

    @ApiProperty({
        example: `
        {
  version: '1',
  statements: [
    {
      effect: 'Allow',
      resources: [
        { path: '/users', methods: ['GET', 'POST'] },
        { path: '/users/:id', methods: ['GET', 'PATCH'] },
      ],
    },
    {
      effect: 'Deny',
      resources: [{ path: '/admin/*', methods: ['DELETE'] }],
    },
  ],
}
    `
    })
    @IsObject()
    @ValidateNested()
    @Type(() => PolicyDocumentDto)
    policy: PolicyDocumentDto;

    @ApiProperty({
        example: true
    })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @IsString()
    updatedById?: number;
}

/**
 * DTO for updating an existing RolePolicy.
 */
export class UpdateRolePolicyDto {
    @IsOptional()
    @IsString()
    roleName?: string;

    @IsOptional()
    @IsObject()
    @ValidateNested()
    @Type(() => PolicyDocumentDto)
    policy?: PolicyDocumentDto;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @IsString()
    updatedById?: number;
}

export class CreateRolePolicyWithoutUserDto extends OmitType(CreateRolePolicyDto, ['updatedById']) { }
export class UpdateRolePolicyWithoutUserDto extends OmitType(UpdateRolePolicyDto, ['updatedById']) { }