// ============================================================
// destinations.ts — Entity · Service · Controller · Module
// ============================================================

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  Body,
  Controller,
  Delete,
  Get,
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
  ILike,
  Index,
  PrimaryGeneratedColumn,
  Repository,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from './auth';
import { JwtAuthGuard, Public, Roles, RolesGuard } from './common';
import { MapsService } from './config';

// ── Entity ────────────────────────────────────────────────────────────────────
@Entity('destinations')
@Index(['name'])
@Index(['region'])
export class Destination {
  @PrimaryGeneratedColumn('uuid')   id: string;
  @Column({ length: 200 })          name: string;
  @Column({ length: 200, unique: true }) slug: string;
  @Column({ type: 'decimal', precision: 10, scale: 8 }) lat: number;
  @Column({ type: 'decimal', precision: 11, scale: 8 }) lng: number;
  @Column({ length: 100 })          region: string;
  @Column({ length: 100, nullable: true }) state: string;
  @Column({ length: 100, default: 'India' }) country: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ name: 'best_time_to_visit', nullable: true, length: 200 }) bestTimeToVisit: string;
  @Column({ type: 'simple-array', nullable: true }) images: string[];
  @Column({ name: 'hero_image', nullable: true })   heroImage: string;
  @Column({ name: 'top_spots', type: 'simple-json', nullable: true }) topSpots: any[];
  @Column({ type: 'simple-array', nullable: true }) tags: string[];
  @Column({ name: 'is_popular', default: false })   isPopular: boolean;
  @Column({ name: 'is_trending', default: false })  isTrending: boolean;
  @Column({ name: 'is_active', default: true })     isActive: boolean;
  @Column({ name: 'hotels_count', default: 0 })     hotelsCount: number;
  @Column({ name: 'activities_count', default: 0 }) activitiesCount: number;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class DestinationsService {
  private readonly logger = new Logger(DestinationsService.name);

  constructor(
    @InjectRepository(Destination) private repo: Repository<Destination>,
    @Inject(CACHE_MANAGER) private cache: Cache,
    private maps: MapsService,
  ) {}

  async autocomplete(query: string) {
    const key = `autocomplete:${query}`;
    const hit = await this.cache.get(key);
    if (hit) return hit;

    const [db, mapSuggestions] = await Promise.all([
      this.repo.find({
        where: [{ name: ILike(`%${query}%`), isActive: true }, { region: ILike(`%${query}%`), isActive: true }],
        select: ['id','name','region','state','country','heroImage','lat','lng'],
        take: 5,
      }),
      this.maps.autocomplete(query).catch(() => []),
    ]);

    const result = {
      destinations: db,
      suggestions: mapSuggestions.map((p: any) => ({
        placeId: p.place_id,
        description: p.description,
        mainText: p.structured_formatting?.main_text,
        secondaryText: p.structured_formatting?.secondary_text,
      })),
    };
    await this.cache.set(key, result, 300);
    return result;
  }

  async getPopular() {
    const key = 'destinations:popular';
    const hit = await this.cache.get(key);
    if (hit) return hit;
    const data = await this.repo.find({ where: { isPopular: true, isActive: true }, order: { hotelsCount: 'DESC' }, take: 12 });
    await this.cache.set(key, data, 600);
    return data;
  }

  async getTrending() {
    const key = 'destinations:trending';
    const hit = await this.cache.get(key);
    if (hit) return hit;
    const data = await this.repo.find({ where: { isTrending: true, isActive: true }, take: 8 });
    await this.cache.set(key, data, 600);
    return data;
  }

  async findBySlug(slug: string) {
    const key = `destination:${slug}`;
    const hit = await this.cache.get(key);
    if (hit) return hit;
    const d = await this.repo.findOne({ where: { slug, isActive: true } });
    if (!d) throw new NotFoundException(`Destination "${slug}" not found`);
    await this.cache.set(key, d, 1800);
    return d;
  }

  async findById(id: string) {
    const d = await this.repo.findOne({ where: { id, isActive: true } });
    if (!d) throw new NotFoundException('Destination not found');
    return d;
  }

  async findAll(page = 1, limit = 20, region?: string) {
    const qb = this.repo.createQueryBuilder('d').where('d.isActive = :a', { a: true });
    if (region) qb.andWhere('d.region = :r', { r: region });
    const [data, total] = await qb.orderBy('d.name','ASC').skip((page-1)*limit).take(limit).getManyAndCount();
    return { data, total, page, limit, totalPages: Math.ceil(total/limit) };
  }

  async create(dto: Partial<Destination> & { name: string }) {
    const slug = dto.name.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'');
    return this.repo.save(this.repo.create({ ...dto, slug }));
  }

  async update(id: string, dto: Partial<Destination>) {
    await this.repo.update(id, dto);
    await this.cache.del(`destination:${id}`);
    return this.findById(id);
  }

  async delete(id: string) {
    await this.repo.update(id, { isActive: false });
    return { message: 'Destination deleted' };
  }
}

// ── Controller ────────────────────────────────────────────────────────────────
@Controller('destinations')
export class DestinationsController {
  constructor(private svc: DestinationsService) {}

  @Public() @Get('autocomplete') autocomplete(@Query('q') q: string)        { return this.svc.autocomplete(q); }
  @Public() @Get('popular')      getPopular()                                { return this.svc.getPopular(); }
  @Public() @Get('trending')     getTrending()                               { return this.svc.getTrending(); }
  @Public() @Get()               findAll(@Query('page') p=1, @Query('limit') l=20, @Query('region') r?: string) { return this.svc.findAll(+p,+l,r); }
  @Public() @Get(':slug')        findBySlug(@Param('slug') slug: string)     { return this.svc.findBySlug(slug); }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN) @Post()      create(@Body() dto: any) { return this.svc.create(dto); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN) @Put(':id')  update(@Param('id') id: string, @Body() dto: any) { return this.svc.update(id, dto); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.ADMIN) @Delete(':id') delete(@Param('id') id: string) { return this.svc.delete(id); }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  imports:     [TypeOrmModule.forFeature([Destination])],
  controllers: [DestinationsController],
  providers:   [DestinationsService, MapsService],
  exports:     [DestinationsService],
})
export class DestinationsModule {}