import { PaginationDto } from '@/common/pagination-dto/pagination.dto';
import { ProductService } from '@/modules/product/services/product.service';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { CreateReviewDto } from '../dto/create-review.dto';
import { ReviewRepository } from '../repositories/review.repository';

@Injectable()
export class ReviewService {
  constructor(
    private readonly reviewRepository: ReviewRepository,
    @Inject(forwardRef(() => ProductService))
    private readonly productService: ProductService,
  ) {}

  async createReview(productId: number, data: CreateReviewDto) {
    const review = await this.reviewRepository.createReviewWithTransaction(
      productId,
      data,
    );

    await this.productService.invalidateProductCache(productId);
    return review;
  }

  async getProductReviews(productId: number, filters: PaginationDto) {
    return this.reviewRepository.findByProduct(
      productId,
      filters.skip,
      filters.take,
    );
  }
}
