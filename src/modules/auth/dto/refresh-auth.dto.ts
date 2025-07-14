export class RefreshAuthDto {
  sub: string;
  email: string;
  roles: string[];
  refreshToken: string;
}
