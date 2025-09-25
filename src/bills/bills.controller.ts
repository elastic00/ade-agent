import { Controller, Get, Post, Body, Param, Patch, HttpException, HttpStatus, Query } from '@nestjs/common';
import { BillsService } from './bills.service';
import { CreateBillDto } from './dto/create-bill.dto';
import { Bill } from './schemas/bill.schema';
import { Constants } from '../common/constants';

@Controller(Constants.BILLS_ROUTE)
export class BillsController {
  constructor(private readonly billsService: BillsService) {}

  @Post()
  async create(@Body() createBillDto: CreateBillDto): Promise<Bill> {
    try {
      return await this.billsService.create(createBillDto);
    } catch (error) {
      throw new HttpException(
        `Failed to create bill: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get()
  async findAll(): Promise<Bill[]> {
    try {
      return await this.billsService.findAll();
    } catch (error) {
      throw new HttpException(
        `Failed to fetch bills: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('external')
  async fetchFromExternalApi(@Query('subscriptionNumber') subscriptionNumber: string): Promise<{ message: string; data: any }> {
    try {
      if (!subscriptionNumber) {
        throw new HttpException(
          'Subscription number is required',
          HttpStatus.BAD_REQUEST,
        );
      }

      const externalBills = await this.billsService.fetchBillsFromExternalApi(subscriptionNumber);
      return {
        message: 'Bills fetched successfully from external API',
        data: externalBills,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to fetch bills from external API: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('number/:billNumber')
  async findByBillNumber(@Param('billNumber') billNumber: string): Promise<Bill[]> {
    try {
      const bills = await this.billsService.findByBillNumber(billNumber);
      if (bills.length === 0) {
        throw new HttpException(
          `No bills found with bill number: ${billNumber}`,
          HttpStatus.NOT_FOUND,
        );
      }
      return bills;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to fetch bills by bill number: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Patch('number/:billNumber/mark-paid')
  async markAsPaid(@Param('billNumber') billNumber: string): Promise<Bill> {
    try {
      const updatedBill = await this.billsService.markAsPaid(billNumber);
      if (!updatedBill) {
        throw new HttpException(
          `Bill with number ${billNumber} not found`,
          HttpStatus.NOT_FOUND,
        );
      }
      return updatedBill;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to mark bill as paid: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
