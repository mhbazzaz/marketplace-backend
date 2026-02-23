import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);

  constructor(@Inject('REDIS_CLIENT') private readonly client: Redis) {}

  async onModuleInit() {
    try {
      await this.client.connect();
      this.logger.log('Redis connected successfully');

      this.client.on('error', (err) => {
        this.logger.error('Redis connection error:', err);
      });

      this.client.on('connect', () => {
        this.logger.log('Redis connection established');
      });
    } catch (err) {
      this.logger.error('Redis connection failed:', err);
    }
  }

  async onModuleDestroy() {
    try {
      await this.client.quit();
      this.logger.log('Redis connection closed');
    } catch (err) {
      this.logger.error('Error closing Redis connection:', err);
    }
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      this.logger.error(`Redis GET failed for key ${key}`, error);
      return null;
    }
  }

  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    try {
      const serialized = JSON.stringify(value);
      if (ttlSeconds) {
        await this.client.setex(key, ttlSeconds, serialized);
      } else {
        await this.client.set(key, serialized);
      }
    } catch (error) {
      this.logger.error(`Redis SET failed for key ${key}`, error);
    }
  }

  async del(key: string): Promise<void> {
    try {
      await this.client.del(key);
    } catch (error) {
      this.logger.error(`Redis DEL failed for key ${key}`, error);
    }
  }

  async deleteByPattern(pattern: string): Promise<void> {
    try {
      const stream = this.client.scanStream({ match: pattern, count: 100 });

      return new Promise((resolve) => {
        stream.on('data', (keys) => {
          if (keys.length) {
            this.client.del(...keys);
          }
        });
        stream.on('end', () => resolve());
        stream.on('error', (err) => {
          this.logger.error(`Redis SCAN failed for pattern ${pattern}`, err);
          resolve();
        });
      });
    } catch (error) {
      this.logger.error(`Redis deleteByPattern failed for ${pattern}`, error);
    }
  }

  async setIfNotExists(
    key: string,
    value: string,
    ttlSeconds: number,
  ): Promise<boolean> {
    try {
      const script = `
        if redis.call('EXISTS', KEYS[1]) == 1 then
          return 0
        else
          redis.call('SETEX', KEYS[1], ARGV[1], ARGV[2])
          return 1
        end
      `;
      const result = await this.client.eval(
        script,
        1,
        key,
        ttlSeconds.toString(),
        value,
      );
      return result === 1;
    } catch (error) {
      this.logger.error(`Redis setIfNotExists failed for key ${key}`, error);
      return false;
    }
  }
}
