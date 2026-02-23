import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({
    description: 'The ID of the user who is reviewing',
  })
  @IsNumber()
  @IsNotEmpty()
  userId: number;

  @ApiProperty({
    description: 'The rating given to the product (1-5)',
  })
  @IsNumber()
  @Min(1)
  @Max(5)
  @Type(() => Number)
  @IsNotEmpty()
  rating: number;

  @ApiProperty({
    description: 'The comment provided by the user',
  })
  @IsString()
  @IsOptional()
  comment: string;
}
