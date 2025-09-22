import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LoggingService } from './logging.service';
import { LoggingController } from './logging.controller';
import { Log, LogSchema } from './schemas/log.schema';
import { Constants } from '../common/constants';

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: Log.name, schema: LogSchema, collection: Constants.LOG_COLLECTION },
      ],
      Constants.DATABASE_CONNECTION,
    ),
  ],
  controllers: [LoggingController],
  providers: [LoggingService],
  exports: [LoggingService],
})
export class LoggingModule {}
