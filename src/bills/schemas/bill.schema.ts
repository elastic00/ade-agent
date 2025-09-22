import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Constants } from '../../common/constants';

export type BillDocument = Bill & Document;

@Schema({
  collection: Constants.BILL_COLLECTION,
  timestamps: true,
})
export class Bill {
  @Prop({ required: true, index: true })
  billNumber: string;

  @Prop({ required: true })
  customerName: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ default: false })
  isPaid: boolean;

  @Prop()
  paidAt?: Date;

  @Prop({ type: Object })
  metadata?: Record<string, any>;
}

export const BillSchema = SchemaFactory.createForClass(Bill);
