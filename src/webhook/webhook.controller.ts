import { Controller, Post, Body, Headers, HttpException, HttpStatus } from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { Constants } from '../common/constants';

@Controller(Constants.WEBHOOK_ROUTE)
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post('github')
  async handleGitHubWebhook(
    @Body() payload: any,
    @Headers('x-hub-signature') signature: string,
    @Headers('x-github-event') githubEvent: string,
  ): Promise<{ message: string }> {
    try {
      console.log('GitHub Event Type:', githubEvent);
      const result = await this.webhookService.handleGitHubWebhook(payload, signature);
      return { message: result };
    } catch (error) {
      throw new HttpException(
        `Webhook processing failed: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
