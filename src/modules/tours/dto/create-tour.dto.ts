import {
  IsString,
  IsNumber,
  IsUrl,
  IsOptional,
  IsArray,
} from 'class-validator';

export class CreateTourDto {
  @IsString()
  source_id: string;

  @IsString()
  source: string;

  @IsUrl()
  url: string;

  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsString()
  location: string;

  @IsNumber()
  price: number;

  @IsString()
  currency: string;

  @IsOptional()
  @IsNumber()
  rating_avg?: number;

  @IsOptional()
  @IsNumber()
  rating_count?: number;

  @IsOptional()
  extra?: Record<string, any>;

  @IsOptional()
  @IsArray()
  raw_reviews?: any[];
}
