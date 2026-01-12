// src/common/pipes/validation.pipe.ts
import {
  BadRequestException,
  Injectable,
  ValidationPipe as NestValidationPipe,
  ValidationError,
} from '@nestjs/common';

interface ValidationErrorResponse {
  field: string;
  errors: string[];
}

@Injectable()
export class ValidationPipe extends NestValidationPipe {
  constructor() {
    super({
      whitelist: true, // loại bỏ các field không có trong DTO
      forbidNonWhitelisted: true, // báo lỗi nếu có field lạ
      transform: true, // tự động transform sang DTO class
      transformOptions: {
        enableImplicitConversion: true, // hỗ trợ chuyển đổi ngầm (string -> number, boolean...)
      },
      exceptionFactory: (validationErrors: ValidationError[] = []) => {
        const formatted: ValidationErrorResponse[] = validationErrors.map(
          (err: ValidationError) => ({
            field: err.property,
            errors: err.constraints
              ? Object.values(err.constraints)
              : ['Invalid value'],
          }),
        );
        return new BadRequestException({
          message: 'Validation failed',
          errors: formatted,
        });
      },
    });
  }
}
