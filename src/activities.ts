// ============================================================
// activities.ts — Activity · ActivityBooking entities · Service · Controller · Module
// ============================================================

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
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
import { Destination } from './destinations';

// ── Enums ─────────────────────────────────────────────────────────────────────
export enum ActivityType { ADVENTURE='adventure', SIGHTSEEING='sightseeing', WATER_SPORTS='water_sports', TREKKING='trekking', CULTURAL='cultural', FOOD_TOUR='food_tour', WELLNESS='wellness', PHOTOGRAPHY='photography', OTHER='other' }
export enum ActivityBookingStatus { PENDING='pending', CONFIRMED='confirmed', CANCELLED='cancelled', COMPLETED='completed' }

// ── Activity Entity ───────────────────────────────────────────────────────────
@Entity('activities')
export class Activity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'destination_id' }) destinationId: string;
  @ManyToOne(() => Destination) @JoinColumn({ name: 'destination_id' }) destination: Destination;
  @Column({ length: 300 }) title: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ type: 'enum', enum: ActivityType, default: ActivityType.SIGHTSEEING }) type: ActivityType;
  @Column({ type: 'simple-array', nullable: true }) images: string[];
  @Column({ name: 'cover_image', nullable: true }) coverImage: string;
  @Column({ name: 'price_per_person', type: 'decimal', precision: 10, scale: 2 }) pricePerPerson: number;
  @Column({ name: 'discount_percent', type: 'decimal', precision: 5, scale: 2, default: 0 }) discountPercent: number;
  @Column({ name: 'duration_hours', type: 'decimal', precision: 5, scale: 1, default: 2 }) durationHours: number;
  @Column({ name: 'max_participants', default: 20 }) maxParticipants: number;
  @Column({ name: 'min_age', nullable: true }) minAge: number;
  @Column({ name: 'includes', type: 'simple-array', nullable: true }) includes: string[];
  @Column({ name: 'excludes', type: 'simple-array', nullable: true }) excludes: string[];
  @Column({ name: 'meeting_point', nullable: true, length: 500 }) meetingPoint: string;
  @Column({ name: 'start_time', nullable: true, length: 10 }) startTime: string;
  @Column({ name: 'available_days', type: 'simple-array', nullable: true }) availableDays: string[];
  @Column({ type: 'decimal', precision: 3, scale: 1, default: 0 }) rating: number;
  @Column({ name: 'review_count', default: 0 }) reviewCount: number;
  @Column({ name: 'tax_percent', type: 'decimal', precision: 5, scale: 2, default: 5 }) taxPercent: number;
  @Column({ name: 'is_active', default: true }) isActive: boolean;
  @Column({ name: 'supplier_id', nullable: true }) supplierId: string;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── ActivityBooking Entity ────────────────────────────────────────────────────
