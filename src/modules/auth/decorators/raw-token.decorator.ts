import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const RawToken = createParamDecorator((_, ctx: ExecutionContext) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return,@typescript-eslint/no-unsafe-member-access,@typescript-eslint/no-unsafe-call
  return ctx.switchToHttp().getRequest().headers['authorization']?.split(' ')[1];
});
