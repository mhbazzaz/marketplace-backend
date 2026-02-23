import { Column, Entity, Index, OneToMany } from 'typeorm';
import { AbstractEntity } from '../../../database/abstract.entity';
import { Order } from '../../order/entities/order.entity';
import { Review } from '../../review/entities/review.entity';

@Entity('users')
export class User extends AbstractEntity<User> {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  @Index()
  email: string;

  @Column({ type: 'varchar', length: 255, select: false })
  password: string;

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];

  @OneToMany(() => Review, (review) => review.user)
  reviews: Review[];
}
