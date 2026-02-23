import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, Min } from 'class-validator';

export class OrderItemDto {
  @ApiProperty({
    description: 'The ID of the product',
  })
  @IsNumber()
  @IsNotEmpty()
  productId: number;

  @ApiProperty({
    description: 'The quantity of the product in the order',
  })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  @IsNotEmpty()
  quantity: number;
}
