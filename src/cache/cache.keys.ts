import { createHash } from 'crypto';

export class CacheKeys {
  static PRODUCT_DETAIL = (id: number) => `product:${id}`;

  static PRODUCT_LIST = (params: Record<string, any>) => {
    const sortedParams = Object.keys(params)
      .sort()
      .reduce(
        (result, key) => {
          result[key] = params[key];
          return result;
        },
        {} as Record<string, any>,
      );

    const hash = createHash('md5')
      .update(JSON.stringify(sortedParams))
      .digest('hex');

    return `products:list:${hash}`;
  };

  static PRODUCT_TRENDING = (limit: number) => `products:trending:${limit}`;

  static ORDER_IDEMPOTENCY = (key: string) => `idempotency:${key}`;

  static PRODUCT_NOT_FOUND = (id: number) => `product:${id}:404`;

  static PATTERNS = {
    PRODUCT_DETAIL: 'product:*',
    PRODUCT_TRENDING: 'products:trending:*',
  };
}
