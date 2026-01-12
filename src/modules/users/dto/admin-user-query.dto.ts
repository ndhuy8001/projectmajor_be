import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../tours/dto/pagination-query.dto';

export class AdminUserQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsEnum(['username', 'email', 'createdAt'])
  sortBy?: 'username' | 'email' | 'createdAt';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}
