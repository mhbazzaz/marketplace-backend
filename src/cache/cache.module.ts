import {
  Global,
  Inject,
  Module,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { CacheService } from './cache.service';

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_CLIENT',
      useFactory: (configService: ConfigService) => {
        const client = new Redis({
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
          password: configService.get<string>('REDIS_PASSWORD', ''),
          db: configService.get<number>('REDIS_DB', 0),
          maxRetriesPerRequest: 3,
          retryStrategy: (times) => {
            if (times > 3) return null;
            return Math.min(times * 50, 2000);
          },
          lazyConnect: true,
        });

        client.on('error', (err) => {
          console.error('Redis error:', err);
        });
        client.on('connect', () => {
          console.log('Redis connecting...');
        });
        client.on('ready', () => {
          console.log('Redis ready');
        });

        return client;
      },
      inject: [ConfigService],
    },
    CacheService,
  ],
  exports: [CacheService],
})
export class CacheModule implements OnModuleInit, OnModuleDestroy {
  constructor(
    private readonly configService: ConfigService,
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
  ) {}

  async onModuleInit() {
    if (!this.redisClient.status || this.redisClient.status !== 'ready') {
      try {
        await this.redisClient.connect();
        console.log('Redis connected successfully on module init');
      } catch (err) {
        console.error('Failed to connect Redis on module init:', err);
      }
    }
  }

  async onModuleDestroy() {
    if (this.redisClient.status === 'ready') {
      await this.redisClient.quit();
      console.log('Redis connection closed');
    }
  }
}
