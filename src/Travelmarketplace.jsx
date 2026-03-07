import { useEffect, useState } from "react";

// ─── Google Fonts ───────────────────────────────────────────────────────────
const FontLink = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,600&family=DM+Sans:wght@300;400;500;600&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg:       #0d0b09;
      --surface:  #161310;
      --card:     #1e1a15;
      --border:   #2e2820;
      --gold:     #c9a96e;
      --gold-lt:  #e8cfa0;
      --cream:    #f5efe4;
      --muted:    #7a6f62;
      --text:     #f0e8d8;
      --danger:   #c96e6e;
      --success:  #6ec996;
      --font-display: 'Cormorant Garamond', serif;
      --font-body:    'DM Sans', sans-serif;
      --radius:   12px;
      --shadow:   0 8px 40px rgba(0,0,0,.55);
    }

    html { scroll-behavior: smooth; }

    body {
      background: var(--bg);
      color: var(--text);
      font-family: var(--font-body);
      font-size: 15px;
      line-height: 1.6;
      overflow-x: hidden;
    }

    /* Scrollbar */
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: var(--surface); }
    ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
    ::-webkit-scrollbar-thumb:hover { background: var(--muted); }

    /* Animations */
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(24px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeIn {
      from { opacity: 0; } to { opacity: 1; }
    }
    @keyframes slideInRight {
      from { opacity: 0; transform: translateX(40px); }
      to   { opacity: 1; transform: translateX(0); }
    }
    @keyframes slideInLeft {
      from { transform: translateX(100%); }
      to   { transform: translateX(0); }
    }
    @keyframes pulse {
      0%,100% { transform: scale(1); }
      50%      { transform: scale(1.06); }
    }
    @keyframes shimmer {
      0%   { background-position: -400px 0; }
      100% { background-position: 400px 0; }
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .fade-up   { animation: fadeUp .55s ease both; }
    .fade-in   { animation: fadeIn .4s ease both; }
    .slide-right { animation: slideInRight .45s ease both; }

    .delay-1 { animation-delay: .1s; }
    .delay-2 { animation-delay: .2s; }
    .delay-3 { animation-delay: .3s; }
    .delay-4 { animation-delay: .4s; }
    .delay-5 { animation-delay: .5s; }
    .delay-6 { animation-delay: .6s; }

    /* Typography */
    .display { font-family: var(--font-display); font-weight: 600; line-height: 1.1; }
    .serif   { font-family: var(--font-display); }

    /* Buttons */
    .btn {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 11px 24px; border-radius: 8px;
      font-family: var(--font-body); font-size: 14px; font-weight: 500;
      cursor: pointer; border: none; transition: all .2s ease;
      text-decoration: none; white-space: nowrap;
    }
    .btn-primary {
      background: var(--gold); color: #0d0b09;
    }
    .btn-primary:hover { background: var(--gold-lt); transform: translateY(-1px); box-shadow: 0 4px 20px rgba(201,169,110,.3); }
    .btn-outline {
      background: transparent; color: var(--text);
      border: 1px solid var(--border);
    }
    .btn-outline:hover { border-color: var(--gold); color: var(--gold); }
    .btn-ghost {
      background: rgba(255,255,255,.05); color: var(--text); border: none;
    }
    .btn-ghost:hover { background: rgba(255,255,255,.1); }
    .btn-danger { background: var(--danger); color: #fff; }
    .btn-danger:hover { background: #d97b7b; }
    .btn-sm { padding: 7px 16px; font-size: 13px; }
    .btn-lg { padding: 15px 36px; font-size: 16px; }
    .btn:disabled { opacity: .45; cursor: not-allowed; pointer-events: none; }

    /* Card */
    .card {
      background: var(--card); border: 1px solid var(--border);
      border-radius: var(--radius); overflow: hidden;
      transition: transform .25s ease, box-shadow .25s ease;
    }
    .card:hover { transform: translateY(-3px); box-shadow: var(--shadow); }

    /* Badge */
    .badge {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 3px 10px; border-radius: 20px;
      font-size: 12px; font-weight: 500;
    }
    .badge-gold { background: rgba(201,169,110,.15); color: var(--gold); border: 1px solid rgba(201,169,110,.25); }
    .badge-green { background: rgba(110,201,150,.15); color: var(--success); border: 1px solid rgba(110,201,150,.25); }
    .badge-red   { background: rgba(201,110,110,.15); color: var(--danger); border: 1px solid rgba(201,110,110,.25); }
    .badge-muted { background: rgba(255,255,255,.06); color: var(--muted); border: 1px solid var(--border); }

    /* Input */
    .input {
      background: rgba(255,255,255,.05); border: 1px solid var(--border);
      border-radius: 8px; padding: 10px 14px; color: var(--text);
      font-family: var(--font-body); font-size: 14px; outline: none;
      transition: border-color .2s;
      width: 100%;
    }
    .input:focus { border-color: var(--gold); }
    .input::placeholder { color: var(--muted); }

    /* Select */
    select.input { cursor: pointer; }
    select.input option { background: var(--card); color: var(--text); }

    /* Divider */
    .divider { border: none; border-top: 1px solid var(--border); margin: 20px 0; }

    /* Tag cloud */
    .tag {
      display: inline-block; padding: 5px 12px; border-radius: 20px;
      border: 1px solid var(--border); color: var(--muted);
      font-size: 12px; cursor: pointer; transition: all .2s;
    }
    .tag:hover, .tag.active { border-color: var(--gold); color: var(--gold); background: rgba(201,169,110,.08); }

    /* Stars */
    .stars { color: var(--gold); font-size: 13px; letter-spacing: 1px; }

    /* Overlay */
    .overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,.7);
      z-index: 100; backdrop-filter: blur(4px); animation: fadeIn .2s ease;
    }

    /* Cart Drawer */
    .cart-drawer {
      position: fixed; right: 0; top: 0; bottom: 0;
      width: min(440px, 95vw);
      background: var(--surface); border-left: 1px solid var(--border);
      z-index: 101; display: flex; flex-direction: column;
      animation: slideInLeft .3s ease;
    }

    /* Tab pills */
    .tabs { display: flex; gap: 4px; background: rgba(255,255,255,.04); border-radius: 10px; padding: 4px; }
    .tab {
      flex: 1; padding: 8px 14px; border-radius: 8px; font-size: 13px;
      font-weight: 500; cursor: pointer; text-align: center;
      border: none; background: transparent; color: var(--muted);
      transition: all .2s;
    }
    .tab.active { background: var(--card); color: var(--text); box-shadow: 0 2px 8px rgba(0,0,0,.3); }

    /* Filter chip */
    .chip {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 14px; border-radius: 20px;
      border: 1px solid var(--border); font-size: 13px;
      cursor: pointer; transition: all .18s; color: var(--muted);
      background: transparent; white-space: nowrap;
    }
    .chip:hover, .chip.active { border-color: var(--gold); color: var(--gold); background: rgba(201,169,110,.08); }

    /* Range input */
    input[type=range] { accent-color: var(--gold); width: 100%; cursor: pointer; }

    /* Checkbox */
    input[type=checkbox] { accent-color: var(--gold); cursor: pointer; }

    /* Notification dot */
    .notif-dot {
      position: absolute; top: -4px; right: -4px;
      width: 18px; height: 18px; border-radius: 50%;
      background: var(--gold); color: #0d0b09;
      font-size: 10px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      border: 2px solid var(--bg);
    }

    /* Shimmer loading */
    .shimmer {
      background: linear-gradient(90deg, var(--card) 25%, var(--border) 50%, var(--card) 75%);
      background-size: 400px 100%;
      animation: shimmer 1.4s ease infinite;
      border-radius: 6px;
    }

    /* Image placeholder */
    .img-ph {
      background: linear-gradient(135deg, var(--border) 0%, var(--muted) 100%);
      display: flex; align-items: center; justify-content: center;
      font-size: 40px;
    }

    /* Progress steps */
    .step-line { flex: 1; height: 1px; background: var(--border); }
    .step-line.done { background: var(--gold); }

    /* Toast */
    @keyframes toastIn {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .toast {
      position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
      background: var(--card); border: 1px solid var(--gold);
      color: var(--text); padding: 12px 24px; border-radius: 8px;
      font-size: 14px; font-weight: 500; z-index: 200;
      animation: toastIn .3s ease;
      display: flex; align-items: center; gap: 10px;
      box-shadow: 0 8px 32px rgba(0,0,0,.6);
      white-space: nowrap;
    }

    /* Responsive helpers */
    @media (max-width: 768px) {
      .hide-mobile { display: none !important; }
      .mobile-full { width: 100% !important; }
    }
    @media (min-width: 769px) {
      .show-mobile { display: none !important; }
    }
  `}</style>
);

// ─── Mock Data ───────────────────────────────────────────────────────────────
const DESTINATIONS = [
  { id: 1, name: "Ooty", region: "Tamil Nadu", emoji: "🏔️", tagline: "Queen of Hill Stations", bestTime: "Oct–Jun", temp: "15°C", img: "https://images.unsplash.com/photo-1580289937297-5e6e09a87e66?w=800&q=80", tags: ["Hill Station", "Trekking", "Tea Gardens"] },
  { id: 2, name: "Goa",  region: "Goa",        emoji: "🌊", tagline: "Sun, Sand & Serenity",  bestTime: "Nov–Feb", temp: "28°C", img: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80", tags: ["Beach", "Nightlife", "Water Sports"] },
  { id: 3, name: "Manali", region: "Himachal Pradesh", emoji: "❄️", tagline: "Gateway to the Himalayas", bestTime: "Mar–Jun", temp: "8°C", img: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?w=800&q=80", tags: ["Snow", "Adventure", "Trekking"] },
  { id: 4, name: "Jaipur", region: "Rajasthan", emoji: "🏰", tagline: "The Pink City", bestTime: "Oct–Mar", temp: "24°C", img: "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&q=80", tags: ["Heritage", "Culture", "Shopping"] },
  { id: 5, name: "Kerala", region: "Kerala",   emoji: "🌴", tagline: "God's Own Country",      bestTime: "Sep–Mar", temp: "27°C", img: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&q=80", tags: ["Backwaters", "Ayurveda", "Beaches"] },
  { id: 6, name: "Leh",   region: "Ladakh",    emoji: "🏔️", tagline: "Land of High Passes",   bestTime: "Jun–Sep", temp: "5°C",  img: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80", tags: ["Trekking", "Monasteries", "Lakes"] },
];

const HOTELS = [
  { id: 1, name: "The Nilgiri Heights", stars: 5, rating: 4.8, reviews: 312, price: 8500, oldPrice: 11000, dist: "0.8 km", amenities: ["Pool", "Spa", "WiFi", "Restaurant", "Gym"], img: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&q=80", tag: "Most Popular", rooms: ["Deluxe — ₹8,500", "Suite — ₹14,000"] },
  { id: 2, name: "Forest Retreat by Tamara", stars: 4, rating: 4.5, reviews: 189, price: 5200, oldPrice: 6500, dist: "1.2 km", amenities: ["WiFi", "Restaurant", "Garden"], img: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&q=80", tag: "Great Value", rooms: ["Standard — ₹5,200", "Cottage — ₹7,800"] },
  { id: 3, name: "Savoy — Neemrana", stars: 5, rating: 4.9, reviews: 420, price: 12000, oldPrice: null, dist: "0.3 km", amenities: ["Pool", "Spa", "WiFi", "Fine Dining", "Bar", "Gym"], img: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80", tag: "Luxury Pick", rooms: ["Heritage Room — ₹12,000", "Royal Suite — ₹22,000"] },
  { id: 4, name: "Misty Woods Homestay", stars: 3, rating: 4.2, reviews: 94, price: 2800, oldPrice: 3500, dist: "2.1 km", amenities: ["WiFi", "Breakfast", "Garden"], img: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=600&q=80", tag: "Budget Gem", rooms: ["Room — ₹2,800"] },
];

const VEHICLES = [
  { id: 1, name: "Swift Dzire",  type: "Sedan",    price: 1400, seats: 5, fuel: "Petrol", transmission: "Manual",    img: "🚗", color: "#4a9eff", features: ["AC", "Music", "GPS"] },
  { id: 2, name: "Innova Crysta", type: "SUV",     price: 2800, seats: 7, fuel: "Diesel", transmission: "Manual",    img: "🚙", color: "#6ec996", features: ["AC", "Music", "GPS", "USB"] },
  { id: 3, name: "Creta",         type: "SUV",     price: 2200, seats: 5, fuel: "Petrol", transmission: "Automatic", img: "🚙", color: "#c9a96e", features: ["AC", "Music", "GPS", "Sunroof"] },
  { id: 4, name: "Alto K10",      type: "Hatchback",price: 900, seats: 4, fuel: "Petrol", transmission: "Manual",    img: "🚗", color: "#c96e6e", features: ["AC", "Music"] },
  { id: 5, name: "Fortuner",      type: "SUV",     price: 3800, seats: 7, fuel: "Diesel", transmission: "Automatic", img: "🚙", color: "#9b6ec9", features: ["AC", "Music", "GPS", "Sunroof", "4WD"] },
];

const DRIVER_CARS = [
  { id: 1, name: "Sedan with Driver",   type: "Sedan",    perKm: 14, minKm: 80,  baseFare: 500,  img: "🚖", features: ["AC", "Experienced Driver", "GST Included"] },
  { id: 2, name: "SUV with Driver",     type: "SUV",      perKm: 18, minKm: 100, baseFare: 700,  img: "🚐", features: ["AC", "7 Seats", "Luggage Space", "GPS"] },
  { id: 3, name: "Tempo Traveller",     type: "Van",      perKm: 22, minKm: 120, baseFare: 1000, img: "🚌", features: ["AC", "12 Seats", "Tour Guide Optional"] },
  { id: 4, name: "Luxury Sedan",        type: "Luxury",   perKm: 28, minKm: 80,  baseFare: 1200, img: "🚘", features: ["Premium AC", "Water Bottles", "Wi-Fi"] },
];

const ACTIVITIES = [
  { id: 1, name: "Doddabetta Peak Trek",      type: "Adventure",   price: 1200, duration: "4 hrs",  rating: 4.7, reviews: 210, img: "🏔️", desc: "Guided trek to the highest peak in the Nilgiris at 2,637m." },
  { id: 2, name: "Ooty Boat House",           type: "Sightseeing", price: 350,  duration: "2 hrs",  rating: 4.3, reviews: 890, img: "⛵", desc: "Rowing & motor boats on the scenic Ooty Lake." },
  { id: 3, name: "Tea Garden Factory Tour",   type: "Cultural",    price: 500,  duration: "3 hrs",  rating: 4.6, reviews: 340, img: "🍵", desc: "Walk through lush tea estates & see processing first-hand." },
  { id: 4, name: "Horse Riding at Elk Hill",  type: "Adventure",   price: 800,  duration: "1 hr",   rating: 4.1, reviews: 155, img: "🐴", desc: "Scenic horse riding through meadows with mountain views." },
  { id: 5, name: "Nilgiri Mountain Railway",  type: "Sightseeing", price: 650,  duration: "5 hrs",  rating: 4.9, reviews: 620, img: "🚂", desc: "UNESCO heritage toy train ride through breathtaking valleys." },
  { id: 6, name: "Waterfall Picnic Escape",   type: "Nature",      price: 900,  duration: "Full day", rating: 4.4, reviews: 178, img: "💦", desc: "Visit Pykara & Catherine Falls with picnic baskets included." },
];

// ─── Utilities ────────────────────────────────────────────────────────────────
const fmt = n => `₹${n.toLocaleString("en-IN")}`;
const stars = n => "★".repeat(n) + "☆".repeat(5 - n);

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 18, color = "currentColor" }) => {
  const icons = {
    search:   <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>,
    cart:     <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>,
    hotel:    <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>,
    car:      <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M5 17H3a2 2 0 01-2-2V9a2 2 0 012-2h2m14 10h2a2 2 0 002-2V9a2 2 0 00-2-2h-2M5 7l2-4h10l2 4M5 17h14v2H5zM7 17v2M17 17v2"/><circle cx="7.5" cy="14.5" r="1.5"/><circle cx="16.5" cy="14.5" r="1.5"/></svg>,
    map:      <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><polygon points="1,6 1,22 8,18 16,22 23,18 23,2 16,6 8,2"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>,
    star:     <svg width={size} height={size} fill={color} viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
    check:    <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20,6 9,17 4,12"/></svg>,
    x:        <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    chevron:  <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><polyline points="9,18 15,12 9,6"/></svg>,
    arrow:    <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12,5 19,12 12,19"/></svg>,
    trash:    <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><polyline points="3,6 5,6 21,6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
    plus:     <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    minus:    <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    location: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
    calendar: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    tag:      <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
    activity: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><polyline points="22,12 18,12 15,21 9,3 6,12 2,12"/></svg>,
    info:     <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
    menu:     <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    mail:     <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
    phone:    <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 01.02 1.18 2 2 0 012 .02h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>,
    ticket:   <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M2 9a3 3 0 010 6v2a2 2 0 002 2h16a2 2 0 002-2v-2a3 3 0 010-6V7a2 2 0 00-2-2H4a2 2 0 00-2 2v2z"/><line x1="9" y1="9" x2="9" y2="15"/></svg>,
    user:     <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    back:     <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12,19 5,12 12,5"/></svg>,
  };
  return icons[name] || null;
};

// ─── Toast ────────────────────────────────────────────────────────────────────
const Toast = ({ msg, onDone }) => {
  useEffect(() => { const t = setTimeout(onDone, 2400); return () => clearTimeout(t); }, []);
  return <div className="toast"><Icon name="check" size={16} color="var(--gold)" />{msg}</div>;
};

// ─── Header ───────────────────────────────────────────────────────────────────
const Header = ({ page, onNav, cart, onCartOpen }) => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const count = cart.reduce((s, i) => s + (i.qty || 1), 0);

  return (
    <header style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
      padding: "0 32px",
      background: scrolled || page !== "home"
        ? "rgba(13,11,9,.95)" : "transparent",
      backdropFilter: scrolled || page !== "home" ? "blur(12px)" : "none",
      borderBottom: scrolled || page !== "home" ? "1px solid var(--border)" : "none",
      transition: "all .3s ease",
      height: 68, display: "flex", alignItems: "center", gap: 24,
    }}>
      {/* Logo */}
      <button onClick={() => onNav("home")} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 22 }}>✈</span>
        <span className="display" style={{ color: "var(--gold)", fontSize: 22, letterSpacing: "-.5px" }}>Wandr</span>
      </button>

      <div style={{ flex: 1 }} />

      {/* Nav */}
      <nav className="hide-mobile" style={{ display: "flex", gap: 6 }}>
        {[["home","Home"],["hotels","Hotels"],["vehicles","Cars"],["activities","Activities"]].map(([p,l]) => (
          <button key={p} onClick={() => onNav(p)} className="btn btn-ghost btn-sm"
            style={{ color: page === p ? "var(--gold)" : "var(--muted)" }}>{l}</button>
        ))}
      </nav>

      {/* Cart */}
      <button onClick={onCartOpen} style={{ position: "relative", background: "none", border: "none", cursor: "pointer", padding: 8, color: "var(--text)" }}>
        <Icon name="cart" size={22} />
        {count > 0 && <span className="notif-dot">{count}</span>}
      </button>
    </header>
  );
};

// ─── Home Page ────────────────────────────────────────────────────────────────
const HomePage = ({ onNav, onDestSelect }) => {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (query.length < 1) { setSuggestions([]); return; }
    setSuggestions(DESTINATIONS.filter(d =>
      d.name.toLowerCase().includes(query.toLowerCase()) ||
      d.region.toLowerCase().includes(query.toLowerCase())
    ));
  }, [query]);

  const handleSelect = (dest) => {
    setQuery(dest.name);
    setSuggestions([]);
    onDestSelect(dest);
    onNav("destination");
  };

  return (
    <div>
      {/* Hero */}
      <div style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        {/* BG */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: `url(https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1600&q=80)`,
          backgroundSize: "cover", backgroundPosition: "center",
          filter: "brightness(.35)",
        }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(13,11,9,0) 0%, rgba(13,11,9,.8) 100%)" }} />

        {/* Content */}
        <div style={{ position: "relative", textAlign: "center", padding: "0 24px", maxWidth: 720 }}>
          <div className="fade-up">
            <span className="badge badge-gold" style={{ marginBottom: 20, fontSize: 13 }}>🌍 Your Complete Travel Platform</span>
          </div>
          <h1 className="display fade-up delay-1" style={{ fontSize: "clamp(48px, 8vw, 88px)", color: "var(--cream)", marginBottom: 16 }}>
            Where do you<br /><em style={{ color: "var(--gold)" }}>want to go?</em>
          </h1>
          <p className="fade-up delay-2" style={{ color: "var(--muted)", fontSize: 18, marginBottom: 40, fontWeight: 300 }}>
            Hotels · Vehicles · Tours · Experiences — all in one cart
          </p>

          {/* Search Box */}
          <div className="fade-up delay-3" style={{ position: "relative", maxWidth: 560, margin: "0 auto" }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 12,
              background: "rgba(30,26,21,.92)", backdropFilter: "blur(12px)",
              border: "1px solid var(--border)", borderRadius: 16,
              padding: "6px 6px 6px 20px",
              boxShadow: focused ? "0 0 0 2px rgba(201,169,110,.3)" : "none",
              transition: "box-shadow .2s",
            }}>
              <Icon name="location" size={20} color="var(--gold)" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 150)}
                placeholder="Search destination, city or place…"
                style={{
                  flex: 1, background: "none", border: "none", outline: "none",
                  color: "var(--text)", fontSize: 16, fontFamily: "var(--font-body)",
                  padding: "10px 0",
                }}
              />
              <button className="btn btn-primary btn-lg" style={{ borderRadius: 12, gap: 8 }}
                onClick={() => {
                  if (suggestions.length) handleSelect(suggestions[0]);
                  else if (DESTINATIONS.find(d => d.name.toLowerCase() === query.toLowerCase())) {
                    handleSelect(DESTINATIONS.find(d => d.name.toLowerCase() === query.toLowerCase()));
                  }
                }}>
                <Icon name="search" size={18} /> Explore
              </button>
            </div>

            {/* Suggestions */}
            {suggestions.length > 0 && (
              <div style={{
                position: "absolute", top: "calc(100% + 8px)", left: 0, right: 0,
                background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12,
                overflow: "hidden", zIndex: 10, boxShadow: "0 12px 40px rgba(0,0,0,.6)",
              }}>
                {suggestions.map(d => (
                  <div key={d.id} onMouseDown={() => handleSelect(d)} style={{
                    display: "flex", alignItems: "center", gap: 14,
                    padding: "12px 18px", cursor: "pointer",
                    borderBottom: "1px solid var(--border)",
                    transition: "background .15s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,.04)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <span style={{ fontSize: 24 }}>{d.emoji}</span>
                    <div style={{ textAlign: "left" }}>
                      <div style={{ fontWeight: 500 }}>{d.name}</div>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>{d.region}</div>
                    </div>
                    <Icon name="chevron" size={16} color="var(--muted)" style={{ marginLeft: "auto" }} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick tags */}
          <div className="fade-up delay-4" style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 28 }}>
            {["Hill Station 🏔️", "Beach 🌊", "Heritage 🏰", "Adventure 🧗", "Nature 🌿"].map(t => (
              <button key={t} className="chip" onClick={() => {}} style={{ background: "rgba(0,0,0,.3)", backdropFilter: "blur(8px)" }}>{t}</button>
            ))}
          </div>
        </div>

        {/* Scroll hint */}
        <div style={{ position: "absolute", bottom: 32, left: "50%", transform: "translateX(-50%)", animation: "pulse 2s infinite" }}>
          <div style={{ width: 28, height: 44, border: "2px solid rgba(255,255,255,.2)", borderRadius: 14, display: "flex", justifyContent: "center", paddingTop: 6 }}>
            <div style={{ width: 4, height: 8, background: "var(--gold)", borderRadius: 2, animation: "fadeUp .6s ease infinite alternate" }} />
          </div>
        </div>
      </div>

      {/* Trending Destinations */}
      <section style={{ padding: "80px 32px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: 40 }}>
          <h2 className="display" style={{ fontSize: 40 }}>Trending Now</h2>
          <span className="serif" style={{ color: "var(--muted)", fontSize: 18, fontStyle: "italic" }}>— discover your next escape</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
          {DESTINATIONS.map((d, i) => (
            <div key={d.id} className={`card fade-up delay-${Math.min(i+1,6)}`}
              onClick={() => { onDestSelect(d); onNav("destination"); }}
              style={{ cursor: "pointer", position: "relative", overflow: "hidden" }}>
              <div style={{ height: 200, overflow: "hidden" }}>
                <img src={d.img} alt={d.name} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform .4s ease" }}
                  onMouseEnter={e => e.target.style.transform = "scale(1.06)"}
                  onMouseLeave={e => e.target.style.transform = "scale(1)"} />
              </div>
              <div style={{ position: "absolute", top: 14, left: 14, display: "flex", gap: 6, flexWrap: "wrap" }}>
                {d.tags.slice(0,2).map(t => <span key={t} className="badge badge-muted" style={{ fontSize: 11, backdropFilter: "blur(8px)" }}>{t}</span>)}
              </div>
              <div style={{ padding: "18px 20px 20px" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                  <div>
                    <h3 style={{ fontSize: 22, fontFamily: "var(--font-display)", fontWeight: 600 }}>{d.name}</h3>
                    <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 2 }}>{d.region}</p>
                  </div>
                  <span style={{ fontSize: 28 }}>{d.emoji}</span>
                </div>
                <p className="serif" style={{ color: "var(--muted)", fontSize: 14, marginTop: 8, fontStyle: "italic" }}>{d.tagline}</p>
                <div style={{ display: "flex", gap: 16, marginTop: 14 }}>
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>🌡 {d.temp}</span>
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>📅 Best: {d.bestTime}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Services Strip */}
      <section style={{ background: "var(--surface)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "60px 32px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <h2 className="display" style={{ fontSize: 36, textAlign: "center", marginBottom: 48 }}>Everything in <em style={{ color: "var(--gold)" }}>one place</em></h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24 }}>
            {[
              { icon: "hotel", label: "Hotels", desc: "5,000+ verified stays", action: () => onNav("hotels") },
              { icon: "car",   label: "Car Rentals", desc: "Self-drive freedom", action: () => onNav("vehicles") },
              { icon: "map",   label: "Guided Tours", desc: "Per-km driver trips", action: () => onNav("vehicles") },
              { icon: "activity", label: "Experiences", desc: "Local activities & tours", action: () => onNav("activities") },
            ].map(s => (
              <div key={s.label} onClick={s.action} className="card" style={{ padding: 28, textAlign: "center", cursor: "pointer" }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(201,169,110,.12)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                  <Icon name={s.icon} size={24} color="var(--gold)" />
                </div>
                <h3 style={{ fontWeight: 600, marginBottom: 6 }}>{s.label}</h3>
                <p style={{ color: "var(--muted)", fontSize: 13 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

// ─── Destination Page ─────────────────────────────────────────────────────────
const DestinationPage = ({ dest, onNav }) => {
  if (!dest) return null;
  return (
    <div style={{ paddingTop: 68 }}>
      {/* Hero */}
      <div style={{ position: "relative", height: 460 }}>
        <img src={dest.img} alt={dest.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(13,11,9,.2) 0%, rgba(13,11,9,.85) 100%)" }} />
        <div style={{ position: "absolute", bottom: 48, left: 40 }}>
          <span className="badge badge-gold fade-up" style={{ marginBottom: 12 }}>{dest.region}</span>
          <h1 className="display fade-up delay-1" style={{ fontSize: 60, lineHeight: 1 }}>{dest.name}</h1>
          <p className="serif fade-up delay-2" style={{ fontSize: 20, color: "var(--muted)", marginTop: 8, fontStyle: "italic" }}>{dest.tagline}</p>
          <div className="fade-up delay-3" style={{ display: "flex", gap: 20, marginTop: 16 }}>
            <span style={{ fontSize: 14, color: "var(--muted)" }}>🌡 Avg {dest.temp}</span>
            <span style={{ fontSize: 14, color: "var(--muted)" }}>📅 Best time: {dest.bestTime}</span>
          </div>
        </div>
      </div>

      {/* Quick Nav */}
      <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)", position: "sticky", top: 68, zIndex: 40 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px", display: "flex", gap: 4, overflowX: "auto" }}>
          {[["hotels","🏨","Hotels"],["vehicles","🚗","Cars & Vehicles"],["activities","🎯","Experiences"]].map(([p,e,l]) => (
            <button key={p} onClick={() => onNav(p)} style={{
              padding: "16px 20px", background: "none", border: "none",
              color: "var(--muted)", fontSize: 14, cursor: "pointer",
              borderBottom: "2px solid transparent", display: "flex", gap: 8,
              alignItems: "center", transition: "all .2s", whiteSpace: "nowrap",
            }}
            onMouseEnter={e => { e.currentTarget.style.color = "var(--gold)"; e.currentTarget.style.borderBottomColor = "var(--gold)"; }}
            onMouseLeave={e => { e.currentTarget.style.color = "var(--muted)"; e.currentTarget.style.borderBottomColor = "transparent"; }}>
              {e} {l}
            </button>
          ))}
        </div>
      </div>

      {/* Tags */}
      <div style={{ maxWidth: 1200, margin: "40px auto", padding: "0 32px" }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 40 }}>
          {dest.tags.map(t => <span key={t} className="badge badge-gold">{t}</span>)}
        </div>

        {/* CTA Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          {[
            { label: "Search Hotels", sub: "200+ options available", icon: "hotel", page: "hotels", color: "#c9a96e" },
            { label: "Rent a Car",    sub: "Self-drive flexibility",  icon: "car",   page: "vehicles", color: "#6ec996" },
            { label: "Hire with Driver", sub: "Per-km tours",        icon: "map",   page: "vehicles", color: "#6ea8c9" },
            { label: "Activities",    sub: "30+ local experiences",   icon: "activity", page: "activities", color: "#c96e9b" },
          ].map(c => (
            <div key={c.label} onClick={() => onNav(c.page)} className="card" style={{ padding: 24, cursor: "pointer", display: "flex", gap: 16, alignItems: "center" }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: `${c.color}1a`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon name={c.icon} size={22} color={c.color} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{c.label}</div>
                <div style={{ color: "var(--muted)", fontSize: 13 }}>{c.sub}</div>
              </div>
              <Icon name="chevron" size={16} color="var(--muted)" style={{ marginLeft: "auto" }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Hotels Page ──────────────────────────────────────────────────────────────
const HotelsPage = ({ onAdd, cart }) => {
  const [checkin, setCheckin] = useState("");
  const [checkout, setCheckout] = useState("");
  const [guests, setGuests] = useState(2);
  const [starFilter, setStarFilter] = useState([]);
  const [priceMax, setPriceMax] = useState(15000);
  const [sortBy, setSortBy] = useState("popular");

  const inCart = id => cart.some(i => i.id === `hotel-${id}`);

  const filtered = HOTELS
    .filter(h => !starFilter.length || starFilter.includes(h.stars))
    .filter(h => h.price <= priceMax)
    .sort((a,b) => sortBy === "price-asc" ? a.price - b.price : sortBy === "price-desc" ? b.price - a.price : b.rating - a.rating);

  const toggleStar = s => setStarFilter(p => p.includes(s) ? p.filter(x=>x!==s) : [...p,s]);

  return (
    <div style={{ paddingTop: 68 }}>
      {/* Search Bar */}
      <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)", padding: "28px 32px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <h2 className="display" style={{ fontSize: 34, marginBottom: 20 }}>Find Your Perfect Stay</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {[
              { icon: "calendar", label: "Check-in", type: "date", val: checkin, set: setCheckin },
              { icon: "calendar", label: "Check-out", type: "date", val: checkout, set: setCheckout },
            ].map(f => (
              <div key={f.label} style={{ flex: "1 1 180px", minWidth: 160 }}>
                <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 6 }}>{f.label}</label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}><Icon name={f.icon} size={15} color="var(--muted)" /></span>
                  <input type={f.type} className="input" value={f.val} onChange={e=>f.set(e.target.value)} style={{ paddingLeft: 36 }} />
                </div>
              </div>
            ))}
            <div style={{ flex: "1 1 120px", minWidth: 120 }}>
              <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 6 }}>Guests</label>
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,.05)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 12px" }}>
                <button onClick={() => setGuests(g => Math.max(1,g-1))} style={{ background: "none", border: "none", color: "var(--text)", cursor: "pointer" }}><Icon name="minus" size={14} /></button>
                <span style={{ flex:1, textAlign:"center", fontSize: 14 }}>{guests} guest{guests>1?"s":""}</span>
                <button onClick={() => setGuests(g => Math.min(10,g+1))} style={{ background: "none", border: "none", color: "var(--text)", cursor: "pointer" }}><Icon name="plus" size={14} /></button>
              </div>
            </div>
            <div style={{ alignSelf: "flex-end" }}>
              <button className="btn btn-primary" style={{ height: 42 }}>
                <Icon name="search" size={16} /> Search
              </button>
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 32px", display: "flex", gap: 28 }}>
        {/* Sidebar Filters */}
        <aside className="hide-mobile" style={{ width: 240, flexShrink: 0 }}>
          <div style={{ position: "sticky", top: 120 }}>
            <h3 style={{ fontWeight: 600, marginBottom: 20 }}>Filters</h3>

            <div style={{ marginBottom: 24 }}>
              <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>Star Rating</p>
              {[5,4,3,2].map(s => (
                <label key={s} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", cursor: "pointer" }}>
                  <input type="checkbox" checked={starFilter.includes(s)} onChange={() => toggleStar(s)} />
                  <span style={{ color: "var(--gold)", fontSize: 13 }}>{"★".repeat(s)}</span>
                </label>
              ))}
            </div>

            <div style={{ marginBottom: 24 }}>
              <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>Max Price: {fmt(priceMax)}</p>
              <input type="range" min={1000} max={25000} step={500} value={priceMax} onChange={e => setPriceMax(+e.target.value)} />
            </div>

            <div>
              <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>Sort By</p>
              <select className="input" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="popular">Most Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Hotel List */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20 }}>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>{filtered.length} hotels found</p>

          {filtered.map((h, i) => (
            <div key={h.id} className={`card fade-up delay-${Math.min(i+1,4)}`} style={{ display: "flex", overflow: "hidden" }}>
              <div style={{ width: 260, flexShrink: 0, position: "relative", overflow: "hidden" }}>
                <img src={h.img} alt={h.name} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform .4s" }}
                  onMouseEnter={e => e.target.style.transform = "scale(1.06)"}
                  onMouseLeave={e => e.target.style.transform = "scale(1)"} />
                {h.tag && <span className="badge badge-gold" style={{ position: "absolute", top: 12, left: 12, fontSize: 11 }}>{h.tag}</span>}
              </div>
              <div style={{ flex: 1, padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                    <div>
                      <span className="stars">{stars(h.stars)}</span>
                      <h3 style={{ fontSize: 20, fontFamily: "var(--font-display)", fontWeight: 600, marginTop: 4 }}>{h.name}</h3>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      {h.oldPrice && <div style={{ fontSize: 13, color: "var(--muted)", textDecoration: "line-through" }}>{fmt(h.oldPrice)}</div>}
                      <div style={{ fontSize: 24, fontWeight: 600, color: "var(--gold)" }}>{fmt(h.price)}</div>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>per night</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                    <span style={{ background: "rgba(110,201,150,.15)", color: "var(--success)", padding: "3px 8px", borderRadius: 6, fontSize: 13, fontWeight: 600 }}>{h.rating}</span>
                    <span style={{ color: "var(--muted)", fontSize: 13 }}>{h.reviews} reviews</span>
                    <span style={{ color: "var(--muted)", fontSize: 13 }}>· 📍 {h.dist} from center</span>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                    {h.amenities.map(a => <span key={a} className="badge badge-muted">{a}</span>)}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 20, alignItems: "center" }}>
                  <select className="input" style={{ maxWidth: 200, fontSize: 13 }}>
                    {h.rooms.map(r => <option key={r}>{r}</option>)}
                  </select>
                  <button className={`btn ${inCart(h.id) ? "btn-ghost" : "btn-primary"}`}
                    onClick={() => !inCart(h.id) && onAdd({
                      id: `hotel-${h.id}`, type: "Hotel", name: h.name,
                      price: h.price, qty: 1, detail: "1 Night · Deluxe", emoji: "🏨"
                    })}>
                    {inCart(h.id) ? <><Icon name="check" size={15} /> Added</> : <><Icon name="plus" size={15} /> Add to Cart</>}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Vehicles Page ────────────────────────────────────────────────────────────
const VehiclesPage = ({ onAdd, cart }) => {
  const [tab, setTab] = useState("self");
  const [type, setType] = useState("All");
  const [km, setKm] = useState(100);
  const inCart = id => cart.some(i => i.id === id);

  const types = ["All", "Sedan", "SUV", "Hatchback", "Luxury", "Van"];
  const filteredCars = VEHICLES.filter(v => type === "All" || v.type === type);
  const filteredDrivers = DRIVER_CARS.filter(v => type === "All" || v.type === type);

  return (
    <div style={{ paddingTop: 68, minHeight: "100vh" }}>
      <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)", padding: "32px 32px 0" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <h2 className="display" style={{ fontSize: 38, marginBottom: 24 }}>Wheels for Every Journey</h2>
          <div className="tabs" style={{ maxWidth: 420, marginBottom: -1 }}>
            <button className={`tab ${tab==="self"?"active":""}`} onClick={() => setTab("self")}>🚗 Self-Drive Rental</button>
            <button className={`tab ${tab==="driver"?"active":""}`} onClick={() => setTab("driver")}>🚖 Hire with Driver</button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 32px" }}>
        {/* Type filters */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 28 }}>
          {types.map(t => (
            <button key={t} className={`chip ${type===t?"active":""}`} onClick={() => setType(t)}>{t}</button>
          ))}
        </div>

        {tab === "self" ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
            {filteredCars.map((v, i) => (
              <div key={v.id} className={`card fade-up delay-${Math.min(i+1,5)}`} style={{ padding: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
                  <div style={{ width: 64, height: 64, borderRadius: 14, background: `${v.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>
                    {v.img}
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 600, fontSize: 17 }}>{v.name}</h3>
                    <span className="badge badge-muted" style={{ marginTop: 4, fontSize: 11 }}>{v.type}</span>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                  {[["👥 Seats", v.seats],["⛽ Fuel",v.fuel],["⚙️ Trans.",v.transmission]].map(([k,val]) => (
                    <div key={k} style={{ background: "rgba(255,255,255,.04)", borderRadius: 8, padding: "8px 10px" }}>
                      <div style={{ fontSize: 11, color: "var(--muted)" }}>{k}</div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{val}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 18 }}>
                  {v.features.map(f => <span key={f} className="badge badge-muted" style={{ fontSize: 11 }}>{f}</span>)}
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 600, color: "var(--gold)" }}>{fmt(v.price)}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>per day</div>
                  </div>
                  <button className={`btn btn-sm ${inCart(`car-${v.id}`)?"btn-ghost":"btn-primary"}`}
                    onClick={() => !inCart(`car-${v.id}`) && onAdd({ id: `car-${v.id}`, type: "Car Rental", name: v.name, price: v.price, qty: 1, detail: "1 Day · Self-Drive", emoji: "🚗" })}>
                    {inCart(`car-${v.id}`) ? <><Icon name="check" size={13}/> Added</> : <><Icon name="plus" size={13}/> Add</>}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>
            {/* Km estimate */}
            <div className="card" style={{ padding: 24, marginBottom: 28, maxWidth: 600 }}>
              <h3 style={{ fontWeight: 600, marginBottom: 16 }}>Estimate Your Trip Distance</h3>
              <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 8 }}>
                    Estimated Distance: <strong style={{ color: "var(--text)" }}>{km} km</strong>
                  </label>
                  <input type="range" min={30} max={500} step={10} value={km} onChange={e => setKm(+e.target.value)} />
                </div>
                <div style={{ background: "rgba(201,169,110,.08)", border: "1px solid rgba(201,169,110,.2)", borderRadius: 10, padding: "10px 18px" }}>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>Min. charge for Sedan</div>
                  <div style={{ fontWeight: 600, color: "var(--gold)" }}>{fmt(Math.max(80,km) * 14 + 500)}</div>
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
              {filteredDrivers.map((v, i) => {
                const total = Math.max(v.minKm, km) * v.perKm + v.baseFare;
                return (
                  <div key={v.id} className={`card fade-up delay-${Math.min(i+1,4)}`} style={{ padding: 24 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
                      <span style={{ fontSize: 36 }}>{v.img}</span>
                      <div>
                        <h3 style={{ fontWeight: 600, fontSize: 17 }}>{v.name}</h3>
                        <span className="badge badge-muted" style={{ fontSize: 11 }}>{v.type}</span>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                      {[["Per km", `₹${v.perKm}`],["Base fare", fmt(v.baseFare)],["Min. km", `${v.minKm} km`],["Est. total", fmt(total)]].map(([k,val]) => (
                        <div key={k} style={{ background: "rgba(255,255,255,.04)", borderRadius: 8, padding: "8px 10px" }}>
                          <div style={{ fontSize: 11, color: "var(--muted)" }}>{k}</div>
                          <div style={{ fontSize: 13, fontWeight: 500, color: k==="Est. total"?"var(--gold)":"var(--text)" }}>{val}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 18 }}>
                      {v.features.map(f => <span key={f} className="badge badge-muted" style={{ fontSize: 11 }}>{f}</span>)}
                    </div>
                    <button className={`btn mobile-full ${inCart(`driver-${v.id}`)?"btn-ghost":"btn-primary"}`} style={{ width: "100%" }}
                      onClick={() => !inCart(`driver-${v.id}`) && onAdd({ id: `driver-${v.id}`, type: "Driver Tour", name: v.name, price: total, qty: 1, detail: `${km} km · Per-km Tour`, emoji: "🚖" })}>
                      {inCart(`driver-${v.id}`) ? <><Icon name="check" size={15}/> Added to Cart</> : <><Icon name="plus" size={15}/> Add to Cart — {fmt(total)}</>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Activities Page ──────────────────────────────────────────────────────────
const ActivitiesPage = ({ onAdd, cart }) => {
  const [filter, setFilter] = useState("All");
  const inCart = id => cart.some(i => i.id === `act-${id}`);
  const types = ["All", "Adventure", "Sightseeing", "Cultural", "Nature"];
  const filtered = ACTIVITIES.filter(a => filter === "All" || a.type === filter);

  return (
    <div style={{ paddingTop: 68, minHeight: "100vh" }}>
      <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)", padding: "32px 32px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <h2 className="display" style={{ fontSize: 38, marginBottom: 6 }}>Local Experiences</h2>
          <p style={{ color: "var(--muted)", marginBottom: 24 }}>Curated activities, tours & things to do</p>
          <div style={{ display: "flex", gap: 8 }}>
            {types.map(t => <button key={t} className={`chip ${filter===t?"active":""}`} onClick={() => setFilter(t)}>{t}</button>)}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 32px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 22 }}>
          {filtered.map((a, i) => (
            <div key={a.id} className={`card fade-up delay-${Math.min(i+1,6)}`} style={{ padding: 26 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 14 }}>
                <div style={{ width: 60, height: 60, borderRadius: 14, background: "rgba(201,169,110,.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, flexShrink: 0 }}>{a.img}</div>
                <div>
                  <span className="badge badge-muted" style={{ fontSize: 11, marginBottom: 6 }}>{a.type}</span>
                  <h3 style={{ fontWeight: 600, fontSize: 17, lineHeight: 1.3 }}>{a.name}</h3>
                </div>
              </div>
              <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>{a.desc}</p>
              <div style={{ display: "flex", gap: 14, marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <Icon name="star" size={13} color="var(--gold)" />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{a.rating}</span>
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>({a.reviews})</span>
                </div>
                <span style={{ fontSize: 13, color: "var(--muted)" }}>⏱ {a.duration}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 600, color: "var(--gold)" }}>{fmt(a.price)}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>per person</div>
                </div>
                <button className={`btn btn-sm ${inCart(a.id)?"btn-ghost":"btn-primary"}`}
                  onClick={() => !inCart(a.id) && onAdd({ id: `act-${a.id}`, type: "Activity", name: a.name, price: a.price, qty: 1, detail: a.duration, emoji: a.img })}>
                  {inCart(a.id) ? <><Icon name="check" size={13}/> Added</> : <><Icon name="plus" size={13}/> Add to Cart</>}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Cart Drawer ──────────────────────────────────────────────────────────────
const CartDrawer = ({ cart, onClose, onRemove, onCheckout }) => {
  const subtotal = cart.reduce((s, i) => s + i.price * (i.qty||1), 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;

  const grouped = cart.reduce((acc, item) => {
    (acc[item.type] = acc[item.type] || []).push(item);
    return acc;
  }, {});

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="cart-drawer">
        {/* Header */}
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h2 className="display" style={{ fontSize: 26 }}>Your Cart</h2>
            <p style={{ color: "var(--muted)", fontSize: 13 }}>{cart.length} item{cart.length!==1?"s":""}</p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", padding: 8 }}>
            <Icon name="x" size={20} />
          </button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px" }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🛒</div>
              <p style={{ color: "var(--muted)" }}>Your cart is empty</p>
              <button className="btn btn-outline btn-sm" onClick={onClose} style={{ marginTop: 16 }}>Browse Services</button>
            </div>
          ) : (
            Object.entries(grouped).map(([type, items]) => (
              <div key={type} style={{ marginBottom: 24 }}>
                <p style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 2, marginBottom: 10 }}>{type}</p>
                {items.map(item => (
                  <div key={item.id} className="fade-in" style={{ display: "flex", gap: 14, padding: "14px 0", borderBottom: "1px solid var(--border)" }}>
                    <div style={{ width: 44, height: 44, borderRadius: 10, background: "rgba(201,169,110,.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                      {item.emoji}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, fontSize: 14 }}>{item.name}</div>
                      <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 2 }}>{item.detail}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 600, color: "var(--gold)" }}>{fmt(item.price)}</div>
                      <button onClick={() => onRemove(item.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--danger)", marginTop: 4, padding: 0 }}>
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div style={{ padding: "20px 24px", borderTop: "1px solid var(--border)" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "var(--muted)" }}>
                <span>Subtotal</span><span>{fmt(subtotal)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "var(--muted)" }}>
                <span>GST (18%)</span><span>{fmt(tax)}</span>
              </div>
              <hr className="divider" style={{ margin: "8px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 18 }}>
                <span>Total</span>
                <span style={{ color: "var(--gold)" }}>{fmt(total)}</span>
              </div>
            </div>
            <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center", fontSize: 15 }} onClick={onCheckout}>
              Proceed to Checkout <Icon name="arrow" size={16} />
            </button>
          </div>
        )}
      </div>
    </>
  );
};

// ─── Checkout Page ────────────────────────────────────────────────────────────
const CheckoutPage = ({ cart, onConfirm, onBack }) => {
  const [step, setStep] = useState(1); // 1=contact, 2=payment
  const [form, setForm] = useState({ name: "", email: "", phone: "", payMethod: "card", card: "", expiry: "", cvv: "", upi: "" });
  const [loading, setLoading] = useState(false);

  const subtotal = cart.reduce((s, i) => s + i.price * (i.qty||1), 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleConfirm = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); onConfirm(); }, 2000);
  };

  const steps = ["Contact", "Payment", "Confirm"];

  return (
    <div style={{ paddingTop: 68, minHeight: "100vh", padding: "68px 32px 60px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        {/* Back */}
        <button onClick={onBack} className="btn btn-ghost btn-sm" style={{ marginBottom: 32, marginTop: 16 }}>
          <Icon name="back" size={16} /> Back
        </button>

        <h2 className="display" style={{ fontSize: 40, marginBottom: 36 }}>Checkout</h2>

        {/* Progress */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: 44 }}>
          {steps.map((s, i) => (
            <div key={s} style={{ display: "flex", alignItems: "center", flex: i < steps.length-1 ? 1 : 0 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: step > i+1 ? "var(--gold)" : step === i+1 ? "var(--gold)" : "var(--border)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: step >= i+1 ? "#0d0b09" : "var(--muted)",
                  fontWeight: 600, fontSize: 14, flexShrink: 0,
                }}>
                  {step > i+1 ? <Icon name="check" size={16} color="#0d0b09" /> : i+1}
                </div>
                <span style={{ fontSize: 12, color: step === i+1 ? "var(--text)" : "var(--muted)" }}>{s}</span>
              </div>
              {i < steps.length-1 && <div className={`step-line ${step > i+1 ? "done" : ""}`} style={{ margin: "0 12px", marginBottom: 20 }} />}
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 28, alignItems: "start" }}>
          {/* Form */}
          <div>
            {step === 1 && (
              <div className="card fade-in" style={{ padding: 28 }}>
                <h3 style={{ fontWeight: 600, marginBottom: 20, fontSize: 20 }}>Contact Information</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {[["Full Name","name","text","👤"],["Email","email","email","📧"],["Phone","phone","tel","📱"]].map(([l,k,t,e]) => (
                    <div key={k}>
                      <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 6 }}>{e} {l}</label>
                      <input type={t} className="input" value={form[k]} onChange={e => set(k, e.target.value)} placeholder={`Enter your ${l.toLowerCase()}`} />
                    </div>
                  ))}
                </div>
                <button className="btn btn-primary" style={{ marginTop: 24, width: "100%", justifyContent: "center" }}
                  onClick={() => setStep(2)} disabled={!form.name || !form.email || !form.phone}>
                  Continue to Payment <Icon name="arrow" size={16} />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="card fade-in" style={{ padding: 28 }}>
                <h3 style={{ fontWeight: 600, marginBottom: 20, fontSize: 20 }}>Payment Method</h3>
                <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
                  {[["card","💳 Card"],["upi","⚡ UPI"],["wallet","👜 Wallet"]].map(([m,l]) => (
                    <button key={m} onClick={() => set("payMethod", m)}
                      style={{ flex:1, padding: "12px", border: `1px solid ${form.payMethod===m?"var(--gold)":"var(--border)"}`, borderRadius: 10, background: form.payMethod===m?"rgba(201,169,110,.08)":"transparent", color: form.payMethod===m?"var(--gold)":"var(--muted)", cursor: "pointer", fontSize: 14 }}>
                      {l}
                    </button>
                  ))}
                </div>
                {form.payMethod === "card" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div>
                      <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 6 }}>Card Number</label>
                      <input className="input" value={form.card} onChange={e => set("card", e.target.value)} placeholder="1234 5678 9012 3456" maxLength={19} />
                    </div>
                    <div style={{ display: "flex", gap: 14 }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 6 }}>Expiry</label>
                        <input className="input" value={form.expiry} onChange={e => set("expiry", e.target.value)} placeholder="MM/YY" maxLength={5} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 6 }}>CVV</label>
                        <input className="input" value={form.cvv} onChange={e => set("cvv", e.target.value)} placeholder="•••" maxLength={3} type="password" />
                      </div>
                    </div>
                  </div>
                )}
                {form.payMethod === "upi" && (
                  <div>
                    <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 6 }}>UPI ID</label>
                    <input className="input" value={form.upi} onChange={e => set("upi", e.target.value)} placeholder="yourname@upi" />
                  </div>
                )}
                {form.payMethod === "wallet" && (
                  <div style={{ display: "flex", gap: 10 }}>
                    {["PhonePe","Paytm","Amazon Pay","Google Pay"].map(w => (
                      <div key={w} className="card" style={{ padding: "12px 16px", cursor: "pointer", fontSize: 13, textAlign: "center" }}>{w}</div>
                    ))}
                  </div>
                )}
                <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                  <button className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
                  <button className="btn btn-primary" style={{ flex: 1, justifyContent: "center" }}
                    onClick={handleConfirm} disabled={loading}>
                    {loading ? (
                      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ width: 16, height: 16, border: "2px solid #0d0b09", borderTopColor: "transparent", borderRadius: "50%", animation: "spin .7s linear infinite", display: "inline-block" }} />
                        Processing…
                      </span>
                    ) : <>
                      <Icon name="check" size={16} /> Confirm & Pay {fmt(total)}
                    </>}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontWeight: 600, marginBottom: 18, fontSize: 17 }}>Order Summary</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {cart.map(item => (
                <div key={item.id} style={{ display: "flex", gap: 10, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>
                  <span style={{ fontSize: 20 }}>{item.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>{item.detail}</div>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: "var(--gold)" }}>{fmt(item.price)}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--muted)" }}><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--muted)" }}><span>GST 18%</span><span>{fmt(tax)}</span></div>
              <hr className="divider" />
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 18 }}><span>Total</span><span style={{ color: "var(--gold)" }}>{fmt(total)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Confirmation Page ────────────────────────────────────────────────────────
const ConfirmationPage = ({ cart, onHome }) => {
  const ref = `WNR-${Math.floor(100000 + Math.random() * 900000)}`;
  const total = cart.reduce((s,i)=>s+i.price*(i.qty||1),0);
  const tax = Math.round(total*.18);

  return (
    <div style={{ paddingTop: 68, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 32px" }}>
      <div style={{ maxWidth: 680, width: "100%", textAlign: "center" }}>
        {/* Tick */}
        <div className="fade-up" style={{ width: 88, height: 88, borderRadius: "50%", background: "rgba(110,201,150,.15)", border: "2px solid var(--success)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 28px", animation: "pulse 2s ease 3" }}>
          <Icon name="check" size={40} color="var(--success)" />
        </div>

        <h1 className="display fade-up delay-1" style={{ fontSize: 48, marginBottom: 10 }}>Booking Confirmed!</h1>
        <p className="fade-up delay-2" style={{ color: "var(--muted)", fontSize: 18, marginBottom: 32 }}>
          Your adventure awaits. All tickets have been sent to your email.
        </p>

        {/* Booking ref */}
        <div className="fade-up delay-3 card" style={{ display: "inline-block", padding: "16px 36px", marginBottom: 36, borderColor: "rgba(201,169,110,.3)" }}>
          <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4, letterSpacing: 2, textTransform: "uppercase" }}>Booking Reference</p>
          <p className="display" style={{ fontSize: 32, color: "var(--gold)", letterSpacing: 3 }}>{ref}</p>
        </div>

        {/* Items */}
        <div className="card fade-up delay-4" style={{ padding: 24, textAlign: "left", marginBottom: 24 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 18 }}>Your Bookings</h3>
          {cart.map(item => (
            <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
              <span style={{ fontSize: 24 }}>{item.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500 }}>{item.name}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{item.detail}</div>
              </div>
              <span className="badge badge-green">Confirmed</span>
              <span style={{ fontWeight: 600, color: "var(--gold)" }}>{fmt(item.price)}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14, fontWeight: 700, fontSize: 18 }}>
            Total: <span style={{ color: "var(--gold)", marginLeft: 10 }}>{fmt(total + tax)}</span>
          </div>
        </div>

        {/* Info tiles */}
        <div className="fade-up delay-5" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 36 }}>
          {[["mail","Email Sent","Check your inbox"],["phone","SMS Sent","Booking details"],["ticket","E-Tickets","Ready to download"]].map(([ic,h,s]) => (
            <div key={h} className="card" style={{ padding: 18, textAlign: "center" }}>
              <Icon name={ic} size={20} color="var(--gold)" />
              <div style={{ fontWeight: 600, fontSize: 14, marginTop: 8 }}>{h}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>{s}</div>
            </div>
          ))}
        </div>

        <div className="fade-up delay-6">
          <button className="btn btn-primary btn-lg" onClick={onHome}>
            Plan Another Trip <Icon name="arrow" size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const [dest, setDest] = useState(null);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = msg => { setToast(msg); };

  const addToCart = item => {
    setCart(c => [...c, item]);
    showToast(`${item.emoji} ${item.name} added to cart!`);
  };

  const removeFromCart = id => setCart(c => c.filter(i => i.id !== id));

  const goCheckout = () => { setCartOpen(false); setPage("checkout"); };

  const onConfirm = () => { setPage("confirmation"); };

  const goHome = () => { setCart([]); setPage("home"); };

  const onNav = p => {
    setPage(p);
    setCartOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <FontLink />
      <Header page={page} onNav={onNav} cart={cart} onCartOpen={() => setCartOpen(true)} />

      <main>
        {page === "home"         && <HomePage onNav={onNav} onDestSelect={setDest} />}
        {page === "destination"  && <DestinationPage dest={dest} onNav={onNav} />}
        {page === "hotels"       && <HotelsPage onAdd={addToCart} cart={cart} />}
        {page === "vehicles"     && <VehiclesPage onAdd={addToCart} cart={cart} />}
        {page === "activities"   && <ActivitiesPage onAdd={addToCart} cart={cart} />}
        {page === "checkout"     && <CheckoutPage cart={cart} onConfirm={onConfirm} onBack={() => setPage("home")} />}
        {page === "confirmation" && <ConfirmationPage cart={cart} onHome={goHome} />}
      </main>

      {cartOpen && <CartDrawer cart={cart} onClose={() => setCartOpen(false)} onRemove={removeFromCart} onCheckout={goCheckout} />}
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </>
  );
}