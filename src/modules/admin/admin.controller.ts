import { Body, Controller, Post } from '@nestjs/common';
import { AdminService } from './admin.service.js';
import { AdminLoginDto } from './dto/admin-login.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('login')
  login(@Body() dto: AdminLoginDto) {
    return this.adminService.login(dto.username, dto.password);
  }

  @Post('change-password')
  changePassword(@Body() dto: ChangePasswordDto) {
    return this.adminService.changePassword(
      dto.username || 'admin',
      dto.currentPassword,
      dto.newPassword,
    );
  }
}
