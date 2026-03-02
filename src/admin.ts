// ============================================================
// admin.ts — AdminService · AdminController · AdminModule
// ============================================================

import {
  Body,
  Controller, Get,
  Injectable,
  Module,
  Param,
  Put,
  Query,
  UseGuards
} from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './auth';
import { JwtAuthGuard, Roles, RolesGuard } from './common';
import { HotelBooking } from './hotels';
import { Order, OrderStatus } from './payment';

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)         private userRepo: Repository<User>,
    @InjectRepository(Order)        private orderRepo: Repository<Order>,
    @InjectRepository(HotelBooking) private hotelBookingRepo: Repository<HotelBooking>,
  ) {}

  async getDashboardStats() {
    const [totalUsers, totalOrders, revenueData, recentOrders] = await Promise.all([
      this.userRepo.count({ where: { role: UserRole.USER } }),
      this.orderRepo.count(),
      this.orderRepo.createQueryBuilder('o')
        .select('SUM(o.grandTotal)','total')
        .where('o.status = :s',{ s: OrderStatus.CONFIRMED })
        .getRawOne(),
      this.orderRepo.find({ relations: ['user'], order: { createdAt: 'DESC' }, take: 10 }),
    ]);
    return { totalUsers, totalOrders, totalRevenue: parseFloat(revenueData?.total||'0'), recentOrders };
  }

  async getAllUsers(page=1, limit=20, role?: UserRole) {
    const where: any = {};
    if (role) where.role = role;
    const [data, total] = await this.userRepo.findAndCount({
      where, order: { createdAt: 'DESC' }, skip: (page-1)*limit, take: limit,
    });
    return { data, total, page, limit };
  }

  async getAllOrders(page=1, limit=20, status?: OrderStatus) {
    const where: any = {};
    if (status) where.status = status;
    const [data, total] = await this.orderRepo.findAndCount({
      where, relations: ['user','payments'], order: { createdAt: 'DESC' }, skip: (page-1)*limit, take: limit,
    });
    return { data, total, page, limit };
  }

  async updateUserRole(id: string, role: UserRole) {
    await this.userRepo.update(id, { role });
    return this.userRepo.findOne({ where: { id } });
  }

  async toggleUserActive(id: string, isActive: boolean) {
    await this.userRepo.update(id, { isActive });
    return { message: `User ${isActive ? 'activated' : 'deactivated'}` };
  }

  async getHotelBookings(page=1, limit=20) {
    const [data, total] = await this.hotelBookingRepo.findAndCount({
      relations: ['hotel','room','user'], order: { createdAt: 'DESC' }, skip: (page-1)*limit, take: limit,
    });
    return { data, total, page, limit };
  }
}

// ── Controller ────────────────────────────────────────────────────────────────
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private svc: AdminService) {}

  @Get('dashboard')                                     dashboard()    { return this.svc.getDashboardStats(); }
  @Get('users')                                         users(@Query('page') p=1, @Query('limit') l=20, @Query('role') r?: UserRole) { return this.svc.getAllUsers(+p,+l,r); }
  @Get('orders')                                        orders(@Query('page') p=1, @Query('limit') l=20, @Query('status') s?: OrderStatus) { return this.svc.getAllOrders(+p,+l,s); }
  @Put('users/:id/role')                                setRole(@Param('id') id: string, @Body('role') role: UserRole) { return this.svc.updateUserRole(id, role); }
  @Put('users/:id/active')                              setActive(@Param('id') id: string, @Body('isActive') isActive: boolean) { return this.svc.toggleUserActive(id, isActive); }
  @Get('bookings/hotels')                               hotelBookings(@Query('page') p=1, @Query('limit') l=20) { return this.svc.getHotelBookings(+p,+l); }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  imports:     [TypeOrmModule.forFeature([User, Order, HotelBooking])],
  controllers: [AdminController],
  providers:   [AdminService],
})
export class AdminModule {}