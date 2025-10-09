import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolePolicyService } from './role-policy.service';
import { RolePolicy } from './role-policy.entity';
import { RolePolicyController } from './role-policy.controller';

@Module({
  imports: [TypeOrmModule.forFeature([RolePolicy])],
  providers: [RolePolicyService],
  controllers: [RolePolicyController],
  exports: [RolePolicyService]
})
export class RolePolicyModule { }
