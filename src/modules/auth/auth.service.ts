import { Dotenv } from '@/config/dotenv';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/services/user.service';
import { SignInDto } from './dto/sign-in.dto';
import { SignUpDto } from './dto/sign-up.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
  ) {}

  async signIn(data: SignInDto) {
    const email = data.email.trim().toLowerCase();

    const user = await this.userService.findOneByEmail(email);
    if (!user) {
      throw new BadRequestException('Invalid email or password');
    }

    const passwordCompare = await bcrypt.compare(data.password, user.password);
    if (!passwordCompare) {
      throw new BadRequestException('Invalid email or password');
    }

    const token = await this.generateJwtToken(user.id);
    return this.sanitizeUser(user, token);
  }

  async signUp(dto: SignUpDto) {
    const email = dto.email.trim().toLowerCase();

    const existing = await this.userService.findOneByEmail(email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(
      dto.password,
      Dotenv.instance.env.SALT,
    );

    const user = await this.userService.createUser({
      ...dto,
      email,
      password: hashedPassword,
    });

    const token = await this.generateJwtToken(user.id);
    return this.sanitizeUser(user, token);
  }

  async getProfile(userId: number) {
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.sanitizeUser(user);
  }

  private sanitizeUser(user: User, accessToken?: string) {
    const { password: _password, ...result } = user;
    return accessToken ? { ...result, accessToken } : result;
  }

  private async generateJwtToken(userId: number): Promise<string> {
    return this.jwtService.sign({
      userId,
    });
  }
}
