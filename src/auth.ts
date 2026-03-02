// ============================================================
// auth.ts — Entity · DTOs · JWT Strategy · Service · Controller · Module
// ============================================================

import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  Injectable,
  Logger,
  Module,
  NotFoundException,
  Post,
  Put,
  UnauthorizedException,
  UseGuards
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule, PassportStrategy } from '@nestjs/passport';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import * as crypto from 'crypto';
import { ExtractJwt, Strategy } from 'passport-jwt';
import {
  BeforeInsert, BeforeUpdate,
  Column, CreateDateColumn,
  Entity, PrimaryGeneratedColumn,
  Repository,
  UpdateDateColumn
} from 'typeorm';
import { CurrentUser, JwtAuthGuard, Public } from './common';

// ── Enums ─────────────────────────────────────────────────────────────────────
export enum UserRole {
  USER     = 'user',
  ADMIN    = 'admin',
  SUPPLIER = 'supplier',
}

// ── Entity ────────────────────────────────────────────────────────────────────
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'first_name', length: 100 }) firstName: string;
  @Column({ name: 'last_name', length: 100 })  lastName: string;
  @Column({ unique: true, length: 255 })        email: string;
  @Column({ nullable: true, length: 20 })       phone: string;
  @Column({ select: false })                    password: string;
  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER }) role: UserRole;
  @Column({ name: 'is_active', default: true })               isActive: boolean;
  @Column({ name: 'is_email_verified', default: false })       isEmailVerified: boolean;
  @Column({ name: 'email_verification_token', nullable: true, select: false }) emailVerificationToken: string;
  @Column({ name: 'password_reset_token', nullable: true, select: false })     passwordResetToken: string;
  @Column({ name: 'password_reset_expires', nullable: true, type: 'datetime', select: false }) passwordResetExpires: Date;
  @Column({ name: 'refresh_token', nullable: true, select: false, length: 512 }) refreshToken: string;
  @Column({ name: 'last_login', nullable: true, type: 'datetime' })  lastLogin: Date;
  @Column({ name: 'profile_picture', nullable: true })                profilePicture: string;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;

  @BeforeInsert() @BeforeUpdate()
  async hashPassword() {
    if (this.password) this.password = await bcrypt.hash(this.password, 12);
  }
  async validatePassword(plain: string) { return bcrypt.compare(plain, this.password); }
  get fullName() { return `${this.firstName} ${this.lastName}`; }
}

// ── DTOs ──────────────────────────────────────────────────────────────────────
export class RegisterDto {
  @IsString() @MaxLength(100) firstName: string;
  @IsString() @MaxLength(100) lastName: string;
  @IsEmail()                  email: string;
  @IsString() @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/, {
    message: 'Password must have uppercase, lowercase, number and special char',
  }) password: string;
  @IsOptional() @IsString()   phone?: string;
}
export class LoginDto {
  @IsEmail()  email: string;
  @IsString() password: string;
}
export class ForgotPasswordDto { @IsEmail() email: string; }
export class ResetPasswordDto {
  @IsString()              token: string;
  @IsString() @MinLength(8) password: string;
}
export class RefreshTokenDto { @IsString() refreshToken: string; }
export class UpdateProfileDto {
  @IsOptional() @IsString() @MaxLength(100) firstName?: string;
  @IsOptional() @IsString() @MaxLength(100) lastName?: string;
  @IsOptional() @IsString()                 phone?: string;
}
export class ChangePasswordDto {
  @IsString()              currentPassword: string;
  @IsString() @MinLength(8) newPassword: string;
}

// ── JWT Strategy ──────────────────────────────────────────────────────────────
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(cfg: ConfigService, @InjectRepository(User) private repo: Repository<User>) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: cfg.get<string>('JWT_SECRET'),
    });
  }
  async validate(payload: { sub: string }) {
    const user = await this.repo.findOne({ where: { id: payload.sub, isActive: true } });
    if (!user) throw new UnauthorizedException('User not found or inactive');
    return user;
  }
}

