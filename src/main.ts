import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })); // Use the ValidationPipe globally to enable validation for incoming requests across the entire application, ensuring that any data sent to the server is validated according to the defined DTOs and validation rules before being processed by the controllers and services.
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
