import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { FilterProductDto } from '../dto/filter-product.dto';
import { ProductService } from '../services/product.service';
import { CreateReviewDto } from '@/modules/review/dto/create-review.dto';

@ApiTags('Products')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @ApiOperation({ summary: 'Get a list of products with optional filters' })
  @Get()
  findAll(@Query() filters: FilterProductDto) {
    return this.productService.findAll(filters);
  }

  @ApiOperation({ summary: 'Create a new review for a product' })
  @Post(':id/reviews')
  createReview(
    @Param('id', ParseIntPipe) productId: number,
    @Body() dto: CreateReviewDto,
  ) {
    return this.productService.createReview(productId, dto);
  }

  @ApiOperation({ summary: 'Get trending products with optional limit' })
  @Get('trending')
  findTrending(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 10;
    const safeLimit = Number.isNaN(limitNum) ? 10 : Math.min(limitNum, 100);

    return this.productService.findTrending(safeLimit);
  }

  @ApiOperation({ summary: 'Get a specific product by ID' })
  @ApiParam({
    name: 'id',
    description: 'Product ID',
  })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }
}
