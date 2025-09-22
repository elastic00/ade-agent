import { Controller, Get, Query, HttpException, HttpStatus } from '@nestjs/common';
import { LoggingService } from './logging.service';
import { Constants } from '../common/constants';
import { Log } from './schemas/log.schema';

@Controller()
export class LoggingController {
  constructor(private readonly loggingService: LoggingService) {}

  @Get(Constants.ERRORS_ROUTE)
  async getErrorLogs(@Query('limit') limit?: string): Promise<Log[]> {
    try {
      const limitNumber = limit ? parseInt(limit, 10) : 1000;
      return await this.loggingService.getErrorLogs(limitNumber);
    } catch (error) {
      throw new HttpException(
        `Failed to retrieve error logs: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(Constants.LOGS_ROUTE)
  async getInfoLogs(@Query('limit') limit?: string): Promise<Log[]> {
    try {
      const limitNumber = limit ? parseInt(limit, 10) : 1000;
      return await this.loggingService.getInfoLogs(limitNumber);
    } catch (error) {
      throw new HttpException(
        `Failed to retrieve info logs: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('all')
  async getAllLogs(@Query('limit') limit?: string): Promise<Log[]> {
    try {
      const limitNumber = limit ? parseInt(limit, 10) : 1000;
      return await this.loggingService.getAllLogs(limitNumber);
    } catch (error) {
      throw new HttpException(
        `Failed to retrieve all logs: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
