import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { UserRole } from '@wk/module/users';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';

export const Auth = (...roles: UserRole[]) => {
  return applyDecorators(SetMetadata('roles', roles), UseGuards(JwtAuthGuard, RolesGuard));
};
