import { ProductStatus } from '@/common/enums/product-status.enum';
import { ProductSort } from '@/common/enums/products-sort.enum';
import { PaginationDto } from '@/common/pagination-dto/pagination.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class FilterProductDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Minimum price filter',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minPrice?: number;

  @ApiPropertyOptional({
    description: 'Maximum price filter',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  maxPrice?: number;

  @ApiPropertyOptional({
    description: 'Product status filter',
  })
  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;

  @ApiPropertyOptional({
    description: 'Search term for product name or description',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Sorting option',
    enum: ProductSort,
  })
  @IsOptional()
  @IsEnum(ProductSort)
  sort?: ProductSort;
}
