import { AbstractRepository } from '@/database/abstract.repository';
import { Product } from '@/modules/product/entities/product.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateReviewDto } from '../dto/create-review.dto';
import { Review } from '../entities/review.entity';

@Injectable()
export class ReviewRepository extends AbstractRepository<Review> {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    private readonly dataSource: DataSource,
  ) {
    super(reviewRepository);
  }

  async createReviewWithTransaction(
    productId: number,
    dto: CreateReviewDto,
  ): Promise<Review> {
    return this.dataSource.transaction(async (manager) => {
      const review = manager.create(Review, {
        userId: dto.userId,
        productId,
        rating: dto.rating,
        comment: dto.comment,
      });

      await manager.save(review);

      await manager
        .getRepository(Product)
        .createQueryBuilder()
        .update(Product)
        .set({
          reviewCount: () => `review_count + 1`,
          averageRating: () =>
            `((average_rating * review_count) + ${dto.rating}) / (review_count + 1)`,
        })
        .where('id = :id', { id: productId })
        .execute();

      return review;
    });
  }

  async findByProduct(
    productId: number,
    skip: number,
    take: number,
  ): Promise<{ reviews: Review[]; total: number }> {
    const { data, total } = await this.findAll({
      where: {
        product: { id: productId },
      },
      relations: {
        user: true,
      },
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        user: {
          id: true,
          name: true,
        },
      },
      order: {
        createdAt: 'DESC',
      },
      skip,
      take,
    });

    return { reviews: data, total };
  }

  async countByProduct(productId: number): Promise<number> {
    return this.count({
      where: { productId },
    });
  }
}
