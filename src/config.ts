// ============================================================
// config.ts — Database · Redis · MapsService (Render Ready)
// ============================================================

import { CacheModuleOptions } from '@nestjs/cache-manager';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import axios from 'axios';

// ── Database Config ───────────────────────────────────────────────────────────
export const databaseConfig = (c: ConfigService): TypeOrmModuleOptions => {
  const isProduction = c.get('NODE_ENV') === 'production';
  const useSSL       = c.get('DB_SSL') === 'true';

  const base: TypeOrmModuleOptions = {
    type:             'mysql',
    host:             c.get('DB_HOST',     'localhost'),
    port:             c.get<number>('DB_PORT', 3306),
    username:         c.get('DB_USERNAME', 'root'),
    password:         c.get('DB_PASSWORD', ''),
    database:         c.get('DB_DATABASE', 'travel_marketplace'),
    autoLoadEntities: true,
    synchronize:      !isProduction,
    migrationsRun:    isProduction,
    logging:          !isProduction,
    charset:          'utf8mb4_unicode_ci',
    timezone:         '+05:30',
    extra: {
      connectionLimit: 10,
      connectTimeout:  60000,
    },
    retryAttempts: 5,
    retryDelay:    3000,
  };

  // ✅ Add SSL separately to avoid spread operator issues
  if (useSSL) {
    (base as any).ssl = { rejectUnauthorized: false };
  }

  return base;
};

// ── Redis Config ──────────────────────────────────────────────────────────────
// ✅ Uses in-memory cache — works on Render free tier without Redis
export const redisConfig = async (c: ConfigService): Promise<CacheModuleOptions> => {
  return {
    ttl: c.get<number>('REDIS_TTL', 3600),
    max: 1000,
  };
};

// ── Maps Service ──────────────────────────────────────────────────────────────
export interface DistanceResult {
  distanceMeters:  number;
  distanceKm:      number;
  durationSeconds: number;
  durationMinutes: number;
}

@Injectable()
export class MapsService {
  private readonly logger = new Logger(MapsService.name);
  private readonly apiKey: string;
  private readonly base = 'https://maps.googleapis.com/maps/api';

  constructor(private cfg: ConfigService) {
    this.apiKey = cfg.get<string>('GOOGLE_MAPS_API_KEY');
  }

  async getDistance(
    origin:      string | { lat: number; lng: number },
    destination: string | { lat: number; lng: number },
    mode: 'driving' | 'walking' | 'transit' = 'driving',
  ): Promise<DistanceResult> {
    const orig = typeof origin      === 'string' ? origin      : `${origin.lat},${origin.lng}`;
    const dest = typeof destination === 'string' ? destination : `${destination.lat},${destination.lng}`;

    const res = await axios.get(`${this.base}/distancematrix/json`, {
      params: {
        origins:      orig,
        destinations: dest,
        mode,
        key:          this.apiKey,
        units:        'metric',
        region:       'IN',
      },
    });

    const el = res.data?.rows?.[0]?.elements?.[0];
    if (el?.status !== 'OK') throw new Error(`Maps error: ${el?.status}`);

    return {
      distanceMeters:  el.distance.value,
      distanceKm:      Math.round((el.distance.value / 1000) * 10) / 10,
      durationSeconds: el.duration.value,
      durationMinutes: Math.round(el.duration.value / 60),
    };
  }

  async geocode(address: string) {
    const res = await axios.get(`${this.base}/geocode/json`, {
      params: { address, key: this.apiKey, region: 'IN' },
    });
    const result = res.data?.results?.[0];
    if (!result) throw new Error('No results');
    return {
      lat:              result.geometry.location.lat,
      lng:              result.geometry.location.lng,
      formattedAddress: result.formatted_address,
    };
  }

  async autocomplete(input: string, types = '(cities)'): Promise<any[]> {
    try {
      const res = await axios.get(`${this.base}/place/autocomplete/json`, {
        params: {
          input,
          key:        this.apiKey,
          types,
          components: 'country:in',
          language:   'en',
        },
      });
      return res.data?.predictions || [];
    } catch {
      return [];
    }
  }

  calculatePerKmFare(
    distanceKm: number,
    baseFare:   number,
    perKmRate:  number,
    minKm = 0,
  ): number {
    return Math.round(baseFare + Math.max(distanceKm, minKm) * perKmRate);
  }
}