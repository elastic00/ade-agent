import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { LoginDto } from './dto/login.dto';
import { AuthResponse, AuthConfig } from './interfaces/auth-response.interface';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private token: string | null = null;
  private tokenExpiry: Date | null = null;

  constructor(private configService: ConfigService) {}

  /**
   * Authenticate with external API and get bearer token
   */
  async authenticate(loginDto?: LoginDto): Promise<string> {
    try {
      // Use provided credentials or fallback to environment variables
      const username = loginDto?.username || this.configService.get<string>('EXTERNAL_API_USERNAME');
      const password = loginDto?.password || this.configService.get<string>('EXTERNAL_API_PASSWORD');
      const authUrl = this.configService.get<string>('EXTERNAL_API_AUTH_URL');

      if (!username || !password) {
        throw new HttpException(
          'Authentication credentials not provided',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (!authUrl) {
        throw new HttpException(
          'External API authentication URL not configured',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      // Check if we have a valid token already
      if (this.isTokenValid()) {
        this.logger.log('Using cached authentication token');
        return this.token!;
      }

      this.logger.log('Authenticating with external API');

      const response = await axios.post<AuthResponse>(authUrl, {
        username,
        password,
        grant_type: 'password',
        client_id: this.configService.get<string>('EXTERNAL_API_CLIENT_ID'),
        client_secret: this.configService.get<string>('EXTERNAL_API_CLIENT_SECRET'),
      }, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      if (!response.data.access_token) {
        throw new HttpException(
          'Authentication failed: No access token received',
          HttpStatus.UNAUTHORIZED,
        );
      }

      // Cache the token
      this.token = response.data.access_token;
      this.tokenExpiry = new Date(Date.now() + (response.data.expires_in * 1000));

      this.logger.log('Authentication successful');
      return this.token;

    } catch (error) {
      this.logger.error('Authentication failed', error.stack);
      
      if (error.response?.status === 401) {
        throw new HttpException(
          'Invalid credentials provided',
          HttpStatus.UNAUTHORIZED,
        );
      } else if (error.response?.status) {
        throw new HttpException(
          `Authentication failed: ${error.response.data?.message || error.response.statusText}`,
          error.response.status,
        );
      } else {
        throw new HttpException(
          `Authentication failed: ${error.message}`,
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    }
  }

  /**
   * Get current authentication token (refreshes if expired)
   */
  async getToken(): Promise<string> {
    if (!this.isTokenValid()) {
      this.logger.log('Token expired or invalid, re-authenticating');
      return await this.authenticate();
    }
    return this.token!;
  }

  /**
   * Check if the current token is still valid
   */
  private isTokenValid(): boolean {
    if (!this.token || !this.tokenExpiry) {
      return false;
    }
    return new Date() < this.tokenExpiry;
  }

  /**
   * Clear cached token (force re-authentication)
   */
  clearToken(): void {
    this.token = null;
    this.tokenExpiry = null;
    this.logger.log('Authentication token cleared');
  }

  /**
   * Get authentication headers for API calls
   */
  async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await this.getToken();
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }
}
