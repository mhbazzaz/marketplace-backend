import { Dotenv } from '@/config/dotenv';
import { User } from '@/modules/user/entities/user.entity';
import { faker } from '@faker-js/faker';
import * as bcrypt from 'bcryptjs';
import { EntityManager } from 'typeorm';

export const seedUsers = async (manager: EntityManager): Promise<User[]> => {
  const users: User[] = [];
  const count = Dotenv.instance.env.SEED_USERS;

  const plainPassword = Dotenv.instance.env.SEED_USER_PASSWORD;
  const saltRounds = Dotenv.instance.env.SALT;

  for (let i = 0; i < count; i++) {
    const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

    const user = manager.create(User, {
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      password: hashedPassword,
    });

    users.push(await manager.save(user));
  }

  console.log(`Created ${users.length} users`);
  return users;
};
