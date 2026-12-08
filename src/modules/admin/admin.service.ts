import {
  Injectable,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { signAdminToken } from './admin-auth.guard.js';
import { Admin, type AdminDocument } from './schemas/admin.schema.js';

@Injectable()
export class AdminService implements OnModuleInit {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectModel(Admin.name) private readonly adminModel: Model<AdminDocument>,
  ) {}

  async onModuleInit() {
    try {
      const existing = await this.adminModel.findOne({ username: 'admin' }).exec();
      if (!existing) {
        const passwordHash = await bcrypt.hash('admin', 10);
        await this.adminModel.create({ username: 'admin', passwordHash });
        this.logger.log('Seeded default admin user (username: admin)');
      }
    } catch (error) {
      this.logger.error(
        'Failed to seed default admin user',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  async login(username: string, password: string) {
    const admin = await this.adminModel
      .findOne({ username: username.trim() })
      .exec();

    if (!admin) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid username or password');
    }

    return {
      ok: true,
      username: admin.username,
      token: signAdminToken(admin.username),
    };
  }

  async changePassword(
    username: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const admin = await this.adminModel
      .findOne({ username: username.trim() })
      .exec();

    if (!admin) {
      throw new UnauthorizedException('Admin account not found');
    }

    const valid = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 10);
    await admin.save();

    return { ok: true, message: 'Password updated successfully' };
  }
}
