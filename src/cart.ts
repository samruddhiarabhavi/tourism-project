// ============================================================
// cart.ts — Cart · CartItem entities · Service · Controller · Module
// ============================================================

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  BadRequestException,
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
  Post,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Cache } from 'cache-manager';
import {
  Column, CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Repository,
  UpdateDateColumn,
} from 'typeorm';
import { ActivitiesModule, ActivitiesService } from './activities';
import { User } from './auth';
import { CurrentUser, JwtAuthGuard } from './common';
import { DriverCarsModule, DriverCarsService } from './driver-cars';
import { HotelsModule, HotelsService } from './hotels';
import { VehiclesModule, VehiclesService } from './vehicles';

// ── Enums ─────────────────────────────────────────────────────────────────────
export enum CartItemType { HOTEL='hotel', VEHICLE='vehicle', DRIVER_CAR='driver_car', ACTIVITY='activity' }

// Promo codes (in production, store in DB / admin panel)
const PROMOS: Record<string, { discount: number; type: 'percent'|'flat' }> = {
  TRAVEL10: { discount: 10, type: 'percent' },
  FLAT500:  { discount: 500, type: 'flat' },
  SUMMER20: { discount: 20, type: 'percent' },
};

// ── Cart Entity ───────────────────────────────────────────────────────────────
@Entity('carts')
export class Cart {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'user_id', nullable: true }) userId: string;
  @OneToOne(() => User) @JoinColumn({ name: 'user_id' }) user: User;
  @Column({ name: 'session_id', nullable: true }) sessionId: string;
  @OneToMany(() => CartItem, (i) => i.cart, { cascade: true }) items: CartItem[];
  @Column({ name: 'promo_code', nullable: true, length: 50 }) promoCode: string;
  @Column({ name: 'discount_amount', type: 'decimal', precision: 10, scale: 2, default: 0 }) discountAmount: number;
  @Column({ name: 'is_active', default: true }) isActive: boolean;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── CartItem Entity ───────────────────────────────────────────────────────────
