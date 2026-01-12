import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FilterQuery } from 'mongoose';
import { createVietnameseRegex } from '../../common/utils/vietnamese.util';
import { CreateTourDto } from './dto/create-tour.dto';
import { PaginatedTourResponseDto } from './dto/paginated-response.dto';
import { PaginationQueryDto } from './dto/pagination-query.dto';
import { QueryTourDto } from './dto/query-tour.dto';
import { SearchTourDto } from './dto/search-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { Tour } from './schemas/tour.schema';
import { ToursRepository } from './tours.repository';

@Injectable()
export class ToursService {
  constructor(private readonly toursRepository: ToursRepository) { }

  async create(createTourDto: CreateTourDto): Promise<Tour> {
    const existing = await this.toursRepository.findBySourceId(
      createTourDto.source_id,
    );
    if (existing) {
      throw new ConflictException('Tour with this source_id already exists');
    }
    return this.toursRepository.create(createTourDto);
  }

  async findAll(query: PaginationQueryDto): Promise<PaginatedTourResponseDto> {
    const { page = 1, limit = 12 } = query;
    // const skip = (page - 1) * limit;

    const [tours, total] = await Promise.all([
      this.toursRepository.findAllPaginated(page, limit),
      this.toursRepository.countWithFilters({}), // đếm tất cả
    ]);

    return {
      data: tours,
      pagination: {
        currentPage: page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findRecommended(
    query: QueryTourDto,
  ): Promise<PaginatedTourResponseDto> {
    const { page = 1, limit = 12 } = query;

    const filters: FilterQuery<Tour> = {};

    if (query.location && query.location.trim() !== '') {
      const flexibleLocation = createVietnameseRegex(query.location.trim());
      filters.location = { $regex: flexibleLocation, $options: 'i' };
    }

    if (query.min_price !== undefined || query.max_price !== undefined) {
      const priceFilter: { $gte?: number; $lte?: number } = {};
      if (query.min_price !== undefined) priceFilter.$gte = query.min_price;
      if (query.max_price !== undefined) priceFilter.$lte = query.max_price;
      if (Object.keys(priceFilter).length > 0) {
        filters.price = priceFilter;
      }
    }

    if (query.min_rating !== undefined) {
      filters.rating_avg = { $gte: query.min_rating };
    }

    const sort: Record<string, -1> = {
      avg_reliability_score: -1,
      rating_avg: -1,
    };

    const [tours, total] = await Promise.all([
      this.toursRepository.findWithFilters(filters, sort, page, limit),
      this.toursRepository.countWithFilters(filters), // đếm theo filter hiện tại
    ]);

    return {
      data: tours,
      pagination: {
        currentPage: page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async search(query: SearchTourDto): Promise<PaginatedTourResponseDto> {
    const { page = 1, limit = 12, q = '', sortBy, sortOrder = 'desc' } = query;

    // Build sort object
    const sort: Record<string, 1 | -1> = {};
    if (sortBy) {
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    } else {
      // Default sort by avg_reliability_score descending
      sort.avg_reliability_score = -1;
    }

    const searchFilter: FilterQuery<Tour> = {};
    const conditions: any[] = [];

    if (q && q.trim() !== '') {
      const flexibleQ = createVietnameseRegex(q.trim());
      conditions.push({
        $or: [
          { name: { $regex: flexibleQ, $options: 'i' } },
          { description: { $regex: flexibleQ, $options: 'i' } },
        ],
      });
    }

    if (query.location && query.location.trim() !== '') {
      const flexibleLocation = createVietnameseRegex(query.location.trim());
      conditions.push({
        location: { $regex: flexibleLocation, $options: 'i' },
      });
    }

    if (conditions.length > 0) {
      searchFilter.$and = conditions;
    }

    const [tours, total] = await Promise.all([
      this.toursRepository.findWithFilters(searchFilter, sort, page, limit),
      this.toursRepository.countWithFilters(searchFilter),
    ]);

    return {
      data: tours,
      pagination: {
        currentPage: page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Tour> {
    const tour = await this.toursRepository.findOne(id);
    if (!tour) {
      throw new NotFoundException('Tour not found');
    }
    return tour;
  }

  async update(id: string, updateTourDto: UpdateTourDto): Promise<Tour> {
    const updated = await this.toursRepository.update(id, updateTourDto);
    if (!updated) {
      throw new NotFoundException('Tour not found');
    }
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.toursRepository.remove(id);
    if (!deleted) {
      throw new NotFoundException('Tour not found');
    }
    return { message: 'Tour deleted successfully' };
  }
}
