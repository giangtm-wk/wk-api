import { Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { RefreshAuthDto } from '@wk/module/auth/dto/refresh-auth.dto';
import { UsersService } from '@wk/module/users';
import { UserStatus } from '@wk/module/users/enum/user-status.enum';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { LoginAuthDto } from './dto/login-auth.dto';
import { UserAuth } from './entities/user-auth.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  JWT_EXPIRES_IN: string;
  JWT_REFRESH_EXPIRES_IN: string;
  JWT_REFRESH_SECRET: string;

  constructor(
    @InjectRepository(UserAuth)
    private userAuthRepository: Repository<UserAuth>,
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.JWT_EXPIRES_IN = this.configService.get<string>('JWT_EXPIRES_IN') || '15m';
    this.JWT_REFRESH_EXPIRES_IN = this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '1d';
    this.JWT_REFRESH_SECRET = this.configService.get<string>('JWT_REFRESH_SECRET') || 'super-refresh-secret';
  }

  async login(loginAuthDto: LoginAuthDto) {
    const user = await this.userService.findByEmail(loginAuthDto.email);
    if (!user || user.status !== UserStatus.ACTIVE) return null;

    const isMatch = await bcrypt.compare(loginAuthDto.password, user.password);
    if (!isMatch) return null;

    const payload = { sub: user.id, email: user.email, roles: user.roles };

    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: this.JWT_EXPIRES_IN,
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      expiresIn: this.JWT_REFRESH_EXPIRES_IN,
      secret: this.JWT_REFRESH_SECRET,
    });

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    const userAuth = await this.userAuthRepository.findOne({
      where: { userId: user.id },
    });

    if (!userAuth) {
      await this.userAuthRepository.save({
        userId: user.id,
        refreshTokenHash,
      });
    } else {
      await this.userAuthRepository.update(userAuth.id, {
        refreshTokenHash,
      });
    }

    return { accessToken, refreshToken };
  }

  async refresh(refreshAuthDto: RefreshAuthDto) {
    const userAuth = await this.userAuthRepository.findOne({
      where: { userId: +refreshAuthDto.userId },
    });

    if (!userAuth || !userAuth.refreshTokenHash) {
      throw new UnauthorizedException('Refresh token not found');
    }

    const isValid = await bcrypt.compare(refreshAuthDto.refreshToken, userAuth.refreshTokenHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const payload = {
      sub: refreshAuthDto.userId,
      email: refreshAuthDto.email,
      roles: refreshAuthDto.roles,
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: this.JWT_EXPIRES_IN,
    });

    const newRefreshToken = await this.jwtService.signAsync(payload, {
      expiresIn: this.JWT_REFRESH_EXPIRES_IN,
      secret: this.JWT_REFRESH_SECRET,
    });

    const newHash = await bcrypt.hash(newRefreshToken, 10);
    await this.userAuthRepository.update(userAuth.id, {
      refreshTokenHash: newHash,
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(userId: number) {
    const userAuth = await this.userAuthRepository.findOne({
      where: { userId },
    });

    if (!userAuth) {
      throw new NotFoundException('UserAuth not found');
    }

    await this.userAuthRepository.update(userAuth.id, {
      refreshTokenHash: '',
    });

    return { success: true };
  }
}
