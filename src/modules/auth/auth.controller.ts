import { Body, Controller, Logger, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RefreshTokenCookieGuard } from '@wk/module/auth/guards/refresh-token-cookie.guard';
import { Response } from 'express';
import * as ms from 'ms';
import { StringValue } from 'ms';
import { AuthService } from './auth.service';
import { JwtAuthDto } from './dto/jwt-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { RefreshAuthDto } from './dto/refresh-auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  JWT_REFRESH_EXPIRES_IN: StringValue;

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {
    this.JWT_REFRESH_EXPIRES_IN = this.configService.get<StringValue>('JWT_REFRESH_EXPIRES_IN', '1d');
  }

  @Post('login')
  async login(@Body() loginAuthDto: LoginAuthDto, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.authService.login(loginAuthDto, this.JWT_REFRESH_EXPIRES_IN);
    if (!tokens) throw new UnauthorizedException('Invalid credentials');
    res.cookie('refresh_token', tokens.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: this.configService.get<string>('NODE_ENV', 'development') === 'development' ? 'lax' : 'strict',
      maxAge: ms(this.JWT_REFRESH_EXPIRES_IN), // 7 days
    });
    return tokens;
  }

  @Post('refresh-token')
  @UseGuards(RefreshTokenCookieGuard)
  async refreshToken(
    @Req() req: { user: RefreshAuthDto; cookies: { refresh_token: string } },
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies.refresh_token;
    this.logger.debug('Refresh token', req.user);
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not found in cookies');
    }

    const tokens = await this.authService.refreshToken({ ...req.user, refreshToken }, this.JWT_REFRESH_EXPIRES_IN);

    res.cookie('refresh_token', tokens.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: this.configService.get<string>('NODE_ENV', 'development') === 'development' ? 'lax' : 'strict',
      maxAge: ms(this.JWT_REFRESH_EXPIRES_IN),
    });

    return tokens;
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  logout(@Req() req: { user: JwtAuthDto }) {
    return this.authService.logout(+req.user.userId);
  }
}
