import * as dotenv from 'dotenv';
import * as path from 'path';
import { boolean, InferType, number, object, string } from 'yup';

const envSchema = object({
  NODE_ENV: string().trim().required(),
  APP_PORT: number().required(),
  SWAGGER_USERNAME: string().trim().required(),
  SWAGGER_PASSWORD: string().trim().required(),
  DATABASE_TYPE: string().trim().required(),
  DATABASE_HOST: string().trim().required(),
  DATABASE_PORT: number().required(),
  DATABASE_USERNAME: string().trim().required(),
  DATABASE_PASSWORD: string().trim().required(),
  DATABASE_NAME: string().trim().required(),
  DATABASE_SYNCHRONIZE: boolean().optional(),
  DATABASE_LOGGING: boolean().optional(),
  REDIS_HOST: string().trim().required(),
  REDIS_PORT: number().required(),
  REDIS_PASSWORD: string().trim().required(),
  REDIS_DB: number().required(),
  JWT_SECRET: string().trim().required(),
  JWT_EXPIRES_IN: string().trim().required(),
  SALT: number().required(),
  SEED_USER_PASSWORD: string().trim().required(),
  SEED_USERS: number().required(),
  SEED_PRODUCTS: number().required(),
  SEED_ORDERS: number().required(),
  SEED_REVIEWS: number().required(),
});

export class Dotenv {
  static #instance: Dotenv;
  public env: InferType<typeof envSchema>;

  private constructor() {}

  public static get instance(): Dotenv {
    if (!Dotenv.#instance) {
      let configPath: string;
      switch (process.env.NODE_ENV) {
        case 'production':
          configPath = path.resolve(__dirname, '../../../.env');
          break;
        case 'development':
          configPath = path.resolve(__dirname, '../../../.env.development');
          break;
        default:
          configPath = path.resolve(__dirname, '../../../.env');
          break;
      }

      dotenv.config({ path: configPath });
      try {
        const instance = new Dotenv();
        instance.env = envSchema.validateSync(process.env, {
          abortEarly: false,
          stripUnknown: true,
        });
        Dotenv.#instance = instance;
      } catch (error) {
        throw error;
      }
    }

    return Dotenv.#instance;
  }
}
