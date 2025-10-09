import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Unique,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { User } from '../user/user.entity';

@Entity({ name: 'role_policies' })
@Unique(['roleName'])
export class RolePolicy {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    roleName: string;

    @Column({ type: 'json' })
    policy: Record<string, any>;

    @Column({ default: true })
    isActive: boolean;

    @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'updated_by' })
    updatedBy?: User;

    @Column({ nullable: true })
    updatedById?: number;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
