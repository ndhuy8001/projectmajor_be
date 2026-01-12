import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class AnalyzedReview extends Document {
  @Prop({ required: true })
  author: string;

  @Prop({ type: Number })
  rating?: number;

  @Prop({ required: true, enum: ['positive', 'negative', 'neutral'] })
  overall_sentiment: string;

  @Prop({ required: true, min: 1, max: 5 })
  reliability_score: number;

  @Prop({ required: true })
  reliability_reason: string;

  @Prop({ type: [String], required: true })
  experiences: string[];

  @Prop({ required: true })
  summary: string; // Tiếng Việt
}

export const AnalyzedReviewSchema =
  SchemaFactory.createForClass(AnalyzedReview);
