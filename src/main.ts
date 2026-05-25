import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { GlobalExceptionFilter } from './common/filters/global-execution.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Exception filter first — catches errors from everything below
  app.useGlobalFilters(new GlobalExceptionFilter());

  // 2. Validation pipe — validates incoming requests
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // 3. Response interceptor — wraps successful responses
  app.useGlobalInterceptors(new ResponseInterceptor());

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();