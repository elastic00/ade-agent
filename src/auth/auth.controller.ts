import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<{ access_token: string; message: string }> {
    try {
      const token = await this.authService.authenticate(loginDto);
      return {
        access_token: token,
        message: 'Authentication successful',
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Authentication failed: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('logout')
  async logout(): Promise<{ message: string }> {
    try {
      this.authService.clearToken();
      return { message: 'Logged out successfully' };
    } catch (error) {
      throw new HttpException(
        `Logout failed: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('token')
  async getToken(): Promise<{ access_token: string; message: string }> {
    try {
      const token = await this.authService.getToken();
      return {
        access_token: token,
        message: 'Token retrieved successfully',
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to get token: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
