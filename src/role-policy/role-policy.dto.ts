import {
    IsBoolean,
    IsNotEmpty,
    IsOptional,
    IsString,
    ValidateNested,
    IsArray,
    ArrayNotEmpty,
    IsObject,
    IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, OmitType } from '@nestjs/swagger';

/**
 * A single resource entry in a policy statement.
 */
export class PolicyResourceDto {
    @ApiProperty({ example: '/users' })
    @IsString()
    path: string;

    @ApiProperty({ example: ['GET', 'POST'] })
    @IsArray()
    @ArrayNotEmpty()
    @IsString({ each: true })
    methods: string[];
}

/**
 * Effect type for a statement: Allow or Deny.
 */
export enum Effect {
    ALLOW = 'Allow',
    DENY = 'Deny',
}

/**
 * A single statement in the policy document.
 */
export class PolicyStatementDto {
    @ApiProperty({ enum: Effect })
    @IsEnum(Effect)
    effect: Effect;

    @ApiProperty({
        type: [PolicyResourceDto],
        example: [
            { path: '/users', methods: ['GET', 'POST'] },
            { path: '/users/:id', methods: ['GET', 'PATCH'] },
        ],
    })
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
 *   "version": "1",
 *   "statements": [
 *     {
 *       "effect": "Allow",
 *       "resources": [{ "path": "/users", "methods": ["GET", "POST"] }]
 *     }
 *   ]
 * }
 */
export class PolicyDocumentDto {
    @ApiProperty({ example: '1', required: false })
    @IsOptional()
    @IsString()
    version?: string;

    @ApiProperty({
        type: [PolicyStatementDto],
        example: [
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
    })
    @IsArray()
    @ArrayNotEmpty()
    @ValidateNested({ each: true })
    @Type(() => PolicyStatementDto)
    statements: PolicyStatementDto[];
}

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
    @ApiProperty({ example: 'sales' })
    @IsString()
    @IsNotEmpty()
    roleName: string;

    @ApiProperty({
        example: {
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
        },
    })
    @IsObject()
    @ValidateNested()
    @Type(() => PolicyDocumentDto)
    policy: PolicyDocumentDto;

    @ApiProperty({ example: true, required: false })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @ApiProperty({ example: 1, required: false })
    @IsOptional()
    @IsString()
    updatedById?: number;
}

/**
 * DTO for updating an existing RolePolicy.
 */
export class UpdateRolePolicyDto {
    @ApiProperty({ example: 'manager', required: false })
    @IsOptional()
    @IsString()
    roleName?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsObject()
    @ValidateNested()
    @Type(() => PolicyDocumentDto)
    policy?: PolicyDocumentDto;

    @ApiProperty({ example: false, required: false })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @ApiProperty({ example: 2, required: false })
    @IsOptional()
    @IsString()
    updatedById?: number;
}

/**
 * Variants without `updatedById`
 * Useful for external or anonymous usage contexts
 */
export class CreateRolePolicyWithoutUserDto extends OmitType(CreateRolePolicyDto, [
    'updatedById',
]) { }

export class UpdateRolePolicyWithoutUserDto extends OmitType(UpdateRolePolicyDto, [
    'updatedById',
]) { }