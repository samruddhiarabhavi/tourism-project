// ============================================================
// driver-cars.ts — DriverCar · DriverCarBooking entities · Service · Controller · Module
// ============================================================

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  Body,
  Controller, Get,
  Inject,
  Injectable,
  Logger,
  Module,
  NotFoundException,
  Param,
  Post, Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Cache } from 'cache-manager';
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
import { MapsService } from './config';

// ── Enums ─────────────────────────────────────────────────────────────────────
export enum DriverCarType { HATCHBACK='hatchback', SEDAN='sedan', SUV='suv', TEMPO_TRAVELLER='tempo_traveller', LUXURY='luxury', BUS='bus' }
export enum DriverCarBookingStatus { PENDING='pending', CONFIRMED='confirmed', CANCELLED='cancelled', COMPLETED='completed' }

// ── DriverCar Entity ──────────────────────────────────────────────────────────
@Entity('driver_cars')
export class DriverCar {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'destination_id', nullable: true }) destinationId: string;
  @Column({ length: 200 }) name: string;
  @Column({ length: 100 }) brand: string;
  @Column({ type: 'enum', enum: DriverCarType, default: DriverCarType.SEDAN }) type: DriverCarType;
  @Column({ name: 'seating_capacity', default: 4 }) seatingCapacity: number;
  @Column({ name: 'base_fare', type: 'decimal', precision: 10, scale: 2 }) baseFare: number;
  @Column({ name: 'per_km_price', type: 'decimal', precision: 8, scale: 2 }) perKmPrice: number;
  @Column({ name: 'min_km_per_day', default: 250 }) minKmPerDay: number;
  @Column({ name: 'driver_allowance_per_day', type: 'decimal', precision: 8, scale: 2, default: 250 }) driverAllowancePerDay: number;
  @Column({ name: 'night_allowance', type: 'decimal', precision: 8, scale: 2, default: 300 }) nightAllowance: number;
  @Column({ type: 'simple-array', nullable: true }) images: string[];
  @Column({ name: 'cover_image', nullable: true }) coverImage: string;
  @Column({ name: 'is_active', default: true }) isActive: boolean;
  @Column({ name: 'supplier_id', nullable: true }) supplierId: string;
  @Column({ name: 'tax_percent', type: 'decimal', precision: 5, scale: 2, default: 5 }) taxPercent: number;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── DriverCarBooking Entity ───────────────────────────────────────────────────
