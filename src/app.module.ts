import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { CacheModule } from './cache/cache.module';
import { Dotenv } from './config/dotenv';
import { typeOrmConfig } from './config/typeorm-config';
import { AuthModule } from './modules/auth/auth.module';
import { OrderModule } from './modules/order/order.module';
import { ProductModule } from './modules/product/product.module';
import { ReviewModule } from './modules/review/review.module';
import { UserModule } from './modules/user/user.module';

const env = Dotenv.instance.env;

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [join(process.cwd(), `.env`)],
    }),
    JwtModule.register({
      global: true,
      secret: env.JWT_SECRET,
      signOptions: { expiresIn: Number(env.JWT_EXPIRES_IN) },
    }),
    TypeOrmModule.forRoot(typeOrmConfig),
    CacheModule,
    AuthModule,
    UserModule,
    ProductModule,
    OrderModule,
    ReviewModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
