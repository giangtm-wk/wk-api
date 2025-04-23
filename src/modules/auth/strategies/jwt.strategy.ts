import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtAuthDto } from '../dto/jwt-auth.dto';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(private readonly configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // lấy token từ header
      ignoreExpiration: false, // từ chối token hết hạn
      secretOrKey: configService.get<string>('JWT_SECRET') || 'super-secret', // bí mật dùng để verify
    });
  }

  validate(payload: { sub: string; email: string; roles: string[] }) {
    // payload là object được giải mã từ token (ví dụ: { sub, email })
    // Giá trị trả về từ validate() sẽ gán vào req.user
    return { userId: payload.sub, email: payload.email, roles: payload.roles } as JwtAuthDto;
  }
}
