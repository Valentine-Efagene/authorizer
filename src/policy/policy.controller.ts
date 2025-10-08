import {
    Body,
    Controller,
    Post,
    Patch,
    Param,
    ParseIntPipe,
} from '@nestjs/common';
import { PolicyService } from './policy.service';
import { CreatePolicyDto, UpdatePolicyDto } from './policy.dto';
import { Role, Roles, SerializeUser } from '@qshelter/nest-auth';
import type { IAuthData } from '@qshelter/nest-auth/dist/auth.dto';

@Controller('policies')
export class PolicyController {
    constructor(private readonly policyService: PolicyService) { }

    @Post()
    @Roles([Role.ADMIN])
    create(
        @Body() dto: CreatePolicyDto,
        @SerializeUser() user: IAuthData,
    ) {
        return this.policyService.create(dto);
    }

    @Patch(':id')
    @Roles([Role.ADMIN])
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePolicyDto) {
        return this.policyService.update(id, dto);
    }
}
