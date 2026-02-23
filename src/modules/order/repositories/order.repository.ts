import { OrderStatus } from '@/common/enums/order-status.enum';
import { AbstractRepository } from '@/database/abstract.repository';
import { Product } from '@/modules/product/entities/product.entity';
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateOrderDto } from '../dto/create-order.dto';
import { OrderItem } from '../entities/order-item.entity';
import { Order } from '../entities/order.entity';

@Injectable()
export class OrderRepository extends AbstractRepository<Order> {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {
    super(orderRepository);
  }

  async createOrderWithTransaction(
    data: CreateOrderDto,
  ): Promise<{ order: Order; affectedProductIds: number[] }> {
    return this.dataSource.transaction(async (manager) => {
      const affectedProductIds: number[] = [];
      const orderItemsData = [];
      let totalAmount = 0;

      const sortedProducts = data.items.sort((a, b) =>
        a.productId.toString().localeCompare(b.productId.toString()),
      );

      for (const item of sortedProducts) {
        const product = await manager
          .getRepository(Product)
          .createQueryBuilder('product')
          .setLock('pessimistic_write')
          .where('product.id = :id', { id: item.productId })
          .getOne();

        if (!product)
          throw new BadRequestException(`Product ${item.productId} not found`);

        if (product.stock < item.quantity)
          throw new BadRequestException(
            `Insufficient stock for ${product.name}`,
          );

        const result = await manager
          .getRepository(Product)
          .createQueryBuilder()
          .update(Product)
          .set({ stock: () => `stock - ${item.quantity}` })
          .where('id = :id', { id: item.productId })
          .andWhere('stock >= :quantity', { quantity: item.quantity })
          .execute();

        if (result.affected === 0)
          throw new ConflictException(
            `Stock race condition for ${item.productId}`,
          );

        totalAmount += product.price * item.quantity;
        affectedProductIds.push(item.productId);

        orderItemsData.push({
          product,
          quantity: item.quantity,
          priceAtPurchase: product.price,
        });
      }

      const order = manager.create(Order, {
        userId: data.userId,
        totalAmount,
        status: OrderStatus.PENDING,
      });

      await manager.save(order);

      const orderItems = orderItemsData.map((data) =>
        manager.create(OrderItem, {
          order,
          product: data.product,
          quantity: data.quantity,
          priceAtPurchase: data.priceAtPurchase,
        }),
      );

      await manager.save(orderItems);

      return { order, affectedProductIds };
    });
  }

  async findOneWithItems(id: number): Promise<Order | null> {
    return this.findOne({
      where: { id },
      relations: {
        items: {
          product: true,
        },
      },
    });
  }

  async findUserOrders(
    skip: number,
    take: number,
  ): Promise<{ orders: Order[]; total: number }> {
    const { data, total } = await this.findAll({
      skip,
      take,
      order: {
        createdAt: 'DESC',
      },
    });

    return { orders: data, total };
  }
}