// ── Service ───────────────────────────────────────────────────────────────────
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private repo: Repository<User>,
    private jwt: JwtService,
    private cfg: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    if (await this.repo.findOne({ where: { email: dto.email } }))
      throw new ConflictException('Email already registered');
    const user = this.repo.create({ ...dto, emailVerificationToken: crypto.randomBytes(32).toString('hex') });
    await this.repo.save(user);
    return { user: this.clean(user), ...await this.tokens(user) };
  }

  async login(dto: LoginDto) {
    const user = await this.repo.findOne({
      where: { email: dto.email },
      select: ['id','email','firstName','lastName','password','role','isActive'],
    });
    if (!user || !(await user.validatePassword(dto.password)))
      throw new UnauthorizedException('Invalid email or password');
    if (!user.isActive) throw new UnauthorizedException('Account deactivated');
    user.lastLogin = new Date();
    const toks = await this.tokens(user);
    user.refreshToken = toks.refreshToken;
    await this.repo.save(user);
    return { user: this.clean(user), ...toks };
  }

  async refreshTokens(refreshToken: string) {
    try {
      const payload = this.jwt.verify(refreshToken, { secret: this.cfg.get('JWT_REFRESH_SECRET') });
      const user = await this.repo.findOne({ where: { id: payload.sub }, select: ['id','email','role','refreshToken','isActive'] });
      if (!user || user.refreshToken !== refreshToken) throw new Error();
      const toks = await this.tokens(user);
      await this.repo.update(user.id, { refreshToken: toks.refreshToken });
      return toks;
    } catch { throw new UnauthorizedException('Invalid or expired refresh token'); }
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.repo.findOne({ where: { email: dto.email } });
    if (user) {
      user.passwordResetToken   = crypto.randomBytes(32).toString('hex');
      user.passwordResetExpires = new Date(Date.now() + 3600000);
      await this.repo.save(user);
      // TODO: send email
    }
    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.repo.findOne({ where: { passwordResetToken: dto.token }, select: ['id','passwordResetExpires','password'] });
    if (!user || user.passwordResetExpires < new Date())
      throw new BadRequestException('Invalid or expired token');
    user.password             = dto.password;
    user.passwordResetToken   = null;
    user.passwordResetExpires = null;
    await this.repo.save(user);
    return { message: 'Password reset successfully' };
  }

  async getProfile(id: string) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return this.clean(user);
  }

  async updateProfile(id: string, dto: UpdateProfileDto) {
    await this.repo.update(id, dto);
    return this.getProfile(id);
  }

  async changePassword(id: string, dto: ChangePasswordDto) {
    const user = await this.repo.findOne({ where: { id }, select: ['id','password'] });
    if (!(await user.validatePassword(dto.currentPassword)))
      throw new BadRequestException('Current password incorrect');
    user.password = dto.newPassword;
    await this.repo.save(user);
    return { message: 'Password changed' };
  }

  private async tokens(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, { secret: this.cfg.get('JWT_SECRET'),         expiresIn: this.cfg.get('JWT_EXPIRES_IN', '7d') }),
      this.jwt.signAsync(payload, { secret: this.cfg.get('JWT_REFRESH_SECRET'), expiresIn: this.cfg.get('JWT_REFRESH_EXPIRES_IN', '30d') }),
    ]);
    return { accessToken, refreshToken };
  }

  private clean(user: User) {
    const { password, refreshToken, passwordResetToken, emailVerificationToken, ...safe } = user as any;
    return safe;
  }
}

// ── Controller ────────────────────────────────────────────────────────────────
@Controller('auth')
export class AuthController {
  constructor(private svc: AuthService) {}

  @Public() @Post('register')                        register(@Body() dto: RegisterDto)           { return this.svc.register(dto); }
  @Public() @Post('login') @HttpCode(200)            login(@Body() dto: LoginDto)                  { return this.svc.login(dto); }
  @Public() @Post('refresh') @HttpCode(200)          refresh(@Body() dto: RefreshTokenDto)         { return this.svc.refreshTokens(dto.refreshToken); }
  @Public() @Post('forgot-password') @HttpCode(200)  forgot(@Body() dto: ForgotPasswordDto)        { return this.svc.forgotPassword(dto); }
  @Public() @Post('reset-password') @HttpCode(200)   reset(@Body() dto: ResetPasswordDto)          { return this.svc.resetPassword(dto); }

  @UseGuards(JwtAuthGuard) @Get('profile')           getProfile(@CurrentUser('id') id: string)     { return this.svc.getProfile(id); }
  @UseGuards(JwtAuthGuard) @Put('profile')           updateProfile(@CurrentUser('id') id: string, @Body() dto: UpdateProfileDto) { return this.svc.updateProfile(id, dto); }
  @UseGuards(JwtAuthGuard) @Post('change-password')  changePwd(@CurrentUser('id') id: string, @Body() dto: ChangePasswordDto)   { return this.svc.changePassword(id, dto); }
}

// ── Module ────────────────────────────────────────────────────────────────────
@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject:  [ConfigService],
      useFactory: (c: ConfigService) => ({ secret: c.get('JWT_SECRET'), signOptions: { expiresIn: c.get('JWT_EXPIRES_IN', '7d') } }),
    }),
  ],
  controllers: [AuthController],
  providers:   [AuthService, JwtStrategy],
  exports:     [AuthService, JwtModule, TypeOrmModule],
})
export class AuthModule {}