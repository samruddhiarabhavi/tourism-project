// ============================================================
// hotels.ts — Hotel · Room · HotelBooking entities · Service · Controller · Module
// ============================================================

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  BadRequestException,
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
  UseGuards
} from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Cache } from 'cache-manager';
import dayjs from 'dayjs';
import {
  Column, CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne, OneToMany,
  PrimaryGeneratedColumn,
  Repository,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from './auth';
import { CurrentUser, JwtAuthGuard, Public, Roles, RolesGuard } from './common';
import { Destination } from './destinations';

// ── Enums ─────────────────────────────────────────────────────────────────────
export enum RoomType { STANDARD='standard', DELUXE='deluxe', SUITE='suite', PREMIUM='premium', VILLA='villa' }
export enum HotelBookingStatus { PENDING='pending', CONFIRMED='confirmed', CANCELLED='cancelled', COMPLETED='completed' }

// ── Hotel Entity ──────────────────────────────────────────────────────────────
@Entity('hotels') @Index(['destinationId'])
export class Hotel {
  @PrimaryGeneratedColumn('uuid')   id: string;
  @Column({ name: 'destination_id' }) destinationId: string;
  @ManyToOne(() => Destination) @JoinColumn({ name: 'destination_id' }) destination: Destination;
  @Column({ length: 300 }) name: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ length: 500 }) address: string;
  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true }) lat: number;
  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true }) lng: number;
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true }) distanceFromCenter: number;
  @Column({ default: 3 }) stars: number;
  @Column({ type: 'decimal', precision: 3, scale: 1, default: 0 }) rating: number;
  @Column({ name: 'review_count', default: 0 }) reviewCount: number;
  @Column({ type: 'simple-array', nullable: true }) amenities: string[];
  @Column({ type: 'simple-array', nullable: true }) images: string[];
  @Column({ name: 'cover_image', nullable: true }) coverImage: string;
  @Column({ name: 'check_in_time', default: '14:00' }) checkInTime: string;
  @Column({ name: 'check_out_time', default: '12:00' }) checkOutTime: string;
  @Column({ name: 'is_active', default: true }) isActive: boolean;
  @Column({ name: 'is_featured', default: false }) isFeatured: boolean;
  @Column({ name: 'supplier_id', nullable: true }) supplierId: string;
  @Column({ name: 'cancellation_policy', nullable: true, type: 'text' }) cancellationPolicy: string;
  @OneToMany(() => Room, (r) => r.hotel, { cascade: true }) rooms: Room[];
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── Room Entity ───────────────────────────────────────────────────────────────
@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'hotel_id' }) hotelId: string;
  @ManyToOne(() => Hotel, (h) => h.rooms) @JoinColumn({ name: 'hotel_id' }) hotel: Hotel;
  @Column({ length: 200 }) name: string;
  @Column({ type: 'enum', enum: RoomType, default: RoomType.STANDARD }) type: RoomType;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ name: 'price_per_night', type: 'decimal', precision: 10, scale: 2 }) pricePerNight: number;
  @Column({ name: 'discount_percent', type: 'decimal', precision: 5, scale: 2, default: 0 }) discountPercent: number;
  @Column({ name: 'max_occupancy', default: 2 }) maxOccupancy: number;
  @Column({ name: 'bed_type', nullable: true, length: 100 }) bedType: string;
  @Column({ type: 'simple-array', nullable: true }) amenities: string[];
  @Column({ type: 'simple-array', nullable: true }) images: string[];
  @Column({ name: 'total_rooms', default: 1 }) totalRooms: number;
  @Column({ name: 'is_active', default: true }) isActive: boolean;
  @Column({ name: 'tax_percent', type: 'decimal', precision: 5, scale: 2, default: 12 }) taxPercent: number;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── HotelBooking Entity ───────────────────────────────────────────────────────
