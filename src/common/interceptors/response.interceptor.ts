import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface StandardResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, StandardResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<StandardResponse<T>> {
    const httpContext = context.switchToHttp();
    const response = httpContext.getResponse();

    return next.handle().pipe(
      map((data) => {
        // if service returns a message field
        // use it as the response message
        const message =
          data?.message ?? 'Request successful';

        // remove message from data to avoid duplication
        if (data?.message) {
          const { message: _, ...rest } = data;
          data = Object.keys(rest).length ? rest : null;
        }

        return {
          success: true,
          statusCode: response.statusCode,
          message,
          data: data ?? null,
        };
      }),
    );
  }
}