import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Policy } from './policy.entity';
import { AccessControl } from 'accesscontrol';
import Ajv from 'ajv';
import { CreatePolicyDto, UpdatePolicyDto } from './policy.dto';

@Injectable()
export class PolicyService {
  private ac: AccessControl | null = null;
  private ajv: Ajv;

  constructor(
    @InjectRepository(Policy)
    private readonly policyRepo: Repository<Policy>,
  ) {
    this.ajv = new Ajv({ allErrors: true, strict: false });
  }

  /**
   * Creates a new policy entry.
   * If `isActive` is true, automatically deactivates others.
   */
  async create(dto: CreatePolicyDto) {
    this.validateGrants(dto.grants);

    if (dto.isActive) {
      await this.policyRepo.update({ isActive: true }, { isActive: false });
    }

    const policy = this.policyRepo.create(dto);
    return await this.policyRepo.save(policy);
  }

  async findOne(id: number): Promise<Policy | null> {
    const policy = this.policyRepo.findOne({
      where: { id },
    });

    if (!policy) {
      throw new NotFoundException(`${Policy.name} with ID ${id} not found`);
    }

    return policy;
  }

  /**
   * Updates an existing policy by ID.
   */
  async update(id: number, dto: UpdatePolicyDto) {
    const existing = await this.policyRepo.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Policy with id ${id} not found`);
    }

    if (dto.grants) {
      this.validateGrants(dto.grants);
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
   * Get the currently active policy.
   * If found, instantiate AccessControl.
   */
  async getActivePolicy() {
    const policy = await this.policyRepo.findOne({ where: { isActive: true } });
    if (!policy) {
      throw new NotFoundException('No active policy found');
    }

    if (!this.ac) {
      this.ac = new AccessControl(policy.grants);
    }

    return policy;
  }

  /**
   * Checks if a role has a given permission.
   * Loads the AccessControl instance if not already loaded.
   */
  async can(role: string, action: string, resource: string) {
    if (!this.ac) {
      const policy = await this.getActivePolicy();
      this.ac = new AccessControl(policy.grants);
    }

    const permission = this.ac.can(role)[action](resource);
    return permission.granted;
  }

  /**
   * Validates structure of grants JSON using AJV schema
   */
  private validateGrants(grants: Record<string, any>) {
    if (typeof grants !== 'object' || Array.isArray(grants)) {
      throw new BadRequestException('grants must be a valid JSON object');
    }

    // Optional: you can load a JSON schema here and validate with AJV.
    // For now, basic shape validation:
    for (const [role, resources] of Object.entries(grants)) {
      if (typeof resources !== 'object') {
        throw new BadRequestException(
          `Invalid grants for role "${role}": must be an object`,
        );
      }
    }
  }

  async remove(id: number): Promise<void> {
    await this.policyRepo.delete(id);
  }
}
