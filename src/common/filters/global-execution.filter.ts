import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    // ── Handle NestJS HTTP exceptions ──────────────────────
    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      // exceptionResponse can be string or object
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const res = exceptionResponse as any;
        // class-validator returns array of messages
        message = Array.isArray(res.message)
          ? res.message.join(', ')
          : res.message ?? message;
      }
    }

    // ── Handle Prisma known errors ─────────────────────────
    else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      switch (exception.code) {
        case 'P2002':
          // unique constraint violation
          statusCode = HttpStatus.CONFLICT;
          message = 'A record with this value already exists';
          break;
        case 'P2025':
          // record not found
          statusCode = HttpStatus.NOT_FOUND;
          message = 'Record not found';
          break;
        case 'P2003':
          // foreign key constraint failed
          statusCode = HttpStatus.BAD_REQUEST;
          message = 'Related record not found';
          break;
        default:
          statusCode = HttpStatus.BAD_REQUEST;
          message = 'Database error occurred';
      }
    }

    // ── Handle Prisma validation errors ───────────────────
    else if (
      exception instanceof Prisma.PrismaClientValidationError
    ) {
      statusCode = HttpStatus.BAD_REQUEST;
      message = 'Invalid data provided';
    }

    // ── Handle unknown errors ──────────────────────────────
    else {
      // log unexpected errors for debugging
      this.logger.error(
        `Unexpected error on ${request.method} ${request.url}`,
        exception instanceof Error ? exception.stack : exception,
      );
    }

    response.status(statusCode).json({
      success: false,
      statusCode,
      message,
      data: null,
    });
  }
}