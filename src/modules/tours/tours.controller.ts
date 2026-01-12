import {
  Controller,
  Get,
  Param,
  Query,
  ValidationPipe
} from '@nestjs/common';
import { PaginationQueryDto } from './dto/pagination-query.dto';
import { QueryTourDto } from './dto/query-tour.dto';
import { SearchTourDto } from './dto/search-tour.dto';
import { ToursService } from './tours.service';

@Controller('tours')
export class ToursController {
  constructor(private readonly toursService: ToursService) { }

  @Get()
  findAll(@Query(ValidationPipe) query: PaginationQueryDto) {
    return this.toursService.findAll(query);
  }

  @Get('search')
  search(@Query(ValidationPipe) query: SearchTourDto) {
    return this.toursService.search(query);
  }

  @Get('recommended')
  findRecommended(@Query(ValidationPipe) query: QueryTourDto) {
    return this.toursService.findRecommended(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.toursService.findOne(id);
  }
}
