import { ProductStatus } from '@/common/enums/product-status.enum';
import { Dotenv } from '@/config/dotenv';
import { Product } from '@/modules/product/entities/product.entity';
import { faker } from '@faker-js/faker';
import { EntityManager } from 'typeorm';

export const seedProducts = async (
  manager: EntityManager,
): Promise<Product[]> => {
  const products: Product[] = [];
  const count = Dotenv.instance.env.SEED_PRODUCTS;

  for (let i = 0; i < count; i++) {
    const price = parseFloat(faker.commerce.price());

    const product = manager.create(Product, {
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      price: price,
      stock: faker.number.int({ min: 0, max: 100 }),
      status: faker.helpers.arrayElement([
        ProductStatus.ACTIVE,
        ProductStatus.DISABLED,
      ]),
      averageRating: 0,
      reviewCount: 0,
    });

    products.push(await manager.save(product));
  }

  console.log(`Created ${products.length} products`);
  return products;
};
