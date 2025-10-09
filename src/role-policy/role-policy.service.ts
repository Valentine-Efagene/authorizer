import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RolePolicy } from './role-policy.entity';
import { AccessControl } from 'accesscontrol';
import Ajv, { ValidateFunction } from 'ajv';
import { CreateRolePolicyDto, PolicyDocumentDto, PolicyJsonSchema, UpdateRolePolicyDto } from './role-policy.dto';
import { Role } from '@qshelter/nest-auth';

@Injectable()
export class RolePolicyService {
  private ac: AccessControl | null = null;
  private ajv: Ajv;
  private validateFn: ValidateFunction;

  constructor(
    @InjectRepository(RolePolicy)
    private readonly policyRepo: Repository<RolePolicy>,
  ) {
    this.ajv = new Ajv({ allErrors: true, strict: false });
    this.validateFn = this.ajv.compile(PolicyJsonSchema);
  }

  /**
   * Creates a new policy entry.
   * If `isActive` is true, automatically deactivates others.
   */
  async create(dto: CreateRolePolicyDto) {
    this.validatePolicy(dto.policy);

    if (dto.isActive) {
      await this.policyRepo.update({ isActive: true }, { isActive: false });
    }

    const policy = this.policyRepo.create(dto);
    return await this.policyRepo.save(policy);
  }

  async findOne(id: number): Promise<RolePolicy | null> {
    const policy = this.policyRepo.findOne({
      where: { id },
    });

    if (!policy) {
      throw new NotFoundException(`${RolePolicy.name} with ID ${id} not found`);
    }

    return policy;
  }

  /**
   * Updates an existing policy by ID.
   */
  async update(id: number, dto: UpdateRolePolicyDto) {
    const existing = await this.policyRepo.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Policy with id ${id} not found`);
    }

    if (dto.policy) {
      this.validatePolicy(dto.policy);
    }

    if (dto.isActive === true) {
      await this.policyRepo.update({ isActive: true }, { isActive: false });
    }

    Object.assign(existing, dto);
    return await this.policyRepo.save(existing);
  }

  /**
   * Fetch all stored policies
   */
  async findAll() {
    return this.policyRepo.find();
  }

  /**
   * Validates structure of grants JSON using AJV schema
   */
  private validatePolicy(policy: PolicyDocumentDto) {
    const valid = this.validateFn(policy);
    if (!valid) {
      const errors = this.validateFn.errors?.map(
        e => `${e.instancePath || '(root)'} ${e.message}`,
      );
      throw new BadRequestException({
        message: 'Invalid policy schema',
        errors,
      });
    }
    return true;
  }

  public async validateRequest(roles: Role[], method: string, route: string) {
    const policyPromises = roles.map(roleName => {
      return this.policyRepo.findOne({
        where: {
          roleName
        }
      })
    })

    const policies = (await Promise.all(policyPromises.filter(item => !!item)))
      .map(item => (item?.policy as PolicyDocumentDto))

    return this.isAuthorized(policies, method, route)
  }

  public async isAuthorized(
    policies: PolicyDocumentDto[],
    method: string,
    route: string
  ): Promise<boolean> {
    const upperMethod = method.toUpperCase();

    // Flatten all statements from all role policies
    const allStatements = policies.flatMap(p => p.statements || []);

    let allowed = false;

    for (const stmt of allStatements) {
      for (const resource of stmt.resources) {
        const pathMatches = this.matchPattern(resource.path, route);
        const methodMatches = resource.methods.includes(upperMethod);

        if (pathMatches && methodMatches) {
          if (stmt.effect === 'Deny') return false; // Deny always wins
          if (stmt.effect === 'Allow') allowed = true;
        }
      }
    }

    return allowed;
  }

  private matchPattern(pattern: string, value: string): boolean {
    // Convert `/users/*` and `/users/:id` → regex that supports wildcards and params
    const regexPattern = '^' + pattern
      .replace(/:[^/]+/g, '[^/]+') // Convert :id → wildcard
      .replace(/\*/g, '.*') + '$';
    return new RegExp(regexPattern).test(value);
  }

  async remove(id: number): Promise<void> {
    await this.policyRepo.delete(id);
  }
}
