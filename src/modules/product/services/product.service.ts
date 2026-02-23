import { CacheKeys } from '@/cache/cache.keys';
import { CacheService } from '@/cache/cache.service';
import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FilterProductDto } from '../dto/filter-product.dto';
import { Product } from '../entities/product.entity';
import { ProductRepository } from '../repositories/product.repository';
import { CreateReviewDto } from '@/modules/review/dto/create-review.dto';
import { ReviewService } from '@/modules/review/services/review.service';

@Injectable()
export class ProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly cacheService: CacheService,
    @Inject(forwardRef(() => ReviewService))
    private readonly reviewService: ReviewService,
  ) {}

  async findAll(filters: FilterProductDto) {
    const { skip, take, ...restFilters } = filters;

    const params = { skip, take, ...restFilters };
    const cacheKey = CacheKeys.PRODUCT_LIST(params);

    const cached = await this.cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    const [products, total] =
      await this.productRepository.findProductsWithFilters(
        skip,
        take,
        restFilters,
      );

    const result = { products, total, skip, take };

    await this.cacheService.set(cacheKey, result, 300);
    return result;
  }

  async createReview(productId: number, dto: CreateReviewDto) {
    return this.reviewService.createReview(productId, dto);
  }

  async findOne(id: number): Promise<Product> {
    const cacheKey = CacheKeys.PRODUCT_DETAIL(id);
    const notFoundKey = CacheKeys.PRODUCT_NOT_FOUND(id);

    const isNotFound = await this.cacheService.get(notFoundKey);
    if (isNotFound) {
      throw new NotFoundException(`Product ${id} not found`);
    }

    const cached = await this.cacheService.get<Product>(cacheKey);
    if (cached) {
      return cached;
    }

    const product = await this.productRepository.findById(id);
    if (!product) {
      await this.cacheService.set(notFoundKey, true, 60);
      throw new NotFoundException(`Product ${id} not found`);
    }

    await this.cacheService.set(cacheKey, product, 600);
    return product;
  }

  async findTrending(limit: number = 10) {
    const cacheKey = CacheKeys.PRODUCT_TRENDING(limit);

    const cached = await this.cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    const results = await this.productRepository.findTrending(limit);
    await this.cacheService.set(cacheKey, results, 300);

    return results;
  }

  async invalidateProductCache(productId: number) {
    await this.cacheService.del(CacheKeys.PRODUCT_DETAIL(productId));
    await this.cacheService.del(CacheKeys.PRODUCT_NOT_FOUND(productId));
    await this.cacheService.deleteByPattern(
      CacheKeys.PATTERNS.PRODUCT_TRENDING,
    );
    await this.cacheService.deleteByPattern('products:list:*');
  }
}