@Entity('hotel_bookings')
export class HotelBooking {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'booking_reference', unique: true, length: 20 }) bookingReference: string;
  @Column({ name: 'user_id' }) userId: string;
  @Column({ name: 'hotel_id' }) hotelId: string;
  @ManyToOne(() => Hotel) @JoinColumn({ name: 'hotel_id' }) hotel: Hotel;
  @Column({ name: 'room_id' }) roomId: string;
  @ManyToOne(() => Room) @JoinColumn({ name: 'room_id' }) room: Room;
  @Column({ name: 'check_in', type: 'date' }) checkIn: Date;
  @Column({ name: 'check_out', type: 'date' }) checkOut: Date;
  @Column({ name: 'nights' }) nights: number;
  @Column({ name: 'guests_count', default: 1 }) guestsCount: number;
  @Column({ name: 'rooms_count', default: 1 }) roomsCount: number;
  @Column({ name: 'price_per_night', type: 'decimal', precision: 10, scale: 2 }) pricePerNight: number;
  @Column({ name: 'subtotal', type: 'decimal', precision: 10, scale: 2 }) subtotal: number;
  @Column({ name: 'tax_amount', type: 'decimal', precision: 10, scale: 2, default: 0 }) taxAmount: number;
  @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 2 }) totalAmount: number;
  @Column({ type: 'enum', enum: HotelBookingStatus, default: HotelBookingStatus.PENDING }) status: HotelBookingStatus;
  @Column({ name: 'special_requests', nullable: true, type: 'text' }) specialRequests: string;
  @Column({ name: 'order_id', nullable: true }) orderId: string;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class HotelsService {
  private readonly logger = new Logger(HotelsService.name);

  constructor(
    @InjectRepository(Hotel)        private hotelRepo: Repository<Hotel>,
    @InjectRepository(Room)         private roomRepo: Repository<Room>,
    @InjectRepository(HotelBooking) private bookingRepo: Repository<HotelBooking>,
    @Inject(CACHE_MANAGER)          private cache: Cache,
  ) {}

  async search(dto: {
    destinationId: string; checkIn: string; checkOut: string;
    guests?: number; rooms?: number; minStars?: number; maxStars?: number;
    minPrice?: number; maxPrice?: number; amenities?: string[];
    sortBy?: string; page?: number; limit?: number;
  }) {
    const { destinationId, checkIn, checkOut, guests=2, rooms=1,
      minStars, maxStars, minPrice, maxPrice, amenities, sortBy='rating', page=1, limit=20 } = dto;

    if (!checkIn || !checkOut) throw new BadRequestException('Check-in and check-out required');
    if (dayjs(checkOut).diff(dayjs(checkIn),'day') < 1) throw new BadRequestException('Check-out must be after check-in');

    const qb = this.hotelRepo.createQueryBuilder('h')
      .leftJoinAndSelect('h.rooms','r','r.isActive = :ra',{ ra:true })
      .where('h.destinationId = :d',{ d: destinationId })
      .andWhere('h.isActive = :a',{ a: true });

    if (minStars) qb.andWhere('h.stars >= :ms',{ ms: minStars });
    if (maxStars) qb.andWhere('h.stars <= :xs',{ xs: maxStars });
    amenities?.forEach((a,i) => qb.andWhere(`h.amenities LIKE :am${i}`,{ [`am${i}`]: `%${a}%` }));

    switch (sortBy) {
      case 'price_asc':  qb.orderBy('r.pricePerNight','ASC');  break;
      case 'price_desc': qb.orderBy('r.pricePerNight','DESC'); break;
      case 'stars':      qb.orderBy('h.stars','DESC');         break;
      default:           qb.orderBy('h.rating','DESC');
    }

    const [hotels, total] = await qb.skip((page-1)*limit).take(limit).getManyAndCount();

    const enriched = await Promise.all(hotels.map(async (h) => {
      const avail = await this.getAvailableRooms(h.id, checkIn, checkOut, rooms);
      const cheapest = avail.sort((a,b) => a.pricePerNight - b.pricePerNight)[0];
      return { ...h, availableRooms: avail.length, startingFromPrice: cheapest?.pricePerNight || null, isAvailable: avail.length > 0 };
    }));

    const filtered = enriched.filter(h => {
      if (!h.isAvailable) return false;
      if (minPrice && h.startingFromPrice < minPrice) return false;
      if (maxPrice && h.startingFromPrice > maxPrice) return false;
      return true;
    });

    return { data: filtered, total: filtered.length, page, limit, searchParams: { checkIn, checkOut, guests, rooms } };
  }

  async getAvailableRooms(hotelId: string, checkIn: string, checkOut: string, needed=1) {
    const rooms = await this.roomRepo.find({ where: { hotelId, isActive: true } });
    const result = await Promise.all(rooms.map(async (r) => {
      const booked = await this.bookingRepo.createQueryBuilder('b')
        .where('b.roomId = :id',{ id: r.id })
        .andWhere('b.status IN (:...s)',{ s: [HotelBookingStatus.CONFIRMED, HotelBookingStatus.PENDING] })
        .andWhere('b.checkIn < :co AND b.checkOut > :ci',{ ci: checkIn, co: checkOut })
        .getCount();
      return r.totalRooms - booked >= needed ? { ...r, availableCount: r.totalRooms - booked } : null;
    }));
    return result.filter(Boolean);
  }

  async findById(id: string) {
    const h = await this.hotelRepo.findOne({ where: { id, isActive: true }, relations: ['rooms','destination'] });
    if (!h) throw new NotFoundException('Hotel not found');
    return h;
  }

  async checkAvailability(roomId: string, checkIn: string, checkOut: string, count=1) {
    const room = await this.roomRepo.findOne({ where: { id: roomId, isActive: true }, relations: ['hotel'] });
    if (!room) throw new NotFoundException('Room not found');

    const booked = await this.bookingRepo.createQueryBuilder('b')
      .where('b.roomId = :id',{ id: roomId })
      .andWhere('b.status IN (:...s)',{ s: [HotelBookingStatus.CONFIRMED, HotelBookingStatus.PENDING] })
      .andWhere('b.checkIn < :co AND b.checkOut > :ci',{ ci: checkIn, co: checkOut })
      .getCount();

    const nights   = dayjs(checkOut).diff(dayjs(checkIn),'day');
    const price    = room.pricePerNight * (1 - room.discountPercent / 100);
    const subtotal = price * nights * count;
    const tax      = subtotal * (room.taxPercent / 100);

    return { available: room.totalRooms - booked >= count, availableCount: room.totalRooms - booked,
      room, nights, pricePerNight: price, subtotal, taxAmount: tax, totalAmount: subtotal + tax };
  }

  async createBooking(data: { userId:string; roomId:string; checkIn:string; checkOut:string; guests:number; rooms:number; orderId:string; specialRequests?:string }) {
    const avail = await this.checkAvailability(data.roomId, data.checkIn, data.checkOut, data.rooms);
    if (!avail.available) throw new BadRequestException('Room no longer available');

    return this.bookingRepo.save(this.bookingRepo.create({
      bookingReference: 'HTL' + Date.now().toString(36).toUpperCase(),
      userId: data.userId,
      hotelId: avail.room.hotelId,
      roomId: data.roomId,
      checkIn: new Date(data.checkIn),
      checkOut: new Date(data.checkOut),
      nights: avail.nights,
      guestsCount: data.guests,
      roomsCount: data.rooms,
      pricePerNight: avail.pricePerNight,
      subtotal: avail.subtotal,
      taxAmount: avail.taxAmount,
      totalAmount: avail.totalAmount,
      specialRequests: data.specialRequests,
      orderId: data.orderId,
      status: HotelBookingStatus.CONFIRMED,
    }));
  }

  async getUserBookings(userId: string, page=1, limit=10) {
    const [data, total] = await this.bookingRepo.findAndCount({
      where: { userId }, relations: ['hotel','room'],
      order: { createdAt: 'DESC' }, skip: (page-1)*limit, take: limit,
    });
    return { data, total, page, limit };
  }

  async cancelBooking(id: string, userId: string) {
    const b = await this.bookingRepo.findOne({ where: { id, userId } });
    if (!b) throw new NotFoundException('Booking not found');
    if (b.status !== HotelBookingStatus.CONFIRMED) throw new BadRequestException('Only confirmed bookings can be cancelled');
    b.status = HotelBookingStatus.CANCELLED;
    return this.bookingRepo.save(b);
  }

  async create(dto: Partial<Hotel>) { return this.hotelRepo.save(this.hotelRepo.create(dto)); }
  async update(id: string, dto: Partial<Hotel>) { await this.hotelRepo.update(id, dto); return this.findById(id); }
  async addRoom(hotelId: string, dto: Partial<Room>) { return this.roomRepo.save(this.roomRepo.create({ ...dto, hotelId })); }
  async updateRoom(id: string, dto: Partial<Room>) { await this.roomRepo.update(id, dto); return this.roomRepo.findOne({ where: { id } }); }
}