@Entity('driver_car_bookings')
export class DriverCarBooking {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'booking_reference', unique: true, length: 20 }) bookingReference: string;
  @Column({ name: 'user_id' }) userId: string;
  @Column({ name: 'driver_car_id' }) driverCarId: string;
  @ManyToOne(() => DriverCar) @JoinColumn({ name: 'driver_car_id' }) driverCar: DriverCar;
  @Column({ name: 'trip_date', type: 'date' }) tripDate: Date;
  @Column({ name: 'trip_days', default: 1 }) tripDays: number;
  @Column({ name: 'pickup_location', length: 500 }) pickupLocation: string;
  @Column({ name: 'stops', type: 'simple-json', nullable: true }) stops: any[];
  @Column({ name: 'drop_location', nullable: true, length: 500 }) dropLocation: string;
  @Column({ name: 'estimated_km', type: 'decimal', precision: 8, scale: 2 }) estimatedKm: number;
  @Column({ name: 'actual_km', type: 'decimal', precision: 8, scale: 2, nullable: true }) actualKm: number;
  @Column({ name: 'base_fare', type: 'decimal', precision: 10, scale: 2 }) baseFare: number;
  @Column({ name: 'km_charge', type: 'decimal', precision: 10, scale: 2 }) kmCharge: number;
  @Column({ name: 'driver_allowance', type: 'decimal', precision: 10, scale: 2, default: 0 }) driverAllowance: number;
  @Column({ name: 'subtotal', type: 'decimal', precision: 10, scale: 2 }) subtotal: number;
  @Column({ name: 'tax_amount', type: 'decimal', precision: 10, scale: 2, default: 0 }) taxAmount: number;
  @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 2 }) totalAmount: number;
  @Column({ type: 'enum', enum: DriverCarBookingStatus, default: DriverCarBookingStatus.PENDING }) status: DriverCarBookingStatus;
  @Column({ name: 'order_id', nullable: true }) orderId: string;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class DriverCarsService {
  private readonly logger = new Logger(DriverCarsService.name);

  constructor(
    @InjectRepository(DriverCar)        private repo: Repository<DriverCar>,
    @InjectRepository(DriverCarBooking) private bookingRepo: Repository<DriverCarBooking>,
    @Inject(CACHE_MANAGER)              private cache: Cache,
    private maps: MapsService,
  ) {}

  async estimateFare(p: { driverCarId:string; pickupLocation:string; dropLocation?:string; stops?:string[]; estimatedKm?:number; tripDays?:number }) {
    const { driverCarId, pickupLocation, dropLocation, estimatedKm, tripDays=1 } = p;
    const car = await this.findById(driverCarId);

    let km = estimatedKm;
    if (!km && dropLocation) {
      try { const d = await this.maps.getDistance(pickupLocation, dropLocation); km = d.distanceKm; }
      catch { km = 0; }
    }

    const billableKm      = Math.max(km || 0, car.minKmPerDay * tripDays);
    const kmCharge        = billableKm * car.perKmPrice;
    const driverAllowance = car.driverAllowancePerDay * tripDays;
    const subtotal        = car.baseFare + kmCharge + driverAllowance;
    const taxAmount       = subtotal * (car.taxPercent/100);

    return { car, estimatedKm: km, billableKm, baseFare: car.baseFare, kmCharge, driverAllowance,
      subtotal, taxAmount, totalAmount: subtotal+taxAmount,
      breakdown: { baseFare: car.baseFare, perKmRate: car.perKmPrice, kmCharge, driverAllowance, tax: taxAmount } };
  }

  async search(p: { destinationId?:string; type?:DriverCarType; seats?:number; tripDate:string; estimatedKm?:number; tripDays?:number; page?:number; limit?:number }) {
    const { destinationId, type, seats, estimatedKm, tripDays=1, page=1, limit=20 } = p;
    const qb = this.repo.createQueryBuilder('c').where('c.isActive = :a',{ a:true });
    if (destinationId) qb.andWhere('c.destinationId = :d',{ d: destinationId });
    if (type)  qb.andWhere('c.type = :t',{ t: type });
    if (seats) qb.andWhere('c.seatingCapacity >= :s',{ s: seats });

    const [cars, total] = await qb.orderBy('c.baseFare','ASC').skip((page-1)*limit).take(limit).getManyAndCount();

    const enriched = cars.map((car) => {
      const billableKm      = estimatedKm ? Math.max(estimatedKm, car.minKmPerDay*tripDays) : car.minKmPerDay*tripDays;
      const kmCharge        = billableKm * car.perKmPrice;
      const driverAllowance = car.driverAllowancePerDay * tripDays;
      const subtotal        = car.baseFare + kmCharge + driverAllowance;
      const taxAmount       = subtotal * (car.taxPercent/100);
      return { ...car, estimatedFare: subtotal+taxAmount, fareBreakdown: { baseFare: car.baseFare, kmCharge, driverAllowance, tax: taxAmount } };
    });

    return { data: enriched, total, page, limit };
  }

  async findById(id: string) {
    const c = await this.repo.findOne({ where: { id, isActive: true } });
    if (!c) throw new NotFoundException('Driver car not found');
    return c;
  }

  async createBooking(data: { userId:string; driverCarId:string; tripDate:string; tripDays:number; pickupLocation:string; dropLocation?:string; stops?:any[]; estimatedKm:number; orderId:string }) {
    const est = await this.estimateFare({ driverCarId: data.driverCarId, pickupLocation: data.pickupLocation, dropLocation: data.dropLocation, estimatedKm: data.estimatedKm, tripDays: data.tripDays });
    return this.bookingRepo.save(this.bookingRepo.create({
      bookingReference: 'DRV' + Date.now().toString(36).toUpperCase(),
      userId: data.userId, driverCarId: data.driverCarId,
      tripDate: new Date(data.tripDate), tripDays: data.tripDays,
      pickupLocation: data.pickupLocation, dropLocation: data.dropLocation, stops: data.stops,
      estimatedKm: data.estimatedKm, baseFare: est.baseFare,
      kmCharge: est.kmCharge, driverAllowance: est.driverAllowance,
      subtotal: est.subtotal, taxAmount: est.taxAmount, totalAmount: est.totalAmount,
      orderId: data.orderId, status: DriverCarBookingStatus.CONFIRMED,
    }));
  }

  async getUserBookings(userId: string, page=1, limit=10) {
    const [data, total] = await this.bookingRepo.findAndCount({
      where: { userId }, relations: ['driverCar'],
      order: { createdAt: 'DESC' }, skip: (page-1)*limit, take: limit,
    });
    return { data, total, page, limit };
  }

  async create(dto: Partial<DriverCar>) { return this.repo.save(this.repo.create(dto)); }
  async update(id: string, dto: Partial<DriverCar>) { await this.repo.update(id, dto); return this.findById(id); }
}

// ── Controller ────────────────────────────────────────────────────────────────
@Controller('driver-cars')
export class DriverCarsController {
  constructor(private svc: DriverCarsService) {}

  @Public() @Get('search')           search(@Query() q: any) { return this.svc.search({ destinationId: q.destinationId, type: q.type, seats: q.seats?+q.seats:undefined, tripDate: q.tripDate, estimatedKm: q.estimatedKm?+q.estimatedKm:undefined, tripDays: q.tripDays?+q.tripDays:1, page: +q.page||1, limit: +q.limit||20 }); }
  @Public() @Get(':id')              findById(@Param('id') id: string) { return this.svc.findById(id); }
  @Public() @Post(':id/estimate-fare') estimate(@Param('id') id: string, @Body() body: any) { return this.svc.estimateFare({ driverCarId: id, ...body }); }
  @UseGuards(JwtAuthGuard) @Get('bookings/my') myBookings(@CurrentUser('id') uid: string, @Query('page') p=1, @Query('limit') l=10) { return this.svc.getUserBookings(uid,+p,+l); }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @Post()     create(@Body() dto: any)                          { return this.svc.create(dto); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @Put(':id') update(@Param('id') id: string, @Body() dto: any) { return this.svc.update(id, dto); }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  imports:     [TypeOrmModule.forFeature([DriverCar, DriverCarBooking])],
  controllers: [DriverCarsController],
  providers:   [DriverCarsService, MapsService],
  exports:     [DriverCarsService],
})
export class DriverCarsModule {}