import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type LogDocument = Log & Document;

@Schema({
  collection: 'logs',
  capped: { size: 10485760, max: 10000 }, // 10MB capped collection, max 10,000 documents
  timestamps: true,
})
export class Log {
  @Prop({ 
    required: true,
    enum: ['ERROR', 'INFO'],
    default: 'INFO'
  })
  level: string;

  @Prop({ required: true })
  message: string;

  @Prop()
  stack?: string;

  @Prop({ type: Object })
  context?: Record<string, any>;
}

export const LogSchema = SchemaFactory.createForClass(Log);
