export const Constants = {
  // Database
  DATABASE_CONNECTION: 'DATABASE_CONNECTION',
  BILL_MODEL: 'BILL_MODEL',
  
  // Collections
  BILL_COLLECTION: 'bills',
  LOG_COLLECTION: 'logs',
  
  // Cron Jobs
  DAILY_REPORT_CRON: process.env.CRON_TIME_DAILY_REPORT || '0 21 * * *', // Default: 9 PM UTC+1
  
  // Paths
  LOG_DIRECTORY: process.env.LOG_DIRECTORY || './logs',
  ERROR_LOG_FILE: 'error.log',
  APPLICATION_LOG_FILE: 'application.log',
  
  // Time
  LOG_RETENTION_DAYS: parseInt(process.env.LOG_RETENTION_DAYS || '7', 10),
  
  // External API
  EXTERNAL_API_URL: process.env.EXTERNAL_API_URL || 'https://example.com/api/bills',
  EXTERNAL_API_AUTH_URL: process.env.EXTERNAL_API_AUTH_URL || 'https://example.com/api/auth',
  EXTERNAL_API_USERNAME: process.env.EXTERNAL_API_USERNAME,
  EXTERNAL_API_PASSWORD: process.env.EXTERNAL_API_PASSWORD,
  EXTERNAL_API_CLIENT_ID: process.env.EXTERNAL_API_CLIENT_ID,
  EXTERNAL_API_CLIENT_SECRET: process.env.EXTERNAL_API_CLIENT_SECRET,
  
  // Webhook
  WEBHOOK_SECRET: process.env.WEBHOOK_SECRET || 'default_webhook_secret',
  
  // Routes
  API_PREFIX: 'api',
  BILLS_ROUTE: 'bills',
  LOGS_ROUTE: 'logs',
  ERRORS_ROUTE: 'errors',
  WEBHOOK_ROUTE: 'webhook',
};
