import { UserService } from '@/modules/user/services/user.service';
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import { IPayloadParams } from 'src/common/interfaces/jwt-payload-params.interface';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly userService: UserService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest() as {
      userId?: number;
      headers: any;
    };

    const token = this.extractToken(request.headers);

    if (!token) {
      throw new ForbiddenException('Token not provided');
    }

    const jwtSecret = this.configService.get<string>('JWT_SECRET');
    if (!jwtSecret) {
      throw new InternalServerErrorException('JWT secret not defined');
    }

    try {
      const payload = jwt.verify(token, jwtSecret) as IPayloadParams;

      const user = await this.userService.findById(payload.userId);
      if (!user) {
        throw new ForbiddenException('User not found');
      }

      request.userId = payload.userId;
      return true;
    } catch (err) {
      throw new ForbiddenException('Invalid or expired token');
    }
  }

  private extractToken(
    headers: Record<string, string | undefined>,
  ): string | null {
    const authHeader = headers['authorization'] || headers['Authorization'];
    if (!authHeader) return null;

    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' && token ? token : null;
  }
}