// ── Controller ────────────────────────────────────────────────────────────────
@Controller('hotels')
export class HotelsController {
  constructor(private svc: HotelsService) {}

  @Public() @Get('search')
  search(@Query() q: any) {
    return this.svc.search({ destinationId: q.destinationId, checkIn: q.checkIn, checkOut: q.checkOut,
      guests: +q.guests||2, rooms: +q.rooms||1, minStars: q.minStars?+q.minStars:undefined,
      maxStars: q.maxStars?+q.maxStars:undefined, minPrice: q.minPrice?+q.minPrice:undefined,
      maxPrice: q.maxPrice?+q.maxPrice:undefined, amenities: q.amenities?.split(','),
      sortBy: q.sortBy, page: +q.page||1, limit: +q.limit||20 });
  }

  @Public() @Get(':id')                          findById(@Param('id') id: string)    { return this.svc.findById(id); }
  @Public() @Get(':id/availability')             checkAvail(@Param('id') id: string, @Query('roomId') rid: string, @Query('checkIn') ci: string, @Query('checkOut') co: string, @Query('count') c=1) { return this.svc.checkAvailability(rid, ci, co, +c); }
  @UseGuards(JwtAuthGuard) @Get('bookings/my')   getMyBookings(@CurrentUser('id') uid: string, @Query('page') p=1, @Query('limit') l=10) { return this.svc.getUserBookings(uid,+p,+l); }
  @UseGuards(JwtAuthGuard) @Put('bookings/:id/cancel') cancel(@Param('id') id: string, @CurrentUser('id') uid: string) { return this.svc.cancelBooking(id, uid); }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @Post() create(@Body() dto: any)                                     { return this.svc.create(dto); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @Put(':id') update(@Param('id') id: string, @Body() dto: any)        { return this.svc.update(id, dto); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @Post(':id/rooms') addRoom(@Param('id') id: string, @Body() dto: any) { return this.svc.addRoom(id, dto); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @Put('rooms/:id') updateRoom(@Param('id') id: string, @Body() dto: any) { return this.svc.updateRoom(id, dto); }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  imports:     [TypeOrmModule.forFeature([Hotel, Room, HotelBooking])],
  controllers: [HotelsController],
  providers:   [HotelsService],
  exports:     [HotelsService, TypeOrmModule],
})
export class HotelsModule {}