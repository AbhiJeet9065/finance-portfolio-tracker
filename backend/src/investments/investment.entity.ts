import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { NumericTransformer } from '../common/numeric.transformer';

@Entity('investments')
export class Investment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, (user) => user.investments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'investment_name' })
  investmentName: string;

  @Column({ name: 'investment_type' })
  investmentType: string;

  @Column({
    name: 'invested_amount',
    type: 'numeric',
    precision: 14,
    scale: 2,
    transformer: NumericTransformer,
  })
  investedAmount: number;

  @Column({
    name: 'current_value',
    type: 'numeric',
    precision: 14,
    scale: 2,
    transformer: NumericTransformer,
  })
  currentValue: number;

  @Column({ name: 'purchase_date', type: 'date' })
  purchaseDate: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
