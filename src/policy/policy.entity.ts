import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';

@Entity({ name: 'policies' })
export class Policy {
  @PrimaryGeneratedColumn()
  id: number;

  // Optional logical name — e.g. "default", "renewed_hope_rbac_v2"
  @Column({ unique: true })
  name: string;

  // The main AccessControl grants object, stored as JSON
  @Column({ type: 'json' })
  grants: Record<string, any>;

  // Whether this policy is currently active (only one should be)
  @Column({ default: false })
  isActive: boolean;

  // Optional version number for tracking
  @VersionColumn()
  version: number;

  // Who last modified this policy (for audit)
  @Column({ nullable: true })
  updatedBy: string;

  // When this policy was created or updated
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