@Entity('activity_bookings')
export class ActivityBooking {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'booking_reference', unique: true, length: 20 }) bookingReference: string;
  @Column({ name: 'user_id' }) userId: string;
  @Column({ name: 'activity_id' }) activityId: string;
  @ManyToOne(() => Activity) @JoinColumn({ name: 'activity_id' }) activity: Activity;
  @Column({ name: 'activity_date', type: 'date' }) activityDate: Date;
  @Column({ name: 'participants', default: 1 }) participants: number;
  @Column({ name: 'price_per_person', type: 'decimal', precision: 10, scale: 2 }) pricePerPerson: number;
  @Column({ name: 'subtotal', type: 'decimal', precision: 10, scale: 2 }) subtotal: number;
  @Column({ name: 'tax_amount', type: 'decimal', precision: 10, scale: 2, default: 0 }) taxAmount: number;
  @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 2 }) totalAmount: number;
  @Column({ type: 'enum', enum: ActivityBookingStatus, default: ActivityBookingStatus.PENDING }) status: ActivityBookingStatus;
  @Column({ name: 'order_id', nullable: true }) orderId: string;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class ActivitiesService {
  constructor(
    @InjectRepository(Activity)        private repo: Repository<Activity>,
    @InjectRepository(ActivityBooking) private bookingRepo: Repository<ActivityBooking>,
    @Inject(CACHE_MANAGER)             private cache: Cache,
  ) {}

  async search(p: { destinationId:string; type?:ActivityType; date?:string; minPrice?:number; maxPrice?:number; minDuration?:number; maxDuration?:number; participants?:number; sortBy?:string; page?:number; limit?:number }) {
    const { destinationId, type, minPrice, maxPrice, minDuration, maxDuration, participants=1, sortBy='rating', page=1, limit=20 } = p;
    const qb = this.repo.createQueryBuilder('a').where('a.destinationId = :d',{ d: destinationId }).andWhere('a.isActive = :act',{ act: true });
    if (type)        qb.andWhere('a.type = :t',{ t: type });
    if (minPrice)    qb.andWhere('a.pricePerPerson >= :min',{ min: minPrice });
    if (maxPrice)    qb.andWhere('a.pricePerPerson <= :max',{ max: maxPrice });
    if (minDuration) qb.andWhere('a.durationHours >= :mind',{ mind: minDuration });
    if (maxDuration) qb.andWhere('a.durationHours <= :maxd',{ maxd: maxDuration });
    switch (sortBy) {
      case 'price_asc':  qb.orderBy('a.pricePerPerson','ASC');  break;
      case 'price_desc': qb.orderBy('a.pricePerPerson','DESC'); break;
      case 'duration':   qb.orderBy('a.durationHours','ASC');   break;
      default:           qb.orderBy('a.rating','DESC');
    }
    const [activities, total] = await qb.skip((page-1)*limit).take(limit).getManyAndCount();
    const enriched = activities.map((a) => {
      const effectivePrice = a.pricePerPerson * (1 - a.discountPercent/100);
      const subtotal  = effectivePrice * participants;
      const taxAmount = subtotal * (a.taxPercent/100);
      return { ...a, effectivePrice, subtotal, taxAmount, totalAmount: subtotal+taxAmount };
    });
    return { data: enriched, total, page, limit };
  }

  async findById(id: string) {
    const a = await this.repo.findOne({ where: { id, isActive: true }, relations: ['destination'] });
    if (!a) throw new NotFoundException('Activity not found');
    return a;
  }

  async checkAvailability(activityId: string, date: string, participants: number) {
    const activity = await this.findById(activityId);
    const raw = await this.bookingRepo.createQueryBuilder('b')
      .select('SUM(b.participants)','total')
      .where('b.activityId = :id',{ id: activityId })
      .andWhere('b.activityDate = :date',{ date })
      .andWhere('b.status IN (:...s)',{ s: [ActivityBookingStatus.CONFIRMED, ActivityBookingStatus.PENDING] })
      .getRawOne();
    const booked = parseInt(raw?.total||'0');
    const effectivePrice = activity.pricePerPerson * (1 - activity.discountPercent/100);
    const subtotal  = effectivePrice * participants;
    const taxAmount = subtotal * (activity.taxPercent/100);
    return { available: activity.maxParticipants - booked >= participants, availableSlots: activity.maxParticipants - booked, activity, effectivePrice, subtotal, taxAmount, totalAmount: subtotal+taxAmount };
  }

  async createBooking(data: { userId:string; activityId:string; activityDate:string; participants:number; orderId:string }) {
    const avail = await this.checkAvailability(data.activityId, data.activityDate, data.participants);
    return this.bookingRepo.save(this.bookingRepo.create({
      bookingReference: 'ACT' + Date.now().toString(36).toUpperCase(),
      userId: data.userId, activityId: data.activityId,
      activityDate: new Date(data.activityDate), participants: data.participants,
      pricePerPerson: avail.effectivePrice, subtotal: avail.subtotal,
      taxAmount: avail.taxAmount, totalAmount: avail.totalAmount,
      orderId: data.orderId, status: ActivityBookingStatus.CONFIRMED,
    }));
  }

  async getUserBookings(userId: string, page=1, limit=10) {
    const [data, total] = await this.bookingRepo.findAndCount({
      where: { userId }, relations: ['activity'],
      order: { createdAt: 'DESC' }, skip: (page-1)*limit, take: limit,
    });
    return { data, total, page, limit };
  }

  async create(dto: Partial<Activity>) { return this.repo.save(this.repo.create(dto)); }
  async update(id: string, dto: Partial<Activity>) { await this.repo.update(id, dto); return this.findById(id); }
}

// ── Controller ────────────────────────────────────────────────────────────────
@Controller('activities')
export class ActivitiesController {
  constructor(private svc: ActivitiesService) {}

  @Public() @Get('search')            search(@Query() q: any) { return this.svc.search({ destinationId: q.destinationId, type: q.type, date: q.date, minPrice: q.minPrice?+q.minPrice:undefined, maxPrice: q.maxPrice?+q.maxPrice:undefined, participants: q.participants?+q.participants:1, sortBy: q.sortBy, page: +q.page||1, limit: +q.limit||20 }); }
  @Public() @Get(':id')               findById(@Param('id') id: string) { return this.svc.findById(id); }
  @Public() @Get(':id/availability')  avail(@Param('id') id: string, @Query('date') d: string, @Query('participants') p=1) { return this.svc.checkAvailability(id, d, +p); }
  @UseGuards(JwtAuthGuard) @Get('bookings/my') myBookings(@CurrentUser('id') uid: string, @Query('page') p=1, @Query('limit') l=10) { return this.svc.getUserBookings(uid,+p,+l); }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @Post()     create(@Body() dto: any)                          { return this.svc.create(dto); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @Put(':id') update(@Param('id') id: string, @Body() dto: any) { return this.svc.update(id, dto); }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  imports:     [TypeOrmModule.forFeature([Activity, ActivityBooking])],
  controllers: [ActivitiesController],
  providers:   [ActivitiesService],
  exports:     [ActivitiesService],
})
export class ActivitiesModule {}