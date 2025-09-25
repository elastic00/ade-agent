import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cron } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import FormData from 'form-data';

import { Bill, BillDocument } from './schemas/bill.schema';
import { CreateBillDto } from './dto/create-bill.dto';
import { Constants } from '../common/constants';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class BillsService {
  private readonly logger = new Logger(BillsService.name);

  constructor(
    @InjectModel(Bill.name, Constants.DATABASE_CONNECTION)
    private billModel: Model<BillDocument>,
    private configService: ConfigService,
    private authService: AuthService,
  ) { }

  async create(createBillDto: CreateBillDto): Promise<Bill> {
    const createdBill = new this.billModel(createBillDto);
    return createdBill.save();
  }

  async findAll(): Promise<Bill[]> {
    return this.billModel.find().exec();
  }

  async findByBillNumber(billNumber: string): Promise<Bill[]> {
    return this.billModel.find({ billNumber }).exec();
  }

  async markAsPaid(billNumber: string): Promise<Bill | null> {
    return this.billModel.findOneAndUpdate(
      { billNumber },
      { isPaid: true, paidAt: new Date() },
      { new: true },
    ).exec();
  }

  /**
   * Fetch bills from external API using authentication
   */
  async fetchBillsFromExternalApi(subscriptionNumber: string): Promise<any> {
    try {
      this.logger.log(`Fetching bills from external API for subscription: ${subscriptionNumber}`);

      const externalApiUrl = this.configService.get<string>('EXTERNAL_API_URL');

      if (!externalApiUrl) {
        throw new Error('EXTERNAL_API_URL not configured');
      }

      if (!subscriptionNumber || subscriptionNumber.length !== 12) {
        throw new Error('Subscription number is required and must be 12 digits');
      }

      // Get authentication headers
      const authHeaders = await this.authService.getAuthHeaders();

      const response = await axios.get(externalApiUrl, {
        headers: authHeaders,
        params: {
          subscriptionNumber: subscriptionNumber
        }
      });

      this.logger.log(`Successfully fetched bills from external API for subscription: ${subscriptionNumber}`);
      return response.data || {};

    } catch (error) {
      this.logger.error('Error fetching bills from external API', error.stack);
      
      // Clear token if authentication failed
      if (error.response?.status === 401) {
        this.authService.clearToken();
        this.logger.warn('Authentication token cleared due to 401 error');
      }
      
      throw error;
    }
  }

  /**
   * Send daily paid bills report to external API with authentication
   * @returns 
   */
  @Cron(Constants.DAILY_REPORT_CRON)
  async sendDailyPaidBillsReport() {
    try {
      this.logger.log('Starting daily paid bills report job');

      // Get bills paid in the last 24 hours
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const paidBills = await this.billModel.find({
        isPaid: true,
        paidAt: { $gte: yesterday },
      }).exec();

      if (paidBills.length === 0) {
        this.logger.log('No bills paid in the last 24 hours');
        return;
      }

      // Create text content for the file
      let reportContent = 'Paid Bills Report\n';
      reportContent += '=================\n\n';

      paidBills.forEach((bill, index) => {
        reportContent += `${index + 1}. Bill Number: ${bill.billNumber}\n`;
        reportContent += `   Customer: ${bill.customerName}\n`;
        reportContent += `   Amount: ${bill.amount}\n`;
        reportContent += `   Paid At: ${bill.paidAt}\n\n`;
      });

      // Send the file as form data to the external API
      const externalApiUrl = this.configService.get<string>('EXTERNAL_API_URL');

      if (!externalApiUrl) {
        this.logger.warn('EXTERNAL_API_URL not configured, skipping API call');
        return;
      }

      // Get authentication headers
      const authHeaders = await this.authService.getAuthHeaders();

      // Create form data with the text file
      const formData = new FormData();
      const fileName = `paid_bills_${new Date().toISOString().split('T')[0]}.txt`;
      formData.append('file', Buffer.from(reportContent), {
        filename: fileName,
        contentType: 'text/plain',
      });
      formData.append('date', new Date().toISOString());
      formData.append('billCount', paidBills.length.toString());

      // Combine auth headers with form data headers
      const headers = {
        ...authHeaders,
        ...formData.getHeaders(),
      };

      await axios.post(externalApiUrl, formData, {
        headers,
      });

      this.logger.log(`Daily paid bills report sent successfully with authentication. Bills: ${paidBills.length}`);
    } catch (error) {
      this.logger.error('Error sending daily paid bills report', error.stack);
      
      // Clear token if authentication failed
      if (error.response?.status === 401) {
        this.authService.clearToken();
        this.logger.warn('Authentication token cleared due to 401 error');
      }
      
      throw error;
    }
  }

  /**
   * @TEMPORARY
   * text content using json req
   * @returns 
   */
  async sendPaidBillsReportAsText(): Promise<string> {
    try {
      this.logger.log('Starting paid bills report as text function');

      // Get bills paid in the last 24 hours
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const paidBills = await this.billModel.find({
        isPaid: true,
        paidAt: { $gte: yesterday },
      }).exec();

      if (paidBills.length === 0) {
        return 'No bills paid in the last 24 hours';
      }

      // Create text content
      let reportContent = 'Paid Bills Report\n';
      reportContent += '=================\n\n';

      paidBills.forEach((bill, index) => {
        reportContent += `${index + 1}. Bill Number: ${bill.billNumber}\n`;
        reportContent += `   Customer: ${bill.customerName}\n`;
        reportContent += `   Amount: ${bill.amount}\n`;
        reportContent += `   Paid At: ${bill.paidAt}\n\n`;
      });

      this.logger.log(`Paid bills report generated. Bills: ${paidBills.length}`);
      return reportContent;
    } catch (error) {
      this.logger.error('Error generating paid bills report as text', error.stack);
      throw error;
    }
  }
}
