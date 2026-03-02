// ============================================================
// vehicles.ts — Vehicle · VehicleBooking entities · Service · Controller · Module
// ============================================================

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  BadRequestException,
  Body,
  Controller, Get,
  Inject,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post, Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Cache } from 'cache-manager';
import dayjs from 'dayjs';
import {
  Column, CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Repository,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from './auth';
import { CurrentUser, JwtAuthGuard, Public, Roles, RolesGuard } from './common';

// ── Enums ─────────────────────────────────────────────────────────────────────
export enum VehicleType { HATCHBACK='hatchback', SEDAN='sedan', SUV='suv', LUXURY='luxury', MINIVAN='minivan', BIKE='bike' }
export enum FuelType    { PETROL='petrol', DIESEL='diesel', ELECTRIC='electric', CNG='cng' }
export enum VehicleBookingStatus { PENDING='pending', CONFIRMED='confirmed', CANCELLED='cancelled', COMPLETED='completed' }

// ── Vehicle Entity ────────────────────────────────────────────────────────────
@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn('uuid')   id: string;
  @Column({ name: 'destination_id', nullable: true }) destinationId: string;
  @Column({ length: 200 }) name: string;
  @Column({ length: 100 }) brand: string;
  @Column({ length: 100 }) model: string;
  @Column({ type: 'enum', enum: VehicleType, default: VehicleType.SEDAN }) type: VehicleType;
  @Column({ type: 'enum', enum: FuelType,    default: FuelType.PETROL })   fuelType: FuelType;
  @Column({ name: 'seating_capacity', default: 5 }) seatingCapacity: number;
  @Column({ name: 'price_per_day', type: 'decimal', precision: 10, scale: 2 }) pricePerDay: number;
  @Column({ name: 'discount_percent', type: 'decimal', precision: 5, scale: 2, default: 0 }) discountPercent: number;
  @Column({ type: 'simple-array', nullable: true }) images: string[];
  @Column({ name: 'cover_image', nullable: true }) coverImage: string;
  @Column({ type: 'simple-array', nullable: true }) features: string[];
  @Column({ name: 'transmission', default: 'manual', length: 20 }) transmission: string;
  @Column({ name: 'year', nullable: true }) year: number;
  @Column({ name: 'min_age', default: 21 }) minAge: number;
  @Column({ name: 'requires_license', default: true }) requiresLicense: boolean;
  @Column({ name: 'supplier_id', nullable: true }) supplierId: string;
  @Column({ name: 'total_units', default: 1 }) totalUnits: number;
  @Column({ name: 'tax_percent', type: 'decimal', precision: 5, scale: 2, default: 18 }) taxPercent: number;
  @Column({ name: 'is_active', default: true }) isActive: boolean;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── VehicleBooking Entity ─────────────────────────────────────────────────────
@Entity('vehicle_bookings')
export class VehicleBooking {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'booking_reference', unique: true, length: 20 }) bookingReference: string;
  @Column({ name: 'user_id' }) userId: string;
  @Column({ name: 'vehicle_id' }) vehicleId: string;
  @ManyToOne(() => Vehicle) @JoinColumn({ name: 'vehicle_id' }) vehicle: Vehicle;
  @Column({ name: 'pickup_date', type: 'datetime' }) pickupDate: Date;
  @Column({ name: 'return_date', type: 'datetime' }) returnDate: Date;
  @Column({ name: 'days' }) days: number;
  @Column({ name: 'price_per_day', type: 'decimal', precision: 10, scale: 2 }) pricePerDay: number;
  @Column({ name: 'subtotal', type: 'decimal', precision: 10, scale: 2 }) subtotal: number;
  @Column({ name: 'tax_amount', type: 'decimal', precision: 10, scale: 2, default: 0 }) taxAmount: number;
  @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 2 }) totalAmount: number;
  @Column({ name: 'pickup_location', nullable: true, length: 500 }) pickupLocation: string;
  @Column({ name: 'return_location', nullable: true, length: 500 }) returnLocation: string;
  @Column({ type: 'enum', enum: VehicleBookingStatus, default: VehicleBookingStatus.PENDING }) status: VehicleBookingStatus;
  @Column({ name: 'order_id', nullable: true }) orderId: string;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)        private repo: Repository<Vehicle>,
    @InjectRepository(VehicleBooking) private bookingRepo: Repository<VehicleBooking>,
    @Inject(CACHE_MANAGER)            private cache: Cache,
  ) {}

  async search(p: { destinationId?:string; pickupDate:string; returnDate:string; type?:VehicleType; minPrice?:number; maxPrice?:number; seats?:number; page?:number; limit?:number }) {
    const { pickupDate, returnDate, type, minPrice, maxPrice, seats, destinationId, page=1, limit=20 } = p;
    const days = dayjs(returnDate).diff(dayjs(pickupDate),'day');
    if (days < 1) throw new BadRequestException('Return must be after pickup');

    const qb = this.repo.createQueryBuilder('v').where('v.isActive = :a',{ a: true });
    if (destinationId) qb.andWhere('v.destinationId = :d',{ d: destinationId });
    if (type)     qb.andWhere('v.type = :t',{ t: type });
    if (minPrice) qb.andWhere('v.pricePerDay >= :min',{ min: minPrice });
    if (maxPrice) qb.andWhere('v.pricePerDay <= :max',{ max: maxPrice });
    if (seats)    qb.andWhere('v.seatingCapacity >= :s',{ s: seats });

    const [vehicles, total] = await qb.orderBy('v.pricePerDay','ASC').skip((page-1)*limit).take(limit).getManyAndCount();

    const enriched = await Promise.all(vehicles.map(async (v) => {
      const booked = await this.bookingRepo.createQueryBuilder('b')
        .where('b.vehicleId = :id',{ id: v.id })
        .andWhere('b.status IN (:...s)',{ s: [VehicleBookingStatus.CONFIRMED, VehicleBookingStatus.PENDING] })
        .andWhere('b.pickupDate < :ret AND b.returnDate > :pick',{ ret: returnDate, pick: pickupDate })
        .getCount();
      const effectivePrice = v.pricePerDay * (1 - v.discountPercent/100);
      const subtotal = effectivePrice * days;
      const taxAmount = subtotal * (v.taxPercent/100);
      return { ...v, isAvailable: v.totalUnits > booked, days, effectivePrice, subtotal, taxAmount, totalAmount: subtotal+taxAmount };
    }));

    return { data: enriched.filter(v => v.isAvailable), total, page, limit, searchParams: { pickupDate, returnDate, days } };
  }

  async findById(id: string) {
    const v = await this.repo.findOne({ where: { id, isActive: true } });
    if (!v) throw new NotFoundException('Vehicle not found');
    return v;
  }

  async checkAvailability(vehicleId: string, pickupDate: string, returnDate: string) {
    const v = await this.findById(vehicleId);
    const days = dayjs(returnDate).diff(dayjs(pickupDate),'day');
    const booked = await this.bookingRepo.createQueryBuilder('b')
      .where('b.vehicleId = :id',{ id: vehicleId })
      .andWhere('b.status IN (:...s)',{ s: [VehicleBookingStatus.CONFIRMED, VehicleBookingStatus.PENDING] })
      .andWhere('b.pickupDate < :ret AND b.returnDate > :pick',{ ret: returnDate, pick: pickupDate })
      .getCount();
    const effectivePrice = v.pricePerDay * (1 - v.discountPercent/100);
    const subtotal  = effectivePrice * days;
    const taxAmount = subtotal * (v.taxPercent/100);
    return { available: v.totalUnits > booked, vehicle: v, days, effectivePrice, subtotal, taxAmount, totalAmount: subtotal+taxAmount };
  }

  async createBooking(data: { userId:string; vehicleId:string; pickupDate:string; returnDate:string; pickupLocation:string; returnLocation?:string; orderId:string }) {
    const avail = await this.checkAvailability(data.vehicleId, data.pickupDate, data.returnDate);
    if (!avail.available) throw new BadRequestException('Vehicle no longer available');
    return this.bookingRepo.save(this.bookingRepo.create({
      bookingReference: 'VHL' + Date.now().toString(36).toUpperCase(),
      userId: data.userId, vehicleId: data.vehicleId,
      pickupDate: new Date(data.pickupDate), returnDate: new Date(data.returnDate),
      days: avail.days, pricePerDay: avail.effectivePrice,
      subtotal: avail.subtotal, taxAmount: avail.taxAmount, totalAmount: avail.totalAmount,
      pickupLocation: data.pickupLocation, returnLocation: data.returnLocation || data.pickupLocation,
      orderId: data.orderId, status: VehicleBookingStatus.CONFIRMED,
    }));
  }

  async getUserBookings(userId: string, page=1, limit=10) {
    const [data, total] = await this.bookingRepo.findAndCount({
      where: { userId }, relations: ['vehicle'],
      order: { createdAt: 'DESC' }, skip: (page-1)*limit, take: limit,
    });
    return { data, total, page, limit };
  }

  async create(dto: Partial<Vehicle>) { return this.repo.save(this.repo.create(dto)); }
  async update(id: string, dto: Partial<Vehicle>) { await this.repo.update(id, dto); return this.findById(id); }
}

