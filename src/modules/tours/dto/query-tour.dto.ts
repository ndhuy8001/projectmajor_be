import { IsOptional, IsString, IsNumber, Min } from 'class-validator';
import { PaginationQueryDto } from './pagination-query.dto';
import { Type } from 'class-transformer';

export class QueryTourDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_price?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_price?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  min_rating?: number;
}