@Entity('cart_items')
export class CartItem {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'cart_id' }) cartId: string;
  @ManyToOne(() => Cart, (c) => c.items, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'cart_id' }) cart: Cart;
  @Column({ type: 'enum', enum: CartItemType }) serviceType: CartItemType;
  @Column({ name: 'service_id' }) serviceId: string;
  @Column({ type: 'simple-json' }) details: Record<string, any>;
  @Column({ name: 'unit_price', type: 'decimal', precision: 10, scale: 2 }) unitPrice: number;
  @Column({ name: 'quantity', default: 1 }) quantity: number;
  @Column({ name: 'subtotal', type: 'decimal', precision: 10, scale: 2 }) subtotal: number;
  @Column({ name: 'tax_amount', type: 'decimal', precision: 10, scale: 2, default: 0 }) taxAmount: number;
  @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 2 }) totalAmount: number;
  @Column({ name: 'supplier_id', nullable: true }) supplierId: string;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class CartService {
  private readonly logger = new Logger(CartService.name);

  constructor(
    @InjectRepository(Cart)     private cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private itemRepo: Repository<CartItem>,
    @Inject(CACHE_MANAGER)      private cache: Cache,
    private hotels:     HotelsService,
    private vehicles:   VehiclesService,
    private driverCars: DriverCarsService,
    private activities: ActivitiesService,
  ) {}

  async getCart(userId: string) {
    const cart = await this.getOrCreate(userId);
    return this.enrich(cart);
  }

  async addItem(userId: string, dto: { serviceType: CartItemType; serviceId: string; quantity?: number; details: any }) {
    const cart = await this.getOrCreate(userId);
    const { serviceType, serviceId, quantity=1, details } = dto;

    let pricing: { unitPrice:number; subtotal:number; taxAmount:number; totalAmount:number };
    let supplierId: string;

    switch (serviceType) {
      case CartItemType.HOTEL: {
        const avail = await this.hotels.checkAvailability(serviceId, details.checkIn, details.checkOut, details.rooms||1);
        if (!avail.available) throw new BadRequestException('Room not available for selected dates');
        pricing = { unitPrice: avail.pricePerNight, subtotal: avail.subtotal, taxAmount: avail.taxAmount, totalAmount: avail.totalAmount };
        supplierId = (avail.room as any)?.hotel?.supplierId;
        break;
      }
      case CartItemType.VEHICLE: {
        const avail = await this.vehicles.checkAvailability(serviceId, details.pickupDate, details.returnDate);
        if (!avail.available) throw new BadRequestException('Vehicle not available for selected dates');
        pricing = { unitPrice: avail.effectivePrice, subtotal: avail.subtotal, taxAmount: avail.taxAmount, totalAmount: avail.totalAmount };
        supplierId = avail.vehicle?.supplierId;
        break;
      }
      case CartItemType.DRIVER_CAR: {
        const est = await this.driverCars.estimateFare({ driverCarId: serviceId, ...details });
        pricing = { unitPrice: est.baseFare, subtotal: est.subtotal, taxAmount: est.taxAmount, totalAmount: est.totalAmount };
        supplierId = est.car?.supplierId;
        break;
      }
      case CartItemType.ACTIVITY: {
        const avail = await this.activities.checkAvailability(serviceId, details.activityDate, details.participants||1);
        if (!avail.available) throw new BadRequestException('Activity not available for selected date');
        pricing = { unitPrice: avail.effectivePrice, subtotal: avail.subtotal, taxAmount: avail.taxAmount, totalAmount: avail.totalAmount };
        supplierId = avail.activity?.supplierId;
        break;
      }
      default: throw new BadRequestException('Invalid service type');
    }

    const existing = await this.itemRepo.findOne({ where: { cartId: cart.id, serviceType, serviceId } });
    if (existing) {
      existing.quantity = quantity; existing.details = details;
      Object.assign(existing, pricing);
      return this.itemRepo.save(existing);
    }
    return this.itemRepo.save(this.itemRepo.create({ cartId: cart.id, serviceType, serviceId, quantity, details, supplierId, ...pricing }));
  }

  async removeItem(userId: string, itemId: string) {
    const cart = await this.getOrCreate(userId);
    const item = await this.itemRepo.findOne({ where: { id: itemId, cartId: cart.id } });
    if (!item) throw new NotFoundException('Cart item not found');
    await this.itemRepo.remove(item);
    return { message: 'Item removed' };
  }

  async clearCart(userId: string) {
    const cart = await this.getOrCreate(userId);
    await this.itemRepo.delete({ cartId: cart.id });
    return { message: 'Cart cleared' };
  }

  async applyPromoCode(userId: string, code: string) {
    const promo = PROMOS[code.toUpperCase()];
    if (!promo) throw new BadRequestException('Invalid promo code');
    const cart     = await this.getOrCreate(userId);
    const cartData = await this.enrich(cart);
    const discount = promo.type === 'percent'
      ? Math.round(cartData.totals.subtotal * promo.discount / 100)
      : promo.discount;
    await this.cartRepo.update(cart.id, { promoCode: code.toUpperCase(), discountAmount: discount });
    return { promoCode: code, discountAmount: discount, message: `Promo applied! You save ₹${discount}` };
  }

  async removePromoCode(userId: string) {
    const cart = await this.getOrCreate(userId);
    await this.cartRepo.update(cart.id, { promoCode: null, discountAmount: 0 });
    return { message: 'Promo removed' };
  }

  // Used by payment module
  async getCartForCheckout(userId: string) { return this.getCart(userId); }

  private async getOrCreate(userId: string): Promise<Cart> {
    let cart = await this.cartRepo.findOne({ where: { userId, isActive: true } });
    if (!cart) cart = await this.cartRepo.save(this.cartRepo.create({ userId }));
    return cart;
  }

  private async enrich(cart: Cart) {
    const items    = await this.itemRepo.find({ where: { cartId: cart.id } });
    const grouped  = {
      hotels:     items.filter(i => i.serviceType === CartItemType.HOTEL),
      vehicles:   items.filter(i => i.serviceType === CartItemType.VEHICLE),
      driverCars: items.filter(i => i.serviceType === CartItemType.DRIVER_CAR),
      activities: items.filter(i => i.serviceType === CartItemType.ACTIVITY),
    };
    const subtotal = items.reduce((s,i) => s + Number(i.subtotal),0);
    const taxTotal = items.reduce((s,i) => s + Number(i.taxAmount),0);
    const discount = Number(cart.discountAmount)||0;
    return {
      id: cart.id, promoCode: cart.promoCode,
      items: grouped, allItems: items,
      totals: { itemCount: items.length, subtotal: Math.round(subtotal), taxTotal: Math.round(taxTotal), discount: Math.round(discount), grandTotal: Math.round(Math.max(0, subtotal+taxTotal-discount)) },
    };
  }
}

// ── Controller ────────────────────────────────────────────────────────────────
@UseGuards(JwtAuthGuard)
@Controller('cart')
export class CartController {
  constructor(private svc: CartService) {}

  @Get()                        getCart(@CurrentUser('id') uid: string)                                              { return this.svc.getCart(uid); }
  @Post('items')                addItem(@CurrentUser('id') uid: string, @Body() dto: any)                            { return this.svc.addItem(uid, dto); }
  @Delete('items/:id')          removeItem(@CurrentUser('id') uid: string, @Param('id') id: string)                  { return this.svc.removeItem(uid, id); }
  @Delete('clear')              clearCart(@CurrentUser('id') uid: string)                                            { return this.svc.clearCart(uid); }
  @Post('promo')                applyPromo(@CurrentUser('id') uid: string, @Body('code') code: string)               { return this.svc.applyPromoCode(uid, code); }
  @Delete('promo')              removePromo(@CurrentUser('id') uid: string)                                          { return this.svc.removePromoCode(uid); }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  imports:     [TypeOrmModule.forFeature([Cart, CartItem]), HotelsModule, VehiclesModule, DriverCarsModule, ActivitiesModule],
  controllers: [CartController],
  providers:   [CartService],
  exports:     [CartService],
})
export class CartModule {}