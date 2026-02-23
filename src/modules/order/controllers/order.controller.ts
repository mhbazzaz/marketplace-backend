import { PaginationDto } from '@/common/pagination-dto/pagination.dto';
import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateOrderDto } from '../dto/create-order.dto';
import { OrderService } from '../services/order.service';

@ApiTags('Orders')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @ApiOperation({ summary: 'Create a new order' })
  @Post()
  createOrder(
    @Body() data: CreateOrderDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.orderService.createOrder(data, idempotencyKey);
  }

  @ApiOperation({ summary: 'Get orders' })
  @Get()
  findUserOrders(@Query() filters: PaginationDto) {
    return this.orderService.findUserOrders(filters);
  }

  @ApiOperation({ summary: 'Get a specific order by ID' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.findOne(id);
  }
}
