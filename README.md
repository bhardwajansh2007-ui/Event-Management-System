# EventHub - Modern Event Management & Ticketing System

A feature-packed, responsive, modern web application for managing, discovering, and hosting events, built purely with **HTML5, CSS3, and JavaScript (ES6+)**.

---

## 🌟 Key Features

### 1. 🔍 Discovery & Advanced Event Exploration
- **Hero Banner with Quick Search**: Search in real time by event title, location, category, or description keywords.
- **Multi-Level Filters**:
  - Filter by Category (*Technology & AI, Music & Concerts, Business & Startups, Design & Arts, Sports & Fitness, Workshops*).
  - Quick Category Filter Pills.
  - Filter by Date (*Today, This Weekend, Upcoming Month*).
  - Toggle for **Free Events Only**.
  - Dynamic Sorting (*Date: Soonest First, Price: Low to High, Price: High to Low, Most Popular*).
- **Interactive Event Cards**:
  - High-resolution cover images with fallback handling.
  - Visual status badges (Category, Price tag / FREE badge).
  - Live seat occupancy progress bar with color-coded capacity thresholds.
  - One-click Favorite / Bookmark heart toggle persisted to storage.

### 2. 🎟️ Seamless Ticket Booking & Digital QR Pass
- **Tiered Ticket Selection**: Choose between *General Admission* and *VIP All-Access* with automated calculation.
- **Dynamic Quantity Stepper**: Select number of attendees with real-time subtotal computation.
- **Attendee Form**: Collects full name, email, phone, and company/organization.
- **Capacity Management**: Automatically decrements remaining seats and marks sold-out events.
- **Digital QR Ticket Pass**:
  - Automatically generates an airline-style digital pass with unique Reference Code (e.g., `EH-XXXXXX`).
  - Procedurally generated SVG QR code for admission scanners.
  - Integrated **Print Ticket** action optimized with `@media print` CSS.

### 3. 📂 "My Bookings" Section
- Access all registered tickets in one place.
- Re-open digital QR passes anytime.
- Cancel existing reservations with automated capacity restoration.

### 4. 📊 Organizer Control Center (Dashboard)
- **Live KPI Analytics**:
  - Active Events Counter
  - Total Attendees / Confirmed Bookings
  - Gross Ticket Revenue ($)
  - Average Fill Rate / Occupancy (%)
- **Visual Analytics**: Interactive sales breakdown progress bars per event category.
- **Event Inventory Management Table**:
  - Real-time search/filter across the table.
  - Occupancy percentage and status tags (*Active* vs *Sold Out*).
  - Edit Event and Delete Event actions with instant sync.
- **Export to JSON**: Download the full events database as a JSON backup file.

### 5. 🚀 Host & Publish Events
- Modal form to publish new events or edit existing listings.
- Configurable title, category, date, time, duration, format (*In-Person* vs *Virtual/Hybrid*), venue, base price, VIP price, total capacity, and organizer details.
- Preset image picker or custom cover image URL.

### 6. 🎨 High-End Design & UI/UX
- **Dark / Light Mode**: Smooth theme toggling saved in `localStorage`.
- **Glassmorphism Aesthetics**: Modern translucent cards, glowing accents, and fluid transitions.
- **Floating Toast Notifications**: Instant feedback for booking confirmations, creations, edits, and cancellations.
- **Fully Responsive**: Optimized for desktop monitors, tablets, and smartphones.

---

## 🚀 How to Run the Website

### Option 1: Direct File Opening
Double-click `index.html` or open it in any modern web browser (Chrome, Edge, Firefox, Safari, etc.):
```bash
# In Windows PowerShell:
Start-Process index.html
```

### Option 2: Using Any Local Development Server
If you prefer running via a local HTTP server:

```bash
# Python 3:
python -m http.server 8000

# Node.js npx:
npx serve
```
Then navigate to `http://localhost:8000` in your browser.

---

## 📁 File Structure

```
d:\outsource\pro se\
├── index.html       # Semantic HTML layout, navigation, modals, and templates
├── styles.css       # Complete CSS with custom variables, dark/light theme, and print styles
├── app.js           # Full JavaScript application logic, state management, and SVG QR generation
└── README.md        # Documentation and feature guide
```

---

## 💾 Data Persistence
All modifications (creating new events, booking tickets, cancelling bookings, toggling favorites, editing events, and theme preferences) are saved in the browser's `localStorage` so your data persists across page reloads. A **"Reset Sample Data"** button is provided in the Organizer Hub to restore clean demonstration data at any time.
