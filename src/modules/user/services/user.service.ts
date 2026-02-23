import { SignUpDto } from '@/modules/auth/dto/sign-up.dto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from '../entities/user.entity';
import { UserRepository } from '../repositories/user.repository';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async findOneByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOneByEmail(email);
  }

  async createUser(data: SignUpDto): Promise<User> {
    const normalizedEmail = data.email.trim().toLowerCase();

    return this.userRepository.create({
      ...data,
      email: normalizedEmail,
    });
  }

  async findById(id: number): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }

    return user;
  }
}
