import { Dotenv } from '@/config/dotenv';
import { Product } from '@/modules/product/entities/product.entity';
import { Review } from '@/modules/review/entities/review.entity';
import { User } from '@/modules/user/entities/user.entity';
import { faker } from '@faker-js/faker';
import { EntityManager } from 'typeorm';

export const seedReviews = async (
  manager: EntityManager,
  users: User[],
  products: Product[],
): Promise<void> => {
  const count = Dotenv.instance.env.SEED_REVIEWS;

  if (users.length === 0 || products.length === 0) {
    console.warn('Skipping reviews: no users or products to link');
    return;
  }

  const reviews: Review[] = [];

  for (let i = 0; i < count; i++) {
    const user = faker.helpers.arrayElement(users);
    const product = faker.helpers.arrayElement(products);
    const rating = faker.number.int({ min: 1, max: 5 });

    const review = manager.create(Review, {
      user,
      product,
      rating,
      comment: faker.lorem.paragraph(),
    });

    reviews.push(await manager.save(review));
  }

  console.log(`Created ${reviews.length} reviews`);

  await updateProductRatings(manager);
};

const updateProductRatings = async (manager: EntityManager) => {
  await manager.query(`
    UPDATE products
    SET average_rating = 0,
        review_count = 0;
  `);

  await manager.query(`
    UPDATE products p
    SET
      average_rating = sub.avg_rating,
      review_count = sub.review_count
    FROM (
      SELECT
        product_id,
        AVG(rating)::float AS avg_rating,
        COUNT(*) AS review_count
      FROM reviews
      GROUP BY product_id
    ) sub
    WHERE p.id = sub.product_id;
  `);

  console.log('✅ Product averageRating and reviewCount updated');
};
