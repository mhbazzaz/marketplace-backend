import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SignInDto } from './dto/sign-in.dto';
import { SignUpDto } from './dto/sign-up.dto';
import { AuthGuard } from './guard/auth-jwt.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({
    summary: 'Sign in to the application',
  })
  @ApiBody({ type: SignInDto })
  @Post('sign-in')
  async signIn(@Body() data: SignInDto) {
    return await this.authService.signIn(data);
  }

  @ApiOperation({
    summary: 'Sign up to the application',
  })
  @ApiBody({ type: SignUpDto })
  @Post('sign-up')
  signUp(@Body() dto: SignUpDto) {
    return this.authService.signUp(dto);
  }

  @ApiOperation({ summary: 'Get Profile Of Authenticated User' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get('me')
  async getProfile(@CurrentUser() userId: number) {
    return this.authService.getProfile(userId);
  }
}
