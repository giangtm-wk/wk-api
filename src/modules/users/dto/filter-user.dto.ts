import { IsEnum, IsOptional } from 'class-validator';
import { UserStatus } from '../enum/user-status.enum';

export class FilterUserDto {
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;
}
