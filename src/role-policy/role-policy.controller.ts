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
import { RolePolicyService } from './role-policy.service';
import type { IAuthData } from '@qshelter/nest-auth/dist/auth.dto';
import { Role, Roles, SerializeUser, SwaggerAuth } from '@qshelter/nest-auth';
import { CreateRolePolicyWithoutUserDto, UpdateRolePolicyWithoutUserDto } from './role-policy.dto';

@SwaggerAuth()
@Controller('role-policies')
export class RolePolicyController {
    constructor(private readonly RolePolicyService: RolePolicyService) { }

    @Get(':id')
    @Roles([Role.ADMIN])
    fetch(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.RolePolicyService.findOne(id);
    }

    @Get()
    @Roles([Role.ADMIN])
    fetchAll() {
        return this.RolePolicyService.findAll();
    }

    @Post()
    @Roles([Role.ADMIN])
    create(
        @Body() dto: CreateRolePolicyWithoutUserDto,
        @SerializeUser() auth: IAuthData,
    ) {
        return this.RolePolicyService.create({
            ...dto,
            updatedById: auth.user_id
        });
    }

    @Patch(':id')
    @Roles([Role.ADMIN])
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateRolePolicyWithoutUserDto,
        @SerializeUser() auth: IAuthData,
    ) {
        return this.RolePolicyService.update(id, {
            ...dto,
            updatedById: auth.user_id
        });
    }

    @Delete(':id')
    @Roles([Role.ADMIN])
    async remove(
        @Param('id', ParseIntPipe) id: number) {
        await this.RolePolicyService.remove(id);
    }
}
