import { ProductStatus } from '@/common/enums/product-status.enum';
import { AbstractRepository } from '@/database/abstract.repository';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, DataSource, QueryRunner, Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { ProductSort } from '@/common/enums/products-sort.enum';

@Injectable()
export class ProductRepository extends AbstractRepository<Product> {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly dataSource: DataSource,
  ) {
    super(productRepository);
  }

  async findById(id: number): Promise<Product | null> {
    return this.findOne({ where: { id } });
  }

  async findProductsWithFilters(
    skip: number,
    take: number,
    filters?: {
      minPrice?: number;
      maxPrice?: number;
      status?: string;
      search?: string;
      sort?: ProductSort;
    },
  ): Promise<[Product[], number]> {
    const queryBuilder = this.productRepository.createQueryBuilder('product');

    if (filters?.status) {
      queryBuilder.andWhere('product.status = :status', {
        status: filters.status,
      });
    }

    if (filters?.minPrice !== undefined) {
      queryBuilder.andWhere('product.price >= :minPrice', {
        minPrice: filters.minPrice,
      });
    }

    if (filters?.maxPrice !== undefined) {
      queryBuilder.andWhere('product.price <= :maxPrice', {
        maxPrice: filters.maxPrice,
      });
    }

    if (filters?.search) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('product.name ILIKE :search', {
            search: `%${filters.search}%`,
          }).orWhere('product.description ILIKE :search', {
            search: `%${filters.search}%`,
          });
        }),
      );
    }

    queryBuilder.orderBy('product.createdAt', 'DESC').skip(skip).take(take);
    if (filters?.sort) {
      switch (filters.sort) {
        case ProductSort.NEWEST:
          queryBuilder.orderBy('product.createdAt', 'DESC');
          break;

        case ProductSort.PRICE:
          queryBuilder.orderBy('product.price', 'ASC');
          break;

        case ProductSort.RATING:
          queryBuilder.orderBy('product.average_rating', 'DESC');
          break;
      }
    }

    return await queryBuilder.getManyAndCount();
  }

  async findTrending(limit: number): Promise<any[]> {
    return this.dataSource
      .createQueryBuilder()
      .select('p.id', 'id')
      .addSelect('p.name', 'name')
      .addSelect('p.price', 'price')
      .addSelect('p.average_rating', 'rating')
      .addSelect('p.review_count', 'review_count')
      .addSelect(
        `(p.average_rating * LOG(p.review_count + 1)) / (EXTRACT(DAY FROM NOW() - p."createdAt") + 1)`,
        'trending_score',
      )
      .from(Product, 'p')
      .where('p.status = :status', { status: ProductStatus.ACTIVE })
      .orderBy('trending_score', 'DESC')
      .limit(limit)
      .getRawMany();
  }

  async findProductForUpdate(
    id: number,
    queryRunner?: QueryRunner,
  ): Promise<Product | null> {
    const manager = queryRunner
      ? queryRunner.manager
      : this.productRepository.manager;

    return manager
      .createQueryBuilder(Product, 'product')
      .setLock('pessimistic_write')
      .where('product.id = :id', { id })
      .getOne();
  }

  async decrementStock(
    id: number,
    quantity: number,
    queryRunner?: QueryRunner,
  ): Promise<number> {
    const manager = queryRunner
      ? queryRunner.manager
      : this.productRepository.manager;

    const result = await manager
      .createQueryBuilder()
      .update(Product)
      .set({ stock: () => `stock - ${quantity}` })
      .where('id = :id', { id })
      .andWhere('stock >= :quantity', { quantity })
      .execute();

    return result.affected || 0;
  }

  async updateRatingStatsAtomic(
    productId: number,
    newRating: number,
    queryRunner?: QueryRunner,
  ): Promise<void> {
    const manager = queryRunner
      ? queryRunner.manager
      : this.productRepository.manager;

    await manager
      .createQueryBuilder()
      .update(Product)
      .set({
        reviewCount: () => `review_count + 1`,
        averageRating: () =>
          `((average_rating * review_count) + ${newRating}) / (review_count + 1)`,
      })
      .where('id = :id', { id: productId })
      .execute();
  }
}
