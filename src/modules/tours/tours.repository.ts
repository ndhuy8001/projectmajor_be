import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { Tour, TourDocument } from './schemas/tour.schema';

@Injectable()
export class ToursRepository {
  constructor(@InjectModel(Tour.name) private tourModel: Model<TourDocument>) {}

  async create(createTourDto: CreateTourDto): Promise<Tour> {
    const createdTour = new this.tourModel(createTourDto);
    return createdTour.save();
  }

  async findAllPaginated(
    page: number = 1,
    limit: number = 10,
  ): Promise<Tour[]> {
    const skip = (page - 1) * limit;
    return this.tourModel.find().skip(skip).limit(limit).exec();
  }

  // Sửa method findWithFilters
  async findWithFilters(
    filters: FilterQuery<Tour>,
    sort?: Record<string, 1 | -1>,
    page: number = 1,
    limit: number = 10,
  ): Promise<Tour[]> {
    const skip = (page - 1) * limit;
    let query = this.tourModel.find(filters);
    if (sort) query = query.sort(sort);
    query = query.skip(skip).limit(limit);
    return query.exec();
  }

  async findAll(): Promise<Tour[]> {
    return this.tourModel.find().exec();
  }

  async findOne(id: string): Promise<Tour | null> {
    return this.tourModel.findById(id).exec();
  }

  async findBySourceId(source_id: string): Promise<Tour | null> {
    return this.tourModel.findOne({ source_id } as FilterQuery<Tour>).exec();
  }

  async update(id: string, updateTourDto: UpdateTourDto): Promise<Tour | null> {
    return this.tourModel
      .findByIdAndUpdate(id, updateTourDto as UpdateQuery<Tour>, { new: true })
      .exec();
  }

  async remove(id: string): Promise<Tour | null> {
    return this.tourModel.findByIdAndDelete(id).exec();
  }

  async searchTours(
    searchQuery: string,
    sort?: Record<string, 1 | -1>,
    page: number = 1,
    limit: number = 12,
  ): Promise<Tour[]> {
    const skip = (page - 1) * limit;
    
    // Build search filter using $or with $regex for case-insensitive search
    const searchFilter: FilterQuery<Tour> = searchQuery
      ? {
          $or: [
            { name: { $regex: searchQuery, $options: 'i' } },
            { description: { $regex: searchQuery, $options: 'i' } },
          ],
        }
      : {};

    let query = this.tourModel.find(searchFilter);
    if (sort) query = query.sort(sort);
    query = query.skip(skip).limit(limit);
    return query.exec();
  }

  async countWithFilters(filters: FilterQuery<Tour>): Promise<number> {
    return this.tourModel.countDocuments(filters).exec();
  }
}
