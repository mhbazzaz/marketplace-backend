import { connectionSource } from '@/config/typeorm-connection-source';
import { DataSource } from 'typeorm';
import { seedOrders } from './order.seeder';
import { seedProducts } from './product.seeder';
import { seedReviews } from './review.seeder';
import { seedUsers } from './user.seeder';

const args = process.argv.slice(2);
const isFresh = args.includes('--fresh') || args.includes('-f');

export async function runSeed(dataSource: DataSource, fresh: boolean = false) {
  console.log(
    `Starting database seeding... ${fresh ? '(FRESH MODE: clearing data first)' : ''}`,
  );

  await dataSource.transaction(async (manager) => {
    if (fresh) {
      console.log('Clearing existing data (fresh mode)...');
      await manager.query(`
  TRUNCATE TABLE
    order_items,
    reviews,
    orders,
    products,
    users
  RESTART IDENTITY CASCADE;
`);
    } else {
      console.log('Running in append mode (existing data preserved)');
    }

    console.log('Seeding Users...');
    const users = await seedUsers(manager);

    console.log('Seeding Products...');
    const products = await seedProducts(manager);

    console.log('Seeding Reviews...');
    await seedReviews(manager, users, products);

    console.log('Seeding Orders...');
    await seedOrders(manager, users, products);

    console.log('Seeding completed successfully!');
  });
}

const init = async () => {
  let dataSource: DataSource | null = null;
  try {
    dataSource = connectionSource;
    await dataSource.initialize();
    console.log('Data Source initialized');

    await runSeed(dataSource, isFresh);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Seeding failed:', message);

    process.exit(1);
  } finally {
    if (dataSource?.isInitialized) {
      await dataSource.destroy();
      console.log('Data Source closed');
    }
  }
};

if (require.main === module) {
  init();
}
