import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { AdminAuthGuard, type AdminTokenPayload } from './admin-auth.guard.js';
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

  @UseGuards(AdminAuthGuard)
  @Post('change-password')
  changePassword(
    @Req() req: { admin?: AdminTokenPayload },
    @Body() dto: ChangePasswordDto,
  ) {
    return this.adminService.changePassword(
      req.admin?.sub || dto.username || 'admin',
      dto.currentPassword,
      dto.newPassword,
    );
  }
}
