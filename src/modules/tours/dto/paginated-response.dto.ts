import { Tour } from '../schemas/tour.schema';

export class PaginatedTourResponseDto {
  data: Tour[];

  pagination: {
    currentPage: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
