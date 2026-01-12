import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminToursController } from './admin-tours.controller';
import { Tour, TourSchema } from './schemas/tour.schema';
import { ToursController } from './tours.controller';
import { ToursRepository } from './tours.repository';
import { ToursService } from './tours.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Tour.name, schema: TourSchema }]),
  ],
  controllers: [ToursController, AdminToursController],
  providers: [ToursService, ToursRepository],
  exports: [ToursService],
})
export class ToursModule { }
