import { CacheKeys } from '@/cache/cache.keys';
import { CacheService } from '@/cache/cache.service';
import { PaginationDto } from '@/common/pagination-dto/pagination.dto';
import { ProductService } from '@/modules/product/services/product.service';
import { ConflictException, Injectable } from '@nestjs/common';
import { CreateOrderDto } from '../dto/create-order.dto';
import { OrderRepository } from '../repositories/order.repository';

@Injectable()
export class OrderService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly cacheService: CacheService,
    private readonly productService: ProductService,
  ) {}

  async createOrder(data: CreateOrderDto, idempotencyKey?: string) {
    if (idempotencyKey) {
      const key = CacheKeys.ORDER_IDEMPOTENCY(idempotencyKey);

      const claimed = await this.cacheService.setIfNotExists(
        key,
        'processing',
        3600,
      );

      if (!claimed) {
        throw new ConflictException('Duplicate request detected');
      }
    }

    try {
      const { order, affectedProductIds } =
        await this.orderRepository.createOrderWithTransaction(data);

      if (idempotencyKey) {
        await this.cacheService.set(
          CacheKeys.ORDER_IDEMPOTENCY(idempotencyKey),
          order.id,
          3600,
        );
      }

      for (const productId of affectedProductIds) {
        await this.productService.invalidateProductCache(productId);
      }

      return this.orderRepository.findOneWithItems(order.id);
    } catch (err) {
      throw err;
    }
  }

  async findOne(id: number) {
    return this.orderRepository.findOneWithItems(id);
  }

  async findUserOrders(filters: PaginationDto) {
    return this.orderRepository.findUserOrders(filters.skip, filters.take);
  }
}
