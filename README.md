🌍 Tourism Booking Platform

A full-stack travel marketplace and booking engine that allows users to discover destinations, book hotels, rent vehicles, hire driver-based cars, and book activities — all in one unified cart and checkout system.

This platform simplifies trip planning by combining multiple travel services into a single seamless booking flow.

✨ Product Vision

The platform allows users to:

🌍 Select a Destination

🏨 Discover and book Hotels

🚗 Rent Self-Drive Vehicles

🚖 Hire Cars with Driver (Per-KM Tours)

🎯 Book Nearby Activities & Experiences

🛒 Add multiple services into one cart

💳 Checkout and pay in a single transaction

This system acts as a travel marketplace + booking engine.

🚀 Features
Phase 1 – MVP
🔍 Destination Search

Search destinations with autocomplete

View destination overview with images and description

Suggested popular locations

🏨 Hotel Booking

Search hotels near selected destination

Filters:

Price range

Star rating

Amenities

Reviews

Select room type and dates

Add hotel booking to cart

🚗 Vehicle Rental (Self Drive)

Browse available cars

Select pickup & drop-off dates

View price per day

Add vehicle to cart

🛒 Cart & Checkout

Unified cart for multiple services

View itemized pricing

Secure payment gateway integration

Booking confirmation after payment

Phase 2 – Enhanced Features
🚖 Cars with Driver (Per-KM Tours)

Users can:

Enter pickup location

Choose destination or multiple stops

Calculate trip distance

View dynamic pricing per kilometer

🎯 Activities & Experiences

Explore activities near destination

Filters:

Activity type

Duration

Price

Rating

Add activities to cart

🗺 Maps Integration

Hotel location maps

Distance calculations

Trip estimation for per-km tours

Phase 3 – Advanced Features
📅 Travel Itineraries

Pre-built packages like:

3 Day Hill Station Trip

Adventure + Stay Packages

Couple Getaways

👤 User Accounts

Booking history

Saved favorites

Manage cancellations

🔔 Notifications

Email booking confirmation

SMS alerts

Optional push notifications

🧭 User Journey
1️⃣ Homepage

Destination search bar

Trending locations

Quick access: Hotels, Cars, Activities

2️⃣ Destination Page

Displays:

Images and overview

Buttons to explore:

Hotels

Cars

Tours

Activities

3️⃣ Hotel Search

Select check-in / check-out

View hotel listings

Apply filters

Add room to cart

4️⃣ Vehicle Rentals

Select pickup & return dates

Browse car categories

Add vehicle to cart

5️⃣ Driver-Based Tours

Enter trip details

View per-km pricing

Add tour to cart

6️⃣ Activities

Browse experiences

Select date

Add to cart

7️⃣ Cart

Shows:

Hotels

Car rentals

Driver tours

Activities

8️⃣ Checkout

Enter contact details

Payment via Stripe / Razorpay

Confirm booking

9️⃣ Booking Confirmation

Booking reference

Ticket / voucher generation

Email confirmation

🖥 Tech Stack
Frontend

React

Next.js

TypeScript

TailwindCSS / CSS Modules

Backend

Next.js API Routes

Database

MySQL

Payment Integration

Stripe

Razorpay

Maps & Location Services

Google Maps API

Used for:

Distance calculation

Map visualization

Location autocomplete

DevOps

Docker

Containerized deployment

Environment configuration

📦 Project Structure
tourism-platform
│
├── frontend
│   ├── components
│   ├── pages
│   ├── hooks
│   └── styles
│
├── backend
│   ├── api
│   ├── controllers
│   ├── services
│   └── models
│
├── database
│   └── schema.sql
│
├── docker
│   └── Dockerfile
│
└── README.md
🗂 Data Models
Destination
id
name
latitude
longitude
region
description
Hotel
id
name
address
amenities
rating
room_types
price
Self-Drive Car
id
model
price_per_day
availability
supplier
Driver Car (Per-KM)
id
car_type
base_fare
per_km_price
min_km_per_day
Activity
id
title
location
duration
price
rating
Cart
user_id
items[]
service_type
service_id
quantity
price
⚙️ Installation
2️⃣ Install dependencies
npm install
3️⃣ Run development server
npm run dev
🐳 Docker Setup

Build the container:

docker build -t tourism-platform .

Run the container:

docker run -p 3000:3000 tourism-platform
🔐 Environment Variables

Create .env file

MYSQL_HOST=
MYSQL_USER=
MYSQL_PASSWORD=
MYSQL_DATABASE=

STRIPE_SECRET_KEY=
RAZORPAY_KEY_ID=
RAZORPAY_SECRET=

GOOGLE_MAPS_API_KEY=
📌 Future Improvements

AI-based trip recommendations

Dynamic travel itinerary generator

Real-time pricing from suppliers

Multi-language support

Mobile app integration

👩‍💻 Author

Samruddhi Arabhavi

Computer Science Engineering Student
Full Stack & AI Enthusiast
