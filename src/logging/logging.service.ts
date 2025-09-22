import { Injectable, Logger } from '@nestjs/common';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Log, LogDocument } from './schemas/log.schema';
import { Constants } from '../common/constants';

@Injectable()
export class LoggingService {
  private readonly logger = new Logger(LoggingService.name);

  constructor(
    @InjectModel(Log.name, Constants.DATABASE_CONNECTION) private readonly logModel: Model<LogDocument>,
  ) { }

  async logError(message: string, stack?: string, context?: Record<string, any>): Promise<void> {
    try {
      this.logger.error(message, stack);

      const logEntry = new this.logModel({
        level: 'ERROR',
        message,
        stack,
        context,
      });

      await logEntry.save();
    } catch (error) {
      // Fallback to console logging if database write fails
      this.logger.error(`Failed to log error to database: ${error.message}`, error.stack);
      this.logger.error(`Original error: ${message}`, stack);
    }
  }

  async logInfo(message: string, context?: Record<string, any>): Promise<void> {
    try {
      this.logger.log(message);
      return;

      const logEntry = new this.logModel({
        level: 'INFO',
        message,
        context,
      });

      await logEntry.save();
    } catch (error) {
      // Fallback to console logging if database write fails
      this.logger.error(`Failed to log info to database: ${error.message}`, error.stack);
      this.logger.log(`Original info: ${message}`);
    }
  }

  async getLogs(level?: string, limit: number = 1000): Promise<Log[]> {
    try {
      const query = level ? { level } : {};

      // Get recent logs from database (sorted by creation date descending)
      const logs = await this.logModel
        .find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .exec();

      return logs;
    } catch (error) {
      this.logger.error(`Failed to read logs from database: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getErrorLogs(limit: number = 250): Promise<Log[]> {
    return this.getLogs('ERROR', limit);
  }

  async getInfoLogs(limit: number = 250): Promise<Log[]> {
    return this.getLogs('INFO', limit);
  }

  async getAllLogs(limit: number = 250): Promise<Log[]> {
    return this.getLogs(undefined, limit);
  }
}