// ── Controller ────────────────────────────────────────────────────────────────
@Controller('vehicles')
export class VehiclesController {
  constructor(private svc: VehiclesService) {}

  @Public() @Get('search')
  search(@Query() q: any) {
    return this.svc.search({ destinationId: q.destinationId, pickupDate: q.pickupDate, returnDate: q.returnDate,
      type: q.type, minPrice: q.minPrice?+q.minPrice:undefined, maxPrice: q.maxPrice?+q.maxPrice:undefined,
      seats: q.seats?+q.seats:undefined, page: +q.page||1, limit: +q.limit||20 });
  }
  @Public() @Get(':id')              findById(@Param('id') id: string)         { return this.svc.findById(id); }
  @Public() @Get(':id/availability') avail(@Param('id') id: string, @Query('pickupDate') pd: string, @Query('returnDate') rd: string) { return this.svc.checkAvailability(id, pd, rd); }
  @UseGuards(JwtAuthGuard) @Get('bookings/my') myBookings(@CurrentUser('id') uid: string, @Query('page') p=1, @Query('limit') l=10) { return this.svc.getUserBookings(uid,+p,+l); }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @Post()      create(@Body() dto: any)                      { return this.svc.create(dto); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @Put(':id')  update(@Param('id') id: string, @Body() dto: any) { return this.svc.update(id, dto); }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  imports:     [TypeOrmModule.forFeature([Vehicle, VehicleBooking])],
  controllers: [VehiclesController],
  providers:   [VehiclesService],
  exports:     [VehiclesService],
})
export class VehiclesModule {}