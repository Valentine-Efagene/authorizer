import {
    Body,
    Controller,
    Post,
    Patch,
    Param,
    ParseIntPipe,
    Delete,
    Get,
} from '@nestjs/common';
import { PolicyService } from './policy.service';
import type { IAuthData } from '@qshelter/nest-auth/dist/auth.dto';
import { Role, Roles, SerializeUser, SwaggerAuth } from '@qshelter/nest-auth';
import { CreatePolicyWithoutUserDto, UpdatePolicyWithoutUserDto } from './policy.dto';

@SwaggerAuth()
@Controller('policies')
export class PolicyController {
    constructor(private readonly policyService: PolicyService) { }

    @Get(':id')
    @Roles([Role.ADMIN])
    fetch(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.policyService.findOne(id);
    }

    @Get()
    @Roles([Role.ADMIN])
    fetchAll() {
        return this.policyService.findAll();
    }

    @Post()
    @Roles([Role.ADMIN])
    create(
        @Body() dto: CreatePolicyWithoutUserDto,
        @SerializeUser() auth: IAuthData,
    ) {
        return this.policyService.create({
            ...dto,
            userId: auth.user_id
        });
    }

    @Patch(':id')
    @Roles([Role.ADMIN])
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdatePolicyWithoutUserDto,
        @SerializeUser() auth: IAuthData,
    ) {
        return this.policyService.update(id, {
            ...dto,
            userId: auth.user_id
        });
    }

    @Delete(':id')
    @Roles([Role.ADMIN])
    async remove(
        @Param('id', ParseIntPipe) id: number) {
        await this.policyService.remove(id);
    }
}
