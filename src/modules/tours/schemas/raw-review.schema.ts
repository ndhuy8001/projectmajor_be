import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false }) // Không tạo _id riêng cho sub-document
export class RawReview extends Document {
  @Prop({ required: true })
  author: string;

  @Prop({ type: Number })
  rating?: number;

  @Prop({ required: true })
  comment: string;
}

export const RawReviewSchema = SchemaFactory.createForClass(RawReview);
