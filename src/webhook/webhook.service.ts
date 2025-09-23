import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as crypto from 'crypto';
import { LoggingService } from '../logging/logging.service';
import { Constants } from '../common/constants';

const execAsync = promisify(exec);

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);
  private readonly webhookSecret: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly loggingService: LoggingService,
  ) {
    this.webhookSecret = this.configService.get<string>('WEBHOOK_SECRET') || Constants.WEBHOOK_SECRET;
  }

  verifySignature(payload: string, signature: string): boolean {
    if (!signature) {
      return false;
    }

    const hmac = crypto.createHmac('sha1', this.webhookSecret);
    const digest = 'sha1=' + hmac.update(payload).digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(digest),
      Buffer.from(signature),
    );
  }

  async handleGitHubWebhook(payload: any, signature: string): Promise<string> {
    try {
      // Verify the webhook signature
      const payloadString = JSON.stringify(payload);
      const isValid = this.verifySignature(payloadString, signature);

      if (!isValid) {
        const errorMessage = 'Invalid webhook signature';
        this.loggingService.logError(errorMessage);
        throw new Error(errorMessage);
      }
      
      if (payload.zen) {
        return 'Ping received - webhook is active';
      }

      if (payload.hook && payload.hook.active === false) {
        return 'Hook created successfully';
      }

      if (!payload.ref) {
        return 'Ignoring non-push event';
      }

      if (payload.ref !== 'refs/heads/main' && payload.ref !== 'refs/heads/master') {
        return `Ignoring push to ${payload.ref}`;
      }

      // Log the webhook event
      this.loggingService.logInfo(`Received GitHub push event: ${payload.repository.full_name} - ${payload.after?.substring(0, 7) || 'unknown commit'}`);

      // Execute the deployment script
      this.deployChanges();
      return 'Deployment successful';
    } catch (error) {
      const errorMessage = `Error handling GitHub webhook: ${error.message}`;
      this.loggingService.logError(errorMessage, error.stack);
      throw error;
    }
  }

  private async deployChanges(): Promise<void> {
    try {
      // Pull the latest changes
      this.loggingService.logInfo('Pulling latest changes from repository');
      const { stdout: pullOutput } = await execAsync('git pull');
      this.loggingService.logInfo(`Git pull output: ${pullOutput}`);

      // Install dependencies if package.json changed
      this.loggingService.logInfo('Installing dependencies');
      const { stdout: npmOutput } = await execAsync('npm install');
      this.loggingService.logInfo(`npm install output: ${npmOutput}`);

      // Build the application
      this.loggingService.logInfo('Building application');
      const { stdout: buildOutput } = await execAsync('npm run build');
      this.loggingService.logInfo(`Build output: ${buildOutput}`);

      // Restart the application with PM2
      this.loggingService.logInfo('Restarting application with PM2');
      const { stdout: pm2Output } = await execAsync('npx pm2 restart ade-agent || npx pm2 start dist/main.js --name ade-agent');
      this.loggingService.logInfo(`PM2 restart output: ${pm2Output}`);

      this.loggingService.logInfo('Deployment completed successfully');
    } catch (error) {
      this.loggingService.logError(`Deployment failed: ${error.message}`, error.stack);
      throw error;
    }
  }
}
