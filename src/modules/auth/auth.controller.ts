import { Body, Controller, Logger, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtAuthDto } from './dto/jwt-auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AuthService } from './auth.service';
import { RawToken } from './decorators/raw-token.decorator';
import { LoginAuthDto } from './dto/login-auth.dto';
import { RefreshAuthDto } from './dto/refresh-auth.dto';
import { RefreshTokenGuard } from './guards/refresh-token.guard';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginAuthDto: LoginAuthDto) {
    const tokens = await this.authService.login(loginAuthDto);
    if (!tokens) throw new UnauthorizedException('Invalid credentials');
    return tokens;
  }

  @Post('refresh')
  @UseGuards(RefreshTokenGuard)
  refresh(@Req() req: { user: RefreshAuthDto }, @RawToken() refreshToken: string) {
    return this.authService.refresh({ ...req.user, refreshToken });
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  logout(@Req() req: { user: JwtAuthDto }) {
    return this.authService.logout(+req.user.userId);
  }
}
