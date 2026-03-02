// ============================================================
// payment.ts — Order · Payment entities · Service · Controller · Module
// ============================================================

import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers, HttpCode, HttpStatus,
  Injectable,
  Logger,
  Module,
  NotFoundException,
  Param,
  Post,
  Query, UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import * as crypto from 'crypto';
import Razorpay from 'razorpay';
import {
  Column, CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne, OneToMany,
  PrimaryGeneratedColumn,
  Repository,
  UpdateDateColumn,
} from 'typeorm';
import { ActivitiesModule, ActivitiesService } from './activities';
import { User } from './auth';
import { CartItemType, CartModule, CartService } from './cart';
import { CurrentUser, JwtAuthGuard, Public } from './common';
import { DriverCarsModule, DriverCarsService } from './driver-cars';
import { HotelsModule, HotelsService } from './hotels';
import { VehiclesModule, VehiclesService } from './vehicles';

// ── Enums ─────────────────────────────────────────────────────────────────────
export enum OrderStatus    { PENDING='pending', PAYMENT_PENDING='payment_pending', CONFIRMED='confirmed', FAILED='failed', CANCELLED='cancelled', REFUNDED='refunded' }
export enum PaymentGateway { RAZORPAY='razorpay', STRIPE='stripe', UPI='upi' }
export enum PaymentStatus  { PENDING='pending', PROCESSING='processing', SUCCESS='success', FAILED='failed', REFUNDED='refunded' }

