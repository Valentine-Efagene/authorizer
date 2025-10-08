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

@Controller('policies')
export class PolicyController {
    constructor(private readonly policyService: PolicyService) { }

    @Post()
    create(@Body() dto: CreatePolicyDto) {
        return this.policyService.create(dto);
    }

    @Patch(':id')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePolicyDto) {
        return this.policyService.update(id, dto);
    }
}
