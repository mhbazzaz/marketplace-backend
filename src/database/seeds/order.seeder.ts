import { OrderStatus } from '@/common/enums/order-status.enum';
import { Dotenv } from '@/config/dotenv';
import { OrderItem } from '@/modules/order/entities/order-item.entity';
import { Order } from '@/modules/order/entities/order.entity';
import { Product } from '@/modules/product/entities/product.entity';
import { User } from '@/modules/user/entities/user.entity';
import { faker } from '@faker-js/faker';
import { EntityManager } from 'typeorm';

export const seedOrders = async (
  manager: EntityManager,
  users: User[],
  products: Product[],
): Promise<void> => {
  const count = Dotenv.instance.env.SEED_ORDERS;

  if (users.length === 0 || products.length === 0) {
    console.warn('Skipping orders: no users or products to link');
    return;
  }

  for (let i = 0; i < count; i++) {
    const user = faker.helpers.arrayElement(users);
    const status = faker.helpers.arrayElement([
      OrderStatus.PENDING,
      OrderStatus.PAID,
      OrderStatus.SHIPPED,
    ]);

    const itemCount = faker.number.int({ min: 1, max: 5 });
    const orderItems: OrderItem[] = [];
    let totalAmount = 0;

    for (let j = 0; j < itemCount; j++) {
      const product = faker.helpers.arrayElement(products);
      const quantity = faker.number.int({ min: 1, max: 3 });
      const priceAtPurchase = product.price;

      const item = manager.create(OrderItem, {
        product,
        quantity,
        priceAtPurchase,
      });

      orderItems.push(item);
      totalAmount += priceAtPurchase * quantity;
    }

    const order = manager.create(Order, {
      user,
      status,
      totalAmount,
      items: orderItems,
    });

    await manager.save(order);
  }

  console.log(`Created ${count} orders`);
};