// ── Order Entity ──────────────────────────────────────────────────────────────
@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'order_number', unique: true, length: 30 }) orderNumber: string;
  @Column({ name: 'user_id' }) userId: string;
  @ManyToOne(() => User) @JoinColumn({ name: 'user_id' }) user: User;
  @Column({ name: 'cart_snapshot', type: 'longtext' }) cartSnapshot: string;
  @Column({ name: 'contact_name', length: 200 }) contactName: string;
  @Column({ name: 'contact_email', length: 255 }) contactEmail: string;
  @Column({ name: 'contact_phone', length: 20 }) contactPhone: string;
  @Column({ name: 'subtotal', type: 'decimal', precision: 10, scale: 2 }) subtotal: number;
  @Column({ name: 'tax_total', type: 'decimal', precision: 10, scale: 2, default: 0 }) taxTotal: number;
  @Column({ name: 'discount_amount', type: 'decimal', precision: 10, scale: 2, default: 0 }) discountAmount: number;
  @Column({ name: 'grand_total', type: 'decimal', precision: 10, scale: 2 }) grandTotal: number;
  @Column({ name: 'promo_code', nullable: true, length: 50 }) promoCode: string;
  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING }) status: OrderStatus;
  @OneToMany(() => Payment, (p) => p.order, { cascade: true }) payments: Payment[];
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── Payment Entity ────────────────────────────────────────────────────────────
@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'order_id' }) orderId: string;
  @ManyToOne(() => Order, (o) => o.payments) @JoinColumn({ name: 'order_id' }) order: Order;
  @Column({ type: 'enum', enum: PaymentGateway }) gateway: PaymentGateway;
  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING }) status: PaymentStatus;
  @Column({ name: 'gateway_order_id', nullable: true, length: 200 }) gatewayOrderId: string;
  @Column({ name: 'gateway_payment_id', nullable: true, length: 200 }) gatewayPaymentId: string;
  @Column({ name: 'gateway_signature', nullable: true, length: 500 }) gatewaySignature: string;
  @Column({ name: 'amount', type: 'decimal', precision: 10, scale: 2 }) amount: number;
  @Column({ name: 'currency', default: 'INR', length: 10 }) currency: string;
  @Column({ name: 'failure_reason', nullable: true, type: 'text' }) failureReason: string;
  @Column({ name: 'refund_id', nullable: true, length: 200 }) refundId: string;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);
  private rzp: any;

  constructor(
    @InjectRepository(Order)   private orderRepo: Repository<Order>,
    @InjectRepository(Payment) private paymentRepo: Repository<Payment>,
    private cfg:        ConfigService,
    private cartSvc:    CartService,
    private hotels:     HotelsService,
    private vehicles:   VehiclesService,
    private driverCars: DriverCarsService,
    private activities: ActivitiesService,
  ) {
    this.rzp = new Razorpay({ key_id: cfg.get('RAZORPAY_KEY_ID'), key_secret: cfg.get('RAZORPAY_KEY_SECRET') });
  }

  // Step 1: Create order from cart
  async createOrder(userId: string, contact: { name:string; email:string; phone:string }) {
    const cart = await this.cartSvc.getCartForCheckout(userId);
    if (!cart.allItems?.length) throw new BadRequestException('Cart is empty');

    const orderNumber = 'ORD' + Date.now().toString(36).toUpperCase();
    const order = await this.orderRepo.save(this.orderRepo.create({
      orderNumber, userId,
      cartSnapshot: JSON.stringify(cart),
      contactName: contact.name, contactEmail: contact.email, contactPhone: contact.phone,
      subtotal: cart.totals.subtotal, taxTotal: cart.totals.taxTotal,
      discountAmount: cart.totals.discount, grandTotal: cart.totals.grandTotal,
      promoCode: cart.promoCode, status: OrderStatus.PAYMENT_PENDING,
    }));

    const rzpOrder = await this.rzp.orders.create({
      amount: Math.round(cart.totals.grandTotal * 100), currency: 'INR',
      receipt: orderNumber, notes: { orderId: order.id, userId },
    });

    await this.paymentRepo.save(this.paymentRepo.create({
      orderId: order.id, gateway: PaymentGateway.RAZORPAY,
      status: PaymentStatus.PENDING, gatewayOrderId: rzpOrder.id,
      amount: cart.totals.grandTotal, currency: 'INR',
    }));

    return { order, razorpay: { orderId: rzpOrder.id, amount: rzpOrder.amount, currency: rzpOrder.currency, keyId: this.cfg.get('RAZORPAY_KEY_ID') } };
  }

  // Step 2: Verify payment & create all bookings
  async verifyPayment(data: { userId:string; orderId:string; razorpayOrderId:string; razorpayPaymentId:string; razorpaySignature:string }) {
    const { userId, orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = data;

    const expected = crypto.createHmac('sha256', this.cfg.get('RAZORPAY_KEY_SECRET'))
      .update(`${razorpayOrderId}|${razorpayPaymentId}`).digest('hex');
    if (expected !== razorpaySignature) throw new BadRequestException('Payment signature verification failed');

    const order = await this.orderRepo.findOne({ where: { id: orderId, userId } });
    if (!order) throw new NotFoundException('Order not found');

    await this.paymentRepo.update({ orderId, gatewayOrderId: razorpayOrderId }, {
      status: PaymentStatus.SUCCESS, gatewayPaymentId: razorpayPaymentId, gatewaySignature: razorpaySignature,
    });
    await this.orderRepo.update(orderId, { status: OrderStatus.CONFIRMED });

    const cart     = JSON.parse(order.cartSnapshot);
    const bookings = await this.createBookings(userId, cart, orderId);
    await this.cartSvc.clearCart(userId);
    // TODO: send confirmation email/SMS

    return { message: 'Payment verified & bookings confirmed!', orderNumber: order.orderNumber, bookings };
  }

  private async createBookings(userId: string, cart: any, orderId: string) {
    const bookings: any[] = [];
    for (const item of cart.allItems || []) {
      try {
        switch (item.serviceType) {
          case CartItemType.HOTEL:
            bookings.push({ type: 'hotel', booking: await this.hotels.createBooking({ userId, roomId: item.serviceId, checkIn: item.details.checkIn, checkOut: item.details.checkOut, guests: item.details.guests||2, rooms: item.details.rooms||1, orderId }) }); break;
          case CartItemType.VEHICLE:
            bookings.push({ type: 'vehicle', booking: await this.vehicles.createBooking({ userId, vehicleId: item.serviceId, pickupDate: item.details.pickupDate, returnDate: item.details.returnDate, pickupLocation: item.details.pickupLocation||'', orderId }) }); break;
          case CartItemType.DRIVER_CAR:
            bookings.push({ type: 'driver_car', booking: await this.driverCars.createBooking({ userId, driverCarId: item.serviceId, tripDate: item.details.tripDate, tripDays: item.details.tripDays||1, pickupLocation: item.details.pickupLocation||'', dropLocation: item.details.dropLocation, stops: item.details.stops, estimatedKm: item.details.estimatedKm||0, orderId }) }); break;
          case CartItemType.ACTIVITY:
            bookings.push({ type: 'activity', booking: await this.activities.createBooking({ userId, activityId: item.serviceId, activityDate: item.details.activityDate, participants: item.details.participants||1, orderId }) }); break;
        }
      } catch (e) { this.logger.error(`Booking failed for ${item.serviceType}: ${e.message}`); }
    }
    return bookings;
  }

  async handleWebhook(body: any, signature: string) {
    const expected = crypto.createHmac('sha256', this.cfg.get('RAZORPAY_WEBHOOK_SECRET'))
      .update(JSON.stringify(body)).digest('hex');
    if (expected !== signature) throw new BadRequestException('Invalid webhook signature');
    if (body.event === 'payment.captured') {
      await this.paymentRepo.update({ gatewayOrderId: body.payload?.payment?.entity?.order_id }, {
        status: PaymentStatus.SUCCESS, gatewayPaymentId: body.payload?.payment?.entity?.id,
      });
    }
    return { status: 'ok' };
  }

  async getOrder(id: string, userId: string) {
    const o = await this.orderRepo.findOne({ where: { id, userId }, relations: ['payments'] });
    if (!o) throw new NotFoundException('Order not found');
    return o;
  }

  async getUserOrders(userId: string, page=1, limit=10) {
    const [data, total] = await this.orderRepo.findAndCount({
      where: { userId }, relations: ['payments'],
      order: { createdAt: 'DESC' }, skip: (page-1)*limit, take: limit,
    });
    return { data, total, page, limit };
  }

  async initiateRefund(orderId: string, userId: string, reason?: string) {
    const order = await this.getOrder(orderId, userId);
    if (order.status !== OrderStatus.CONFIRMED) throw new BadRequestException('Only confirmed orders can be refunded');
    const payment = order.payments?.find(p => p.status === PaymentStatus.SUCCESS);
    if (!payment) throw new BadRequestException('No successful payment found');
    try {
      const refund = await this.rzp.payments.refund(payment.gatewayPaymentId, {
        amount: Math.round(Number(payment.amount)*100),
        notes: { reason: reason||'Customer refund', orderId },
      });
      await this.paymentRepo.update(payment.id, { status: PaymentStatus.REFUNDED, refundId: refund.id });
      await this.orderRepo.update(orderId, { status: OrderStatus.REFUNDED });
      return { message: 'Refund initiated', refundId: refund.id };
    } catch (e) { throw new BadRequestException('Refund failed: ' + e.message); }
  }
}

