import { PaginationDto } from '@/common/pagination-dto/pagination.dto';
import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { ReviewService } from '../services/review.service';

@ApiTags('Reviews')
@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @ApiOperation({
    summary: 'Get reviews for a specific product with pagination',
  })
  @ApiParam({
    name: 'productId',
    description: 'ID of the product to get reviews for',
  })
  @Get('product/:productId')
  getProductReviews(
    @Param('productId', ParseIntPipe) productId: number,
    @Query() filters: PaginationDto,
  ) {
    return this.reviewService.getProductReviews(productId, filters);
  }
}
