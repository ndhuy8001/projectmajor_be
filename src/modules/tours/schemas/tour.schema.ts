import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { RawReview, RawReviewSchema } from './raw-review.schema';
import { AnalyzedReview, AnalyzedReviewSchema } from './analyzed-review.schema';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class Tour extends Document {
  @Prop({ required: true, unique: true })
  source_id: string; // e.g., "811551" – unique identifier từ nguồn

  @Prop({ required: true })
  source: string; // e.g., "getyourguide"

  @Prop({ required: true })
  url: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  location: string;

  @Prop({ required: true, type: Number })
  price: number;

  @Prop({ required: true })
  currency: string;

  @Prop({ type: Number })
  rating_avg?: number;

  @Prop({ type: Number })
  rating_count?: number;

  @Prop({ type: {}, default: {} }) // Linh hoạt cho data thêm sau
  extra: Record<string, any>;

  // Embedding raw reviews
  @Prop({ type: [RawReviewSchema], default: [] })
  raw_reviews: RawReview[];

  // AI Aggregated fields (pre-computed cho query nhanh)
  @Prop({ type: Number, min: 0 })
  analyzed_count?: number;

  @Prop({ type: Number, min: 1, max: 5 })
  avg_reliability_score?: number;

  @Prop({ type: Map, of: Number, default: {} }) // e.g., { positive: 20, negative: 2 }
  sentiment_distribution?: Map<string, number>;

  @Prop({ type: [String], default: [] })
  top_experiences?: string[]; // Top 5-10 phổ biến nhất

  // Embedding analyzed reviews (chi tiết từng review)
  @Prop({ type: [AnalyzedReviewSchema], default: [] })
  analyzed_reviews: AnalyzedReview[];
}

export const TourSchema = SchemaFactory.createForClass(Tour);
export type TourDocument = HydratedDocument<Tour>;