// ── Controller ────────────────────────────────────────────────────────────────
@Controller('payment')
export class PaymentController {
  constructor(private svc: PaymentService) {}

  @UseGuards(JwtAuthGuard) @Post('create-order')
  createOrder(@CurrentUser('id') uid: string, @Body() contact: { name:string; email:string; phone:string }) { return this.svc.createOrder(uid, contact); }

  @UseGuards(JwtAuthGuard) @Post('verify') @HttpCode(HttpStatus.OK)
  verify(@CurrentUser('id') uid: string, @Body() body: { orderId:string; razorpayOrderId:string; razorpayPaymentId:string; razorpaySignature:string }) { return this.svc.verifyPayment({ userId: uid, ...body }); }

  @Public() @Post('webhook/razorpay') @HttpCode(HttpStatus.OK)
  webhook(@Body() body: any, @Headers('x-razorpay-signature') sig: string) { return this.svc.handleWebhook(body, sig); }

  @UseGuards(JwtAuthGuard) @Get('orders')
  getOrders(@CurrentUser('id') uid: string, @Query('page') p=1, @Query('limit') l=10) { return this.svc.getUserOrders(uid,+p,+l); }

  @UseGuards(JwtAuthGuard) @Get('orders/:id')
  getOrder(@Param('id') id: string, @CurrentUser('id') uid: string) { return this.svc.getOrder(id, uid); }

  @UseGuards(JwtAuthGuard) @Post('orders/:id/refund')
  refund(@Param('id') id: string, @CurrentUser('id') uid: string, @Body('reason') reason?: string) { return this.svc.initiateRefund(id, uid, reason); }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  imports:     [TypeOrmModule.forFeature([Order, Payment]), CartModule, HotelsModule, VehiclesModule, DriverCarsModule, ActivitiesModule],
  controllers: [PaymentController],
  providers:   [PaymentService],
  exports:     [PaymentService],
})
export class PaymentModule {}