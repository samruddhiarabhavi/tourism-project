-- ============================================================
-- TRAVEL MARKETPLACE - Complete MySQL Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS travel_marketplace
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE travel_marketplace;

-- ============================================================
-- 1. USERS
-- ============================================================
CREATE TABLE users (
  id                        VARCHAR(36)   NOT NULL,
  first_name                VARCHAR(100)  NOT NULL,
  last_name                 VARCHAR(100)  NOT NULL,
  email                     VARCHAR(255)  NOT NULL,
  phone                     VARCHAR(20)   NULL,
  password                  VARCHAR(255)  NOT NULL,
  role                      ENUM('user','admin','supplier') NOT NULL DEFAULT 'user',
  is_active                 TINYINT       NOT NULL DEFAULT 1,
  is_email_verified         TINYINT       NOT NULL DEFAULT 0,
  email_verification_token  VARCHAR(255)  NULL,
  password_reset_token      VARCHAR(255)  NULL,
  password_reset_expires    DATETIME      NULL,
  refresh_token             VARCHAR(512)  NULL,
  last_login                DATETIME      NULL,
  profile_picture           VARCHAR(255)  NULL,
  created_at                DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at                DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  INDEX idx_users_role (role),
  INDEX idx_users_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 2. DESTINATIONS
-- ============================================================
CREATE TABLE destinations (
  id                VARCHAR(36)     NOT NULL,
  name              VARCHAR(200)    NOT NULL,
  slug              VARCHAR(200)    NOT NULL,
  lat               DECIMAL(10,8)   NOT NULL,
  lng               DECIMAL(11,8)   NOT NULL,
  region            VARCHAR(100)    NOT NULL,
  state             VARCHAR(100)    NULL,
  country           VARCHAR(100)    NOT NULL DEFAULT 'India',
  description       TEXT            NULL,
  best_time_to_visit VARCHAR(200)   NULL,
  images            TEXT            NULL,
  hero_image        VARCHAR(255)    NULL,
  top_spots         TEXT            NULL,
  tags              TEXT            NULL,
  is_popular        TINYINT         NOT NULL DEFAULT 0,
  is_trending       TINYINT         NOT NULL DEFAULT 0,
  is_active         TINYINT         NOT NULL DEFAULT 1,
  hotels_count      INT             NOT NULL DEFAULT 0,
  activities_count  INT             NOT NULL DEFAULT 0,
  created_at        DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at        DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  UNIQUE KEY uq_destinations_slug (slug),
  INDEX idx_destinations_region (region),
  INDEX idx_destinations_name (name),
  INDEX idx_destinations_is_popular (is_popular),
  INDEX idx_destinations_is_trending (is_trending)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 3. HOTELS
-- ============================================================
CREATE TABLE hotels (
  id                    VARCHAR(36)     NOT NULL,
  destination_id        VARCHAR(36)     NOT NULL,
  name                  VARCHAR(300)    NOT NULL,
  description           TEXT            NULL,
  address               VARCHAR(500)    NOT NULL,
  lat                   DECIMAL(10,8)   NULL,
  lng                   DECIMAL(11,8)   NULL,
  distance_from_center  DECIMAL(5,2)    NULL,
  stars                 INT             NOT NULL DEFAULT 3,
  rating                DECIMAL(3,1)    NOT NULL DEFAULT 0.0,
  review_count          INT             NOT NULL DEFAULT 0,
  amenities             TEXT            NULL,
  images                TEXT            NULL,
  cover_image           VARCHAR(255)    NULL,
  check_in_time         VARCHAR(10)     NOT NULL DEFAULT '14:00',
  check_out_time        VARCHAR(10)     NOT NULL DEFAULT '12:00',
  cancellation_policy   TEXT            NULL,
  is_active             TINYINT         NOT NULL DEFAULT 1,
  is_featured           TINYINT         NOT NULL DEFAULT 0,
  supplier_id           VARCHAR(36)     NULL,
  created_at            DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at            DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  INDEX idx_hotels_destination (destination_id),
  INDEX idx_hotels_stars (stars),
  INDEX idx_hotels_rating (rating),
  INDEX idx_hotels_is_featured (is_featured),
  CONSTRAINT fk_hotels_destination FOREIGN KEY (destination_id) REFERENCES destinations(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 4. ROOMS
-- ============================================================
CREATE TABLE rooms (
  id                VARCHAR(36)     NOT NULL,
  hotel_id          VARCHAR(36)     NOT NULL,
  name              VARCHAR(200)    NOT NULL,
  type              ENUM('standard','deluxe','suite','premium','villa') NOT NULL DEFAULT 'standard',
  description       TEXT            NULL,
  price_per_night   DECIMAL(10,2)   NOT NULL,
  discount_percent  DECIMAL(5,2)    NOT NULL DEFAULT 0.00,
  max_occupancy     INT             NOT NULL DEFAULT 2,
  bed_type          VARCHAR(100)    NULL,
  amenities         TEXT            NULL,
  images            TEXT            NULL,
  total_rooms       INT             NOT NULL DEFAULT 1,
  tax_percent       DECIMAL(5,2)    NOT NULL DEFAULT 12.00,
  is_active         TINYINT         NOT NULL DEFAULT 1,
  created_at        DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at        DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  INDEX idx_rooms_hotel (hotel_id),
  INDEX idx_rooms_type (type),
  INDEX idx_rooms_price (price_per_night),
  CONSTRAINT fk_rooms_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 5. HOTEL BOOKINGS
-- ============================================================
CREATE TABLE hotel_bookings (
  id                  VARCHAR(36)     NOT NULL,
  booking_reference   VARCHAR(20)     NOT NULL,
  user_id             VARCHAR(36)     NOT NULL,
  hotel_id            VARCHAR(36)     NOT NULL,
  room_id             VARCHAR(36)     NOT NULL,
  check_in            DATE            NOT NULL,
  check_out           DATE            NOT NULL,
  nights              INT             NOT NULL,
  guests_count        INT             NOT NULL DEFAULT 1,
  rooms_count         INT             NOT NULL DEFAULT 1,
  price_per_night     DECIMAL(10,2)   NOT NULL,
  subtotal            DECIMAL(10,2)   NOT NULL,
  tax_amount          DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  total_amount        DECIMAL(10,2)   NOT NULL,
  special_requests    TEXT            NULL,
  status              ENUM('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
  order_id            VARCHAR(36)     NULL,
  created_at          DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at          DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  UNIQUE KEY uq_hotel_bookings_ref (booking_reference),
  INDEX idx_hotel_bookings_user (user_id),
  INDEX idx_hotel_bookings_hotel (hotel_id),
  INDEX idx_hotel_bookings_status (status),
  INDEX idx_hotel_bookings_check_in (check_in),
  CONSTRAINT fk_hotel_bookings_user  FOREIGN KEY (user_id)  REFERENCES users(id),
  CONSTRAINT fk_hotel_bookings_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id),
  CONSTRAINT fk_hotel_bookings_room  FOREIGN KEY (room_id)  REFERENCES rooms(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 6. VEHICLES (Self-Drive Rentals)
-- ============================================================
CREATE TABLE vehicles (
  id                VARCHAR(36)     NOT NULL,
  destination_id    VARCHAR(36)     NULL,
  name              VARCHAR(200)    NOT NULL,
  brand             VARCHAR(100)    NOT NULL,
  model             VARCHAR(100)    NOT NULL,
  type              ENUM('hatchback','sedan','suv','luxury','minivan','bike') NOT NULL DEFAULT 'sedan',
  fuel_type         ENUM('petrol','diesel','electric','cng') NOT NULL DEFAULT 'petrol',
  seating_capacity  INT             NOT NULL DEFAULT 5,
  price_per_day     DECIMAL(10,2)   NOT NULL,
  discount_percent  DECIMAL(5,2)    NOT NULL DEFAULT 0.00,
  transmission      VARCHAR(20)     NOT NULL DEFAULT 'manual',
  year              INT             NULL,
  min_age           INT             NOT NULL DEFAULT 21,
  requires_license  TINYINT         NOT NULL DEFAULT 1,
  features          TEXT            NULL,
  images            TEXT            NULL,
  cover_image       VARCHAR(255)    NULL,
  total_units       INT             NOT NULL DEFAULT 1,
  tax_percent       DECIMAL(5,2)    NOT NULL DEFAULT 18.00,
  is_active         TINYINT         NOT NULL DEFAULT 1,
  supplier_id       VARCHAR(36)     NULL,
  created_at        DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at        DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  INDEX idx_vehicles_destination (destination_id),
  INDEX idx_vehicles_type (type),
  INDEX idx_vehicles_price (price_per_day),
  CONSTRAINT fk_vehicles_destination FOREIGN KEY (destination_id) REFERENCES destinations(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 7. VEHICLE BOOKINGS
-- ============================================================
CREATE TABLE vehicle_bookings (
  id                  VARCHAR(36)     NOT NULL,
  booking_reference   VARCHAR(20)     NOT NULL,
  user_id             VARCHAR(36)     NOT NULL,
  vehicle_id          VARCHAR(36)     NOT NULL,
  pickup_date         DATETIME        NOT NULL,
  return_date         DATETIME        NOT NULL,
  days                INT             NOT NULL,
  price_per_day       DECIMAL(10,2)   NOT NULL,
  subtotal            DECIMAL(10,2)   NOT NULL,
  tax_amount          DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  total_amount        DECIMAL(10,2)   NOT NULL,
  pickup_location     VARCHAR(500)    NULL,
  return_location     VARCHAR(500)    NULL,
  status              ENUM('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
  order_id            VARCHAR(36)     NULL,
  created_at          DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at          DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  UNIQUE KEY uq_vehicle_bookings_ref (booking_reference),
  INDEX idx_vehicle_bookings_user (user_id),
  INDEX idx_vehicle_bookings_vehicle (vehicle_id),
  INDEX idx_vehicle_bookings_status (status),
  CONSTRAINT fk_vehicle_bookings_user    FOREIGN KEY (user_id)    REFERENCES users(id),
  CONSTRAINT fk_vehicle_bookings_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 8. DRIVER CARS (Per-KM Tours)
-- ============================================================
CREATE TABLE driver_cars (
  id                        VARCHAR(36)     NOT NULL,
  destination_id            VARCHAR(36)     NULL,
  name                      VARCHAR(200)    NOT NULL,
  brand                     VARCHAR(100)    NOT NULL,
  type                      ENUM('hatchback','sedan','suv','tempo_traveller','luxury','bus') NOT NULL DEFAULT 'sedan',
  seating_capacity          INT             NOT NULL DEFAULT 4,
  base_fare                 DECIMAL(10,2)   NOT NULL,
  per_km_price              DECIMAL(8,2)    NOT NULL,
  min_km_per_day            INT             NOT NULL DEFAULT 250,
  driver_allowance_per_day  DECIMAL(8,2)    NOT NULL DEFAULT 250.00,
  night_allowance           DECIMAL(8,2)    NOT NULL DEFAULT 300.00,
  images                    TEXT            NULL,
  cover_image               VARCHAR(255)    NULL,
  tax_percent               DECIMAL(5,2)    NOT NULL DEFAULT 5.00,
  is_active                 TINYINT         NOT NULL DEFAULT 1,
  supplier_id               VARCHAR(36)     NULL,
  created_at                DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at                DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  INDEX idx_driver_cars_destination (destination_id),
  INDEX idx_driver_cars_type (type),
  CONSTRAINT fk_driver_cars_destination FOREIGN KEY (destination_id) REFERENCES destinations(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 9. DRIVER CAR BOOKINGS
-- ============================================================
CREATE TABLE driver_car_bookings (
  id                  VARCHAR(36)     NOT NULL,
  booking_reference   VARCHAR(20)     NOT NULL,
  user_id             VARCHAR(36)     NOT NULL,
  driver_car_id       VARCHAR(36)     NOT NULL,
  trip_date           DATE            NOT NULL,
  trip_days           INT             NOT NULL DEFAULT 1,
  pickup_location     VARCHAR(500)    NOT NULL,
  stops               TEXT            NULL,
  drop_location       VARCHAR(500)    NULL,
  estimated_km        DECIMAL(8,2)    NOT NULL,
  actual_km           DECIMAL(8,2)    NULL,
  base_fare           DECIMAL(10,2)   NOT NULL,
  km_charge           DECIMAL(10,2)   NOT NULL,
  driver_allowance    DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  subtotal            DECIMAL(10,2)   NOT NULL,
  tax_amount          DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  total_amount        DECIMAL(10,2)   NOT NULL,
  status              ENUM('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
  order_id            VARCHAR(36)     NULL,
  created_at          DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at          DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  UNIQUE KEY uq_driver_car_bookings_ref (booking_reference),
  INDEX idx_driver_car_bookings_user (user_id),
  INDEX idx_driver_car_bookings_car (driver_car_id),
  INDEX idx_driver_car_bookings_status (status),
  CONSTRAINT fk_driver_car_bookings_user FOREIGN KEY (user_id)       REFERENCES users(id),
  CONSTRAINT fk_driver_car_bookings_car  FOREIGN KEY (driver_car_id) REFERENCES driver_cars(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 10. ACTIVITIES
-- ============================================================
CREATE TABLE activities (
  id                VARCHAR(36)     NOT NULL,
  destination_id    VARCHAR(36)     NOT NULL,
  title             VARCHAR(300)    NOT NULL,
  description       TEXT            NULL,
  type              ENUM('adventure','sightseeing','water_sports','trekking','cultural','food_tour','wellness','photography','other') NOT NULL DEFAULT 'sightseeing',
  images            TEXT            NULL,
  cover_image       VARCHAR(255)    NULL,
  price_per_person  DECIMAL(10,2)   NOT NULL,
  discount_percent  DECIMAL(5,2)    NOT NULL DEFAULT 0.00,
  duration_hours    DECIMAL(5,1)    NOT NULL DEFAULT 2.0,
  max_participants  INT             NOT NULL DEFAULT 20,
  min_age           INT             NULL,
  includes          TEXT            NULL,
  excludes          TEXT            NULL,
  meeting_point     VARCHAR(500)    NULL,
  start_time        VARCHAR(10)     NULL,
  available_days    TEXT            NULL,
  rating            DECIMAL(3,1)    NOT NULL DEFAULT 0.0,
  review_count      INT             NOT NULL DEFAULT 0,
  tax_percent       DECIMAL(5,2)    NOT NULL DEFAULT 5.00,
  is_active         TINYINT         NOT NULL DEFAULT 1,
  supplier_id       VARCHAR(36)     NULL,
  created_at        DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at        DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  INDEX idx_activities_destination (destination_id),
  INDEX idx_activities_type (type),
  INDEX idx_activities_price (price_per_person),
  INDEX idx_activities_rating (rating),
  CONSTRAINT fk_activities_destination FOREIGN KEY (destination_id) REFERENCES destinations(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 11. ACTIVITY BOOKINGS
-- ============================================================
CREATE TABLE activity_bookings (
  id                  VARCHAR(36)     NOT NULL,
  booking_reference   VARCHAR(20)     NOT NULL,
  user_id             VARCHAR(36)     NOT NULL,
  activity_id         VARCHAR(36)     NOT NULL,
  activity_date       DATE            NOT NULL,
  participants        INT             NOT NULL DEFAULT 1,
  price_per_person    DECIMAL(10,2)   NOT NULL,
  subtotal            DECIMAL(10,2)   NOT NULL,
  tax_amount          DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  total_amount        DECIMAL(10,2)   NOT NULL,
  status              ENUM('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
  order_id            VARCHAR(36)     NULL,
  created_at          DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at          DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  UNIQUE KEY uq_activity_bookings_ref (booking_reference),
  INDEX idx_activity_bookings_user (user_id),
  INDEX idx_activity_bookings_activity (activity_id),
  INDEX idx_activity_bookings_date (activity_date),
  INDEX idx_activity_bookings_status (status),
  CONSTRAINT fk_activity_bookings_user     FOREIGN KEY (user_id)     REFERENCES users(id),
  CONSTRAINT fk_activity_bookings_activity FOREIGN KEY (activity_id) REFERENCES activities(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 12. CARTS
-- ============================================================
CREATE TABLE carts (
  id                VARCHAR(36)     NOT NULL,
  user_id           VARCHAR(36)     NULL,
  session_id        VARCHAR(255)    NULL,
  promo_code        VARCHAR(50)     NULL,
  discount_amount   DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  is_active         TINYINT         NOT NULL DEFAULT 1,
  created_at        DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at        DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  UNIQUE KEY uq_carts_user (user_id),
  INDEX idx_carts_session (session_id),
  CONSTRAINT fk_carts_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 13. CART ITEMS
-- ============================================================
CREATE TABLE cart_items (
  id            VARCHAR(36)     NOT NULL,
  cart_id       VARCHAR(36)     NOT NULL,
  service_type  ENUM('hotel','vehicle','driver_car','activity') NOT NULL,
  service_id    VARCHAR(36)     NOT NULL,
  details       TEXT            NOT NULL,
  unit_price    DECIMAL(10,2)   NOT NULL,
  quantity      INT             NOT NULL DEFAULT 1,
  subtotal      DECIMAL(10,2)   NOT NULL,
  tax_amount    DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  total_amount  DECIMAL(10,2)   NOT NULL,
  supplier_id   VARCHAR(36)     NULL,
  created_at    DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at    DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  INDEX idx_cart_items_cart (cart_id),
  INDEX idx_cart_items_service (service_type, service_id),
  CONSTRAINT fk_cart_items_cart FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 14. ORDERS
-- ============================================================
CREATE TABLE orders (
  id              VARCHAR(36)     NOT NULL,
  order_number    VARCHAR(30)     NOT NULL,
  user_id         VARCHAR(36)     NOT NULL,
  cart_snapshot   LONGTEXT        NOT NULL,
  contact_name    VARCHAR(200)    NOT NULL,
  contact_email   VARCHAR(255)    NOT NULL,
  contact_phone   VARCHAR(20)     NOT NULL,
  subtotal        DECIMAL(10,2)   NOT NULL,
  tax_total       DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  discount_amount DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  grand_total     DECIMAL(10,2)   NOT NULL,
  promo_code      VARCHAR(50)     NULL,
  status          ENUM('pending','payment_pending','confirmed','failed','cancelled','refunded') NOT NULL DEFAULT 'pending',
  created_at      DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at      DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  UNIQUE KEY uq_orders_number (order_number),
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_status (status),
  INDEX idx_orders_created (created_at),
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 15. PAYMENTS
-- ============================================================
CREATE TABLE payments (
  id                    VARCHAR(36)     NOT NULL,
  order_id              VARCHAR(36)     NOT NULL,
  gateway               ENUM('razorpay','stripe','upi') NOT NULL,
  status                ENUM('pending','processing','success','failed','refunded') NOT NULL DEFAULT 'pending',
  gateway_order_id      VARCHAR(200)    NULL,
  gateway_payment_id    VARCHAR(200)    NULL,
  gateway_signature     VARCHAR(500)    NULL,
  amount                DECIMAL(10,2)   NOT NULL,
  currency              VARCHAR(10)     NOT NULL DEFAULT 'INR',
  failure_reason        TEXT            NULL,
  refund_id             VARCHAR(200)    NULL,
  created_at            DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at            DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  INDEX idx_payments_order (order_id),
  INDEX idx_payments_status (status),
  INDEX idx_payments_gateway_order (gateway_order_id),
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 16. REVIEWS
-- ============================================================
CREATE TABLE reviews (
  id            VARCHAR(36)     NOT NULL,
  user_id       VARCHAR(36)     NOT NULL,
  service_type  ENUM('hotel','vehicle','driver_car','activity') NOT NULL,
  service_id    VARCHAR(36)     NOT NULL,
  booking_id    VARCHAR(36)     NOT NULL,
  rating        INT             NOT NULL COMMENT '1 to 5',
  title         VARCHAR(200)    NULL,
  comment       TEXT            NULL,
  is_verified   TINYINT         NOT NULL DEFAULT 0,
  is_active     TINYINT         NOT NULL DEFAULT 1,
  created_at    DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at    DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  INDEX idx_reviews_user (user_id),
  INDEX idx_reviews_service (service_type, service_id),
  INDEX idx_reviews_rating (rating),
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 17. PROMO CODES
-- ============================================================
CREATE TABLE promo_codes (
  id                  VARCHAR(36)     NOT NULL,
  code                VARCHAR(50)     NOT NULL,
  description         VARCHAR(255)    NULL,
  discount_type       ENUM('percent','flat') NOT NULL DEFAULT 'percent',
  discount_value      DECIMAL(10,2)   NOT NULL,
  min_order_amount    DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  max_discount        DECIMAL(10,2)   NULL,
  usage_limit         INT             NULL,
  used_count          INT             NOT NULL DEFAULT 0,
  valid_from          DATE            NOT NULL,
  valid_until         DATE            NOT NULL,
  is_active           TINYINT         NOT NULL DEFAULT 1,
  created_at          DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at          DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

  PRIMARY KEY (id),
  UNIQUE KEY uq_promo_codes_code (code),
  INDEX idx_promo_codes_valid (valid_from, valid_until),
  INDEX idx_promo_codes_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- SAMPLE DATA — Destinations
-- ============================================================
INSERT INTO destinations (id, name, slug, lat, lng, region, state, country, description, best_time_to_visit, is_popular, is_trending, is_active)
VALUES
  ('dest-001', 'Ooty',       'ooty',       11.4102, 76.6950, 'South India', 'Tamil Nadu',    'India', 'Queen of Hill Stations known for tea gardens',    'Oct - June',  1, 1, 1),
  ('dest-002', 'Goa',        'goa',         15.2993, 74.1240, 'West India',  'Goa',           'India', 'Famous for beaches, nightlife and seafood',        'Nov - Feb',   1, 1, 1),
  ('dest-003', 'Manali',     'manali',      32.2432, 77.1892, 'North India', 'Himachal Pradesh','India','Snow-capped mountains and adventure sports',      'Dec - Feb',   1, 0, 1),
  ('dest-004', 'Jaipur',     'jaipur',      26.9124, 75.7873, 'North India', 'Rajasthan',     'India', 'Pink City with majestic forts and palaces',        'Oct - Mar',   1, 1, 1),
  ('dest-005', 'Kerala',     'kerala',       9.9312, 76.2673, 'South India', 'Kerala',        'India', 'Gods Own Country - backwaters and ayurveda',       'Sep - Mar',   1, 0, 1),
  ('dest-006', 'Shimla',     'shimla',      31.1048, 77.1734, 'North India', 'Himachal Pradesh','India','Colonial charm with snow-covered hills',           'Dec - Feb',   0, 1, 1),
  ('dest-007', 'Rishikesh',  'rishikesh',   30.0869, 78.2676, 'North India', 'Uttarakhand',   'India', 'Yoga capital of the world with river rafting',     'Mar - Jun',   0, 1, 1),
  ('dest-008', 'Andaman',    'andaman',     11.7401, 92.6586, 'East India',  'Andaman & Nicobar','India','Crystal clear waters and coral reefs',            'Oct - May',   1, 0, 1);


-- ============================================================
-- SAMPLE DATA — Promo Codes
-- ============================================================
INSERT INTO promo_codes (id, code, description, discount_type, discount_value, min_order_amount, max_discount, usage_limit, valid_from, valid_until, is_active)
VALUES
  ('promo-001', 'TRAVEL10', '10% off on all bookings',       'percent', 10.00, 500.00,  1000.00, 1000, '2026-01-01', '2026-12-31', 1),
  ('promo-002', 'FLAT500',  'Flat Rs.500 off above Rs.2000', 'flat',   500.00, 2000.00,  500.00,  500, '2026-01-01', '2026-12-31', 1),
  ('promo-003', 'SUMMER20', '20% off summer special',        'percent', 20.00, 1000.00, 2000.00,  200, '2026-04-01', '2026-06-30', 1);


-- ============================================================
-- DATABASE SUMMARY
-- ============================================================
-- Tables       : 17
-- Core Tables  : users, destinations, hotels, rooms, vehicles,
--                driver_cars, activities, carts, cart_items,
--                orders, payments
-- Booking Tables: hotel_bookings, vehicle_bookings,
--                 driver_car_bookings, activity_bookings
-- Extra Tables : reviews, promo_codes
-- Sample Data  : 8 destinations, 3 promo codes
-- ============================================================