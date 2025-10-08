import { User } from '../user/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  VersionColumn,
  JoinColumn,
  ManyToOne,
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

  // The user who last updated this policy
  @ManyToOne(() => User, {
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  // Optional explicit FK reference (for quick queries)
  @Column({ name: 'user_id', nullable: true, comment: 'Who last updated' })
  userId?: number;

  // When this policy was created or updated
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
