import {
  DeepPartial,
  FindManyOptions,
  FindOneOptions,
  ObjectLiteral,
  Repository,
} from 'typeorm';

export abstract class AbstractRepository<T extends ObjectLiteral> {
  constructor(private readonly entityRepository: Repository<T>) {}

  async save(entity: DeepPartial<T>): Promise<T> {
    return this.entityRepository.save(entity);
  }

  async findOne(data: FindOneOptions<T>): Promise<T | null> {
    return this.entityRepository.findOne(data);
  }

  async findAll(
    options?: FindManyOptions<T>,
  ): Promise<{ data: T[]; total: number }> {
    const [data, total] = await this.entityRepository.findAndCount(options);
    return { data, total };
  }

  async count(options?: FindManyOptions<T>): Promise<number> {
    return this.entityRepository.count(options);
  }
}
