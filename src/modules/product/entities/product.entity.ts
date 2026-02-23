import { ProductStatus } from '@/common/enums/product-status.enum';
import { OrderItem } from '@/modules/order/entities/order-item.entity';
import { Column, Entity, Index, OneToMany } from 'typeorm';
import { AbstractEntity } from '../../../database/abstract.entity';
import { Review } from '../../review/entities/review.entity';

@Entity('products')
@Index(['status', 'createdAt'])
@Index(['price'])
export class Product extends AbstractEntity<Product> {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'int', default: 0 })
  @Index()
  stock: number;

  @Column({ type: 'enum', enum: ProductStatus, default: ProductStatus.ACTIVE })
  status: ProductStatus;

  @Column({
    type: 'decimal',
    name: 'average_rating',
    precision: 3,
    scale: 2,
    default: 0,
  })
  averageRating: number;

  @Column({ type: 'int', name: 'review_count', default: 0 })
  reviewCount: number;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.product)
  orderItems: OrderItem[];

  @OneToMany(() => Review, (review) => review.product)
  reviews: Review[];
}
