// ============================================================
// common.ts — Filters · Interceptors · Middleware · Guards · Decorators
// ============================================================

import {
  ArgumentsHost,
  CallHandler,
  CanActivate,
  Catch,
  createParamDecorator,
  ExceptionFilter,
  ExecutionContext,
  ForbiddenException,
  HttpException, HttpStatus,
  Injectable,
  Logger,
  NestInterceptor,
  NestMiddleware,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { NextFunction, Request, Response } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { UserRole } from './auth';

// ── HTTP Exception Filter ────────────────────────────────────────────────────
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx   = host.switchToHttp();
    const res   = ctx.getResponse<Response>();
    const req   = ctx.getRequest<Request>();
    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const message =
      exception instanceof HttpException ? exception.getResponse() : 'Internal server error';

    if (status >= 500) {
      this.logger.error(`${req.method} ${req.url} ${status}`,
        exception instanceof Error ? exception.stack : String(exception));
    } else {
      this.logger.warn(`${req.method} ${req.url} ${status}`);
    }

    res.status(status).json({
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: req.url,
      method: req.method,
      message: typeof message === 'object' && 'message' in (message as any)
        ? (message as any).message
        : message,
    });
  }
}

// ── Response Interceptor ─────────────────────────────────────────────────────
@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, any> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const res = context.switchToHttp().getResponse();
    return next.handle().pipe(
      map((data) => ({
        success: true,
        statusCode: res.statusCode,
        message: data?.message || 'Request successful',
        data: data?.data !== undefined ? data.data : data,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}

// ── Logging Middleware ───────────────────────────────────────────────────────
@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const { method, originalUrl, ip } = req;
    const ua = req.get('user-agent') || '';
    const start = Date.now();
    res.on('finish', () => {
      this.logger.log(`${method} ${originalUrl} ${res.statusCode} ${Date.now() - start}ms - ${ip} ${ua}`);
    });
    next();
  }
}

// ── Decorators ───────────────────────────────────────────────────────────────
export const IS_PUBLIC_KEY = 'isPublic';
export const Public       = () => SetMetadata(IS_PUBLIC_KEY, true);
export const ROLES_KEY    = 'roles';
export const Roles        = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
export const CurrentUser  = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const user = ctx.switchToHttp().getRequest().user;
    return data ? user?.[data] : user;
  },
);

// ── JWT Auth Guard ────────────────────────────────────────────────────────────
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) { super(); }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(), context.getClass(),
    ]);
    if (isPublic) return true;
    return super.canActivate(context);
  }

  handleRequest(err, user) {
    if (err || !user) throw err || new UnauthorizedException('Invalid or expired token');
    return user;
  }
}

// ── Roles Guard ───────────────────────────────────────────────────────────────
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(), context.getClass(),
    ]);
    if (!required?.length) return true;
    const { user } = context.switchToHttp().getRequest();
    if (!required.some((r) => user?.role === r)) {
      throw new ForbiddenException('Insufficient permissions');
    }
    return true;
  }
}