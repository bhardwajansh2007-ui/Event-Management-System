/**
 * ===================================================================
 * EVENTHUB - APPLICATION CONTROLLER & LOGIC
 * Features: State management with LocalStorage, Search & Filtering,
 * Ticket Booking Wizard, Digital Pass Generation with SVG QR Code,
 * Event Creation, Organizer Analytics Dashboard, Theme Engine.
 * ===================================================================
 */

// Sample seed events dataset for immediate, high-fidelity experience
const INITIAL_EVENTS = [
  {
    id: "evt-101",
    title: "AI & Next-Gen Developer World Summit 2026",
    category: "Technology",
    date: "2026-12-15",
    time: "09:00",
    duration: "2 Days",
    location: "Moscone Center, San Francisco, CA",
    type: "In-Person",
    basePrice: 199,
    vipPrice: 399,
    capacity: 1200,
    ticketsSold: 940,
    organizer: "DevCon Global Alliance",
    organizerEmail: "contact@devconglobal.io",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
    description: "Immerse yourself in two days of cutting-edge keynotes, hands-on lab sessions, and architectural deep-dives. Discover autonomous agents, local foundation models, and production AI engineering from industry pioneers."
  },
  {
    id: "evt-102",
    title: "Neon Horizon Electronic Music Festival",
    category: "Music",
    date: "2026-12-20",
    time: "18:00",
    duration: "10 Hours",
    location: "Bayfront Amphitheater, Miami, FL",
    type: "In-Person",
    basePrice: 85,
    vipPrice: 180,
    capacity: 3500,
    ticketsSold: 2850,
    organizer: "Pulse Soundworks",
    organizerEmail: "tickets@pulsesoundworks.com",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80",
    description: "Electrifying laser choreographies, dual mainstages, and iconic headlining sets from internationally acclaimed synthwave, house, and techno artists. Food trucks and art installations on site."
  },
  {
    id: "evt-103",
    title: "SaaS Scale & Venture Capital Conclave",
    category: "Business",
    date: "2026-12-08",
    time: "10:00",
    duration: "1 Day",
    location: "Metropolitan Business Hub, New York, NY",
    type: "In-Person",
    basePrice: 120,
    vipPrice: 260,
    capacity: 600,
    ticketsSold: 510,
    organizer: "VentureFront Ventures",
    organizerEmail: "summit@venturefront.com",
    image: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
    description: "Join leading venture capitalists, private equity partners, and unicorn founders for high-impact panels on scaling revenue, product-led growth, and seed-to-IPO operational strategies."
  },
  {
    id: "evt-104",
    title: "Modern UI/UX Design System Masterclass",
    category: "Design",
    date: "2026-12-12",
    time: "14:00",
    duration: "4 Hours",
    location: "Online / Virtual Studio",
    type: "Online / Hybrid",
    basePrice: 0,
    vipPrice: 45,
    capacity: 800,
    ticketsSold: 670,
    organizer: "DesignCraft Collective",
    organizerEmail: "hello@designcraft.co",
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80",
    description: "A comprehensive live workshop on architecting enterprise-grade token systems, micro-interactions, accessibility patterns, and multi-brand design libraries in Figma and code."
  },
  {
    id: "evt-105",
    title: "Urban Half Marathon & 10K Endurance Run",
    category: "Sports",
    date: "2026-12-18",
    time: "06:30",
    duration: "5 Hours",
    location: "City Park Central Plaza, Austin, TX",
    type: "In-Person",
    basePrice: 45,
    vipPrice: 90,
    capacity: 2000,
    ticketsSold: 1650,
    organizer: "Austin Athletic League",
    organizerEmail: "run@austinathletics.org",
    image: "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=1200&q=80",
    description: "Certified scenic course looping around downtown landmarks and river trails. Includes chip timing, dry-fit finisher jersey, hydration stations, recovery expo, and post-race brunch."
  },
  {
    id: "evt-106",
    title: "Full-Stack Web3 & Smart Contract Workshop",
    category: "Workshop",
    date: "2026-12-22",
    time: "13:00",
    duration: "6 Hours",
    location: "TechSpace Coworking, Seattle, WA",
    type: "In-Person",
    basePrice: 75,
    vipPrice: 130,
    capacity: 350,
    ticketsSold: 180,
    organizer: "Decentralized Builders Collective",
    organizerEmail: "info@decentralizedbuilders.dev",
    image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
    description: "Hands-on builder bootcamp covering Solidity security, zero-knowledge proofs, indexer protocols, and constructing secure dApp architectures from scratch with real testnet deployments."
  }
];

class EventApp {
  constructor() {
    this.STORAGE_KEY_EVENTS = "eventhub_events_v2";
    this.STORAGE_KEY_BOOKINGS = "eventhub_bookings_v2";
    this.STORAGE_KEY_BOOKMARKS = "eventhub_bookmarks_v2";
    this.STORAGE_KEY_THEME = "eventhub_theme_v2";

    this.events = [];
    this.bookings = [];
    this.bookmarks = new Set();
    this.currentView = "explore";
    this.selectedCategoryPill = "all";
    this.currentBookingTier = "general";

    this.init();
  }

  init() {
    this.loadState();
    this.initTheme();
    this.setupEventListeners();
    this.renderEvents();
    this.updateBadges();
  }

  // Load state from localStorage or initialize with seed data
  loadState() {
    try {
      const storedEvents = localStorage.getItem(this.STORAGE_KEY_EVENTS);
      this.events = storedEvents ? JSON.parse(storedEvents) : [...INITIAL_EVENTS];
      if (!storedEvents) {
        this.saveEvents();
      }

      const storedBookings = localStorage.getItem(this.STORAGE_KEY_BOOKINGS);
      this.bookings = storedBookings ? JSON.parse(storedBookings) : [];

      const storedBookmarks = localStorage.getItem(this.STORAGE_KEY_BOOKMARKS);
      this.bookmarks = storedBookmarks ? new Set(JSON.parse(storedBookmarks)) : new Set();
    } catch (e) {
      console.error("Error reading localStorage:", e);
      this.events = [...INITIAL_EVENTS];
      this.bookings = [];
      this.bookmarks = new Set();
    }
  }

  saveEvents() {
    localStorage.setItem(this.STORAGE_KEY_EVENTS, JSON.stringify(this.events));
  }

  saveBookings() {
    localStorage.setItem(this.STORAGE_KEY_BOOKINGS, JSON.stringify(this.bookings));
    this.updateBadges();
  }

  saveBookmarks() {
    localStorage.setItem(this.STORAGE_KEY_BOOKMARKS, JSON.stringify(Array.from(this.bookmarks)));
  }

  updateBadges() {
    const badge = document.getElementById("myTicketsBadge");
    if (badge) {
      badge.textContent = this.bookings.length;
      badge.style.display = this.bookings.length > 0 ? "inline-block" : "none";
    }
  }

  // Theme Management (Dark / Light)
  initTheme() {
    const savedTheme = localStorage.getItem(this.STORAGE_KEY_THEME) || "dark";
    document.body.setAttribute("data-theme", savedTheme);
    this.updateThemeIcon(savedTheme);

    const toggleBtn = document.getElementById("themeToggleBtn");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => this.toggleTheme());
    }
  }

  toggleTheme() {
    const currentTheme = document.body.getAttribute("data-theme") || "dark";
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    document.body.setAttribute("data-theme", nextTheme);
    localStorage.setItem(this.STORAGE_KEY_THEME, nextTheme);
    this.updateThemeIcon(nextTheme);
    this.showToast(`Switched to ${nextTheme} mode`, "info");
  }

  updateThemeIcon(theme) {
    const icon = document.querySelector("#themeToggleBtn i");
    if (icon) {
      icon.className = theme === "dark" ? "fa-solid fa-moon" : "fa-solid fa-sun";
    }
  }

  // Event Listeners for search & mobile menu
  setupEventListeners() {
    const searchInput = document.getElementById("searchInput");
    const clearBtn = document.getElementById("clearSearchBtn");

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        if (clearBtn) {
          clearBtn.classList.toggle("hidden", e.target.value.trim().length === 0);
        }
        this.applyFilters();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        if (searchInput) {
          searchInput.value = "";
          clearBtn.classList.add("hidden");
          this.applyFilters();
        }
      });
    }

    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const navLinks = document.querySelector(".nav-links");
    if (mobileMenuBtn && navLinks) {
      mobileMenuBtn.addEventListener("click", () => {
        navLinks.classList.toggle("mobile-open");
      });
    }

    // Close modals on Esc key
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop.show").forEach((m) => {
          m.classList.remove("show");
        });
      }
    });

    // Close modal on outside click
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          backdrop.classList.remove("show");
        }
      });
    });
  }

  // Navigation View Switching
  switchView(viewName) {
    this.currentView = viewName;

    // Update nav link active state
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-view") === viewName);
    });

    // Toggle views
    const viewExplore = document.getElementById("viewExplore");
    const viewMyTickets = document.getElementById("viewMyTickets");
    const viewDashboard = document.getElementById("viewDashboard");

    if (viewExplore) viewExplore.classList.toggle("active", viewName === "explore");
    if (viewMyTickets) viewMyTickets.classList.toggle("active", viewName === "my-tickets");
    if (viewDashboard) viewDashboard.classList.toggle("active", viewName === "dashboard");

    // Close mobile menu if open
    const navLinks = document.querySelector(".nav-links");
    if (navLinks) navLinks.classList.remove("mobile-open");

    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (viewName === "explore") {
      this.renderEvents();
    } else if (viewName === "my-tickets") {
      this.renderMyTickets();
    } else if (viewName === "dashboard") {
      this.renderDashboard();
    }
  }

  // ==================== EXPLORE & FILTERING ====================
  setCategoryPill(category) {
    this.selectedCategoryPill = category;
    document.querySelectorAll(".filter-pill").forEach((pill) => {
      pill.classList.toggle("active", pill.getAttribute("data-cat") === category);
    });

    const categoryFilter = document.getElementById("categoryFilter");
    if (categoryFilter) {
      categoryFilter.value = category;
    }
    this.applyFilters();
  }

  applyFilters() {
    const searchVal = (document.getElementById("searchInput")?.value || "").toLowerCase().trim();
    const catVal = this.selectedCategoryPill !== "all" 
      ? this.selectedCategoryPill 
      : (document.getElementById("categoryFilter")?.value || "all");
    const dateVal = document.getElementById("dateFilter")?.value || "all";
    const sortVal = document.getElementById("sortBySelect")?.value || "date-asc";
    const freeOnly = document.getElementById("freeOnlyToggle")?.checked || false;

    const todayStr = new Date().toISOString().split("T")[0];

    let filtered = this.events.filter((evt) => {
      // Keyword match (Title, Location, Category, Description)
      const matchesSearch =
        !searchVal ||
        evt.title.toLowerCase().includes(searchVal) ||
        evt.location.toLowerCase().includes(searchVal) ||
        evt.category.toLowerCase().includes(searchVal) ||
        evt.description.toLowerCase().includes(searchVal);

      // Category match
      const matchesCat = catVal === "all" || evt.category.toLowerCase() === catVal.toLowerCase();

      // Free filter
      const matchesFree = !freeOnly || evt.basePrice === 0;

      // Date match
      let matchesDate = true;
      if (dateVal === "today") {
        matchesDate = evt.date === todayStr;
      } else if (dateVal === "this-weekend") {
        // Simplified weekend filter: next 7 days
        const evtDate = new Date(evt.date);
        const now = new Date();
        const diffDays = (evtDate - now) / (1000 * 60 * 60 * 24);
        matchesDate = diffDays >= 0 && diffDays <= 7;
      } else if (dateVal === "upcoming") {
        matchesDate = evt.date >= todayStr;
      }

      return matchesSearch && matchesCat && matchesFree && matchesDate;
    });

    // Sorting
    filtered.sort((a, b) => {
      if (sortVal === "date-asc") {
        return new Date(a.date) - new Date(b.date);
      } else if (sortVal === "price-asc") {
        return a.basePrice - b.basePrice;
      } else if (sortVal === "price-desc") {
        return b.basePrice - a.basePrice;
      } else if (sortVal === "popular") {
        return (b.ticketsSold / b.capacity) - (a.ticketsSold / a.capacity);
      }
      return 0;
    });

    this.renderEvents(filtered);
  }

  resetFilters() {
    const searchInput = document.getElementById("searchInput");
    if (searchInput) searchInput.value = "";
    const clearBtn = document.getElementById("clearSearchBtn");
    if (clearBtn) clearBtn.classList.add("hidden");

    const categoryFilter = document.getElementById("categoryFilter");
    if (categoryFilter) categoryFilter.value = "all";

    const dateFilter = document.getElementById("dateFilter");
    if (dateFilter) dateFilter.value = "all";

    const freeToggle = document.getElementById("freeOnlyToggle");
    if (freeToggle) freeToggle.checked = false;

    const sortSelect = document.getElementById("sortBySelect");
    if (sortSelect) sortSelect.value = "date-asc";

    this.setCategoryPill("all");
    this.renderEvents(this.events);
    this.showToast("Filters reset to default", "info");
  }

  // Render Event Cards in Grid
  renderEvents(eventsToRender = this.events) {
    const grid = document.getElementById("eventsGrid");
    const emptyState = document.getElementById("noEventsState");
    const countDisplay = document.getElementById("eventCountDisplay");

    if (!grid) return;

    if (countDisplay) {
      countDisplay.textContent = eventsToRender.length;
    }

    if (eventsToRender.length === 0) {
      grid.innerHTML = "";
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    if (emptyState) emptyState.classList.add("hidden");

    grid.innerHTML = eventsToRender
      .map((evt) => {
        const isBookmarked = this.bookmarks.has(evt.id);
        const remainingSeats = Math.max(0, evt.capacity - evt.ticketsSold);
        const percentFilled = Math.min(100, Math.round((evt.ticketsSold / evt.capacity) * 100));
        const isSoldOut = remainingSeats === 0;

        // Format nice date
        const dateObj = new Date(evt.date + "T" + (evt.time || "00:00"));
        const dateFormatted = !isNaN(dateObj)
          ? dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
          : evt.date;

        const priceBadgeHtml =
          evt.basePrice === 0
            ? `<div class="event-price-badge free">FREE</div>`
            : `<div class="event-price-badge">$${evt.basePrice}</div>`;

        return `
          <article class="event-card" data-id="${evt.id}">
            <div class="event-card-media">
              <img src="${evt.image}" alt="${this.escapeHtml(evt.title)}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80'" />
              <div class="event-category-badge">${evt.category}</div>
              ${priceBadgeHtml}
              <button class="event-bookmark-btn ${isBookmarked ? "active" : ""}" 
                      title="${isBookmarked ? "Remove Bookmark" : "Save Event"}" 
                      onclick="app.toggleBookmark('${evt.id}', event)">
                <i class="${isBookmarked ? "fa-solid" : "fa-regular"} fa-heart"></i>
              </button>
            </div>
            
            <div class="event-card-body">
              <div class="event-meta-row">
                <span><i class="fa-regular fa-calendar"></i> ${dateFormatted}</span>
                <span><i class="fa-regular fa-clock"></i> ${evt.time}</span>
              </div>

              <h3 class="event-card-title">${this.escapeHtml(evt.title)}</h3>
              
              <div class="event-card-venue">
                <i class="fa-solid fa-location-dot"></i>
                <span>${this.escapeHtml(evt.location)}</span>
              </div>

              <p class="event-card-desc">${this.escapeHtml(evt.description)}</p>

              <div class="event-capacity-bar-wrap">
                <div class="capacity-labels">
                  <span>${isSoldOut ? '<strong class="text-danger">Sold Out</strong>' : `${remainingSeats} spots left`}</span>
                  <span>${percentFilled}% Filled</span>
                </div>
                <div class="capacity-progress">
                  <div class="capacity-fill ${percentFilled > 85 ? "high" : ""}" style="width: ${percentFilled}%"></div>
                </div>
              </div>

              <div class="event-card-actions">
                <button class="btn btn-outline btn-sm" onclick="app.openEventDetail('${evt.id}')">
                  <i class="fa-solid fa-circle-info"></i> Details
                </button>
                <button class="btn btn-primary btn-sm" ${isSoldOut ? "disabled" : ""} onclick="app.openBookingModal('${evt.id}')">
                  <i class="fa-solid fa-ticket"></i> ${isSoldOut ? "Sold Out" : "Book Pass"}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Toggle Bookmark
  toggleBookmark(eventId, event) {
    if (event) event.stopPropagation();
    if (this.bookmarks.has(eventId)) {
      this.bookmarks.delete(eventId);
      this.showToast("Removed from saved events", "info");
    } else {
      this.bookmarks.add(eventId);
      this.showToast("Event saved to favorites!", "success");
    }
    this.saveBookmarks();
    this.renderEvents();
  }

  // ==================== EVENT DETAIL MODAL ====================
  openEventDetail(eventId) {
    const evt = this.events.find((e) => e.id === eventId);
    if (!evt) return;

    const content = document.getElementById("eventDetailContent");
    if (!content) return;

    const remainingSeats = Math.max(0, evt.capacity - evt.ticketsSold);
    const dateObj = new Date(evt.date + "T" + (evt.time || "00:00"));
    const fullDate = !isNaN(dateObj)
      ? dateObj.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
      : evt.date;

    content.innerHTML = `
      <div class="event-detail-banner">
        <img src="${evt.image}" alt="${this.escapeHtml(evt.title)}" />
      </div>

      <div class="event-detail-grid">
        <div class="event-detail-main">
          <div class="event-detail-tags">
            <span class="badge-subtle">${evt.category}</span>
            <span class="badge-subtle"><i class="fa-solid fa-globe"></i> ${evt.type}</span>
            <span class="badge-subtle"><i class="fa-regular fa-clock"></i> ${evt.duration || "Full Day"}</span>
          </div>

          <h2>${this.escapeHtml(evt.title)}</h2>
          <p style="color: var(--text-muted); line-height: 1.7; font-size: 1.05rem; margin-bottom: 2rem;">
            ${this.escapeHtml(evt.description)}
          </p>

          <h4 style="margin-bottom: 0.85rem; font-size: 1.15rem;"><i class="fa-solid fa-clipboard-check gradient-text"></i> Event Highlights & Perks</h4>
          <ul style="list-style: none; display: flex; flex-direction: column; gap: 0.6rem; color: var(--text-muted); margin-bottom: 2rem;">
            <li><i class="fa-solid fa-check text-success"></i> Instant Digital QR-Code admission badge sent upon registration</li>
            <li><i class="fa-solid fa-check text-success"></i> Access to all keynote sessions and workshop material</li>
            <li><i class="fa-solid fa-check text-success"></i> Networking lounge & attendee community platform access</li>
            <li><i class="fa-solid fa-check text-success"></i> Verified certificate of participation & speaker slides</li>
          </ul>

          <div style="background: var(--bg-input); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
            <div style="font-size: 0.85rem; text-transform: uppercase; color: var(--text-dim); font-weight: 700; margin-bottom: 0.3rem;">Organized By</div>
            <strong style="font-size: 1.1rem; color: var(--text-main);">${this.escapeHtml(evt.organizer)}</strong>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 0.2rem;">
              <i class="fa-regular fa-envelope"></i> ${this.escapeHtml(evt.organizerEmail || "support@eventhub.io")}
            </p>
          </div>
        </div>

        <div class="event-detail-sidebar">
          <div class="event-sidebar-card">
            <div class="event-sidebar-price">
              ${evt.basePrice === 0 ? "FREE" : `$${evt.basePrice}`}
              <span style="font-size: 0.85rem; color: var(--text-muted); font-weight: normal;">/ pass</span>
            </div>

            <div class="info-item">
              <i class="fa-solid fa-calendar-day"></i>
              <div>
                <strong>Date</strong>
                <span>${fullDate}</span>
              </div>
            </div>

            <div class="info-item">
              <i class="fa-solid fa-clock"></i>
              <div>
                <strong>Time</strong>
                <span>${evt.time} (${evt.duration || "Standard"})</span>
              </div>
            </div>

            <div class="info-item">
              <i class="fa-solid fa-map-pin"></i>
              <div>
                <strong>Location</strong>
                <span>${this.escapeHtml(evt.location)}</span>
              </div>
            </div>

            <div class="info-item">
              <i class="fa-solid fa-users"></i>
              <div>
                <strong>Availability</strong>
                <span>${remainingSeats > 0 ? `${remainingSeats} tickets available` : '<span class="text-danger">Sold Out</span>'}</span>
              </div>
            </div>

            <button class="btn btn-primary" style="width: 100%; margin-top: 1rem;" 
                    ${remainingSeats === 0 ? "disabled" : ""} 
                    onclick="app.closeModal('eventDetailModal'); app.openBookingModal('${evt.id}')">
              <i class="fa-solid fa-ticket"></i> ${remainingSeats === 0 ? "Sold Out" : "Proceed to Registration"}
            </button>
          </div>
        </div>
      </div>
    `;

    this.openModal("eventDetailModal");
  }

  // ==================== BOOKING WIZARD ====================
  openBookingModal(eventId) {
    const evt = this.events.find((e) => e.id === eventId);
    if (!evt) return;

    const remainingSeats = Math.max(0, evt.capacity - evt.ticketsSold);
    if (remainingSeats <= 0) {
      this.showToast("Sorry, this event is completely sold out!", "error");
      return;
    }

    const titleEl = document.getElementById("bookingEventTitle");
    const idInput = document.getElementById("bookingEventId");
    const qtyInput = document.getElementById("bookingQty");
    const tierOptions = document.getElementById("bookingTierOptions");

    if (titleEl) titleEl.textContent = `Reserve Pass: ${evt.title}`;
    if (idInput) idInput.value = evt.id;
    if (qtyInput) qtyInput.value = 1;

    this.currentBookingTier = "general";

    // Setup tier cards
    const vipPrice = evt.vipPrice || Math.round(evt.basePrice * 1.8 + 20);
    tierOptions.innerHTML = `
      <div class="tier-option-card selected" data-tier="general" onclick="app.selectBookingTier('general', ${evt.basePrice})">
        <div class="tier-name">General Admission</div>
        <div class="tier-price">${evt.basePrice === 0 ? "FREE" : `$${evt.basePrice}`}</div>
        <div class="tier-desc">Standard access pass</div>
      </div>
      <div class="tier-option-card" data-tier="vip" onclick="app.selectBookingTier('vip', ${vipPrice})">
        <div class="tier-name">VIP All-Access</div>
        <div class="tier-price">$${vipPrice}</div>
        <div class="tier-desc">Front seating & lounge perks</div>
      </div>
    `;

    this.updateBookingSummary(evt.basePrice);
    this.openModal("ticketBookingModal");
  }

  selectBookingTier(tier, price) {
    this.currentBookingTier = tier;
    document.querySelectorAll(".tier-option-card").forEach((card) => {
      card.classList.toggle("selected", card.getAttribute("data-tier") === tier);
    });

    const evtId = document.getElementById("bookingEventId")?.value;
    const evt = this.events.find((e) => e.id === evtId);
    if (evt) {
      const activePrice = tier === "vip" ? (evt.vipPrice || Math.round(evt.basePrice * 1.8 + 20)) : evt.basePrice;
      this.updateBookingSummary(activePrice);
    }
  }

  changeBookingQty(delta) {
    const qtyInput = document.getElementById("bookingQty");
    if (!qtyInput) return;
    let qty = parseInt(qtyInput.value) || 1;
    qty = Math.max(1, Math.min(10, qty + delta));
    qtyInput.value = qty;

    const evtId = document.getElementById("bookingEventId")?.value;
    const evt = this.events.find((e) => e.id === evtId);
    if (evt) {
      const activePrice = this.currentBookingTier === "vip" 
        ? (evt.vipPrice || Math.round(evt.basePrice * 1.8 + 20)) 
        : evt.basePrice;
      this.updateBookingSummary(activePrice);
    }
  }

  updateBookingSummary(unitPrice) {
    const qty = parseInt(document.getElementById("bookingQty")?.value || "1");
    const total = unitPrice * qty;

    const unitEl = document.getElementById("summaryUnitPrice");
    const totalEl = document.getElementById("summaryTotalPrice");

    if (unitEl) unitEl.textContent = unitPrice === 0 ? "FREE" : `$${unitPrice}.00`;
    if (totalEl) totalEl.textContent = total === 0 ? "FREE" : `$${total.toFixed(2)}`;
  }

  handleBookingSubmit(e) {
    e.preventDefault();
    const evtId = document.getElementById("bookingEventId")?.value;
    const evt = this.events.find((e) => e.id === evtId);
    if (!evt) return;

    const name = document.getElementById("bookingName")?.value.trim();
    const email = document.getElementById("bookingEmail")?.value.trim();
    const phone = document.getElementById("bookingPhone")?.value.trim();
    const company = document.getElementById("bookingCompany")?.value.trim();
    const qty = parseInt(document.getElementById("bookingQty")?.value || "1");

    if (!name || !email) {
      this.showToast("Please provide your name and email address", "error");
      return;
    }

    const remaining = evt.capacity - evt.ticketsSold;
    if (qty > remaining) {
      this.showToast(`Only ${remaining} seats left for this event!`, "error");
      return;
    }

    const unitPrice = this.currentBookingTier === "vip" 
      ? (evt.vipPrice || Math.round(evt.basePrice * 1.8 + 20)) 
      : evt.basePrice;
    const totalAmount = unitPrice * qty;

    // Generate unique booking ref
    const bookingRef = "EH-" + Math.floor(100000 + Math.random() * 900000);
    const newBooking = {
      id: "bkg-" + Date.now(),
      bookingRef,
      eventId: evt.id,
      eventTitle: evt.title,
      eventDate: evt.date,
      eventTime: evt.time,
      eventLocation: evt.location,
      eventImage: evt.image,
      category: evt.category,
      attendeeName: name,
      attendeeEmail: email,
      attendeePhone: phone,
      company: company || "Independent",
      tier: this.currentBookingTier === "vip" ? "VIP All-Access" : "General Admission",
      quantity: qty,
      unitPrice,
      totalAmount,
      bookedAt: new Date().toISOString()
    };

    // Update seat counts
    evt.ticketsSold += qty;
    this.saveEvents();

    // Save booking
    this.bookings.unshift(newBooking);
    this.saveBookings();

    // Close booking modal & reset form
    this.closeModal("ticketBookingModal");
    document.getElementById("bookingForm").reset();

    // Notify user & trigger digital ticket pass modal
    this.showToast(`🎉 Registration confirmed for ${name}!`, "success");
    this.renderEvents();
    this.openTicketPassModal(newBooking.id);
  }

  // ==================== DIGITAL TICKET PASS ====================
  openTicketPassModal(bookingId) {
    const booking = this.bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    const content = document.getElementById("ticketPassContent");
    if (!content) return;

    const qrSvg = this.generateSvgQrCode(booking.bookingRef);

    content.innerHTML = `
      <div class="digital-pass">
        <div class="digital-pass-header">
          <div class="pass-brand"><i class="fa-solid fa-calendar-check"></i> EventHub Official Digital Pass</div>
          <h2 class="pass-event-title">${this.escapeHtml(booking.eventTitle)}</h2>
        </div>
        
        <div class="digital-pass-body">
          <div class="pass-details-row">
            <div class="pass-item">
              <label>Attendee Name</label>
              <span>${this.escapeHtml(booking.attendeeName)}</span>
            </div>
            <div class="pass-item">
              <label>Pass Type & Qty</label>
              <span>${booking.tier} (${booking.quantity}x)</span>
            </div>
          </div>

          <div class="pass-details-row">
            <div class="pass-item">
              <label>Event Date & Time</label>
              <span>${booking.eventDate} at ${booking.eventTime}</span>
            </div>
            <div class="pass-item">
              <label>Venue</label>
              <span>${this.escapeHtml(booking.eventLocation)}</span>
            </div>
          </div>

          <div class="pass-details-row">
            <div class="pass-item">
              <label>Status</label>
              <span class="text-success"><i class="fa-solid fa-circle-check"></i> CONFIRMED / ADMISSION READY</span>
            </div>
            <div class="pass-item">
              <label>Total Paid</label>
              <span>${booking.totalAmount === 0 ? "FREE REGISTRATION" : `$${booking.totalAmount.toFixed(2)}`}</span>
            </div>
          </div>

          <div class="pass-qr-section">
            <div class="qr-code-svg">${qrSvg}</div>
            <div class="pass-code-text">${booking.bookingRef}</div>
            <small style="color: #64748b; font-size: 0.78rem;">Show this QR code at reception or venue security scanner</small>
          </div>
        </div>
      </div>
    `;

    this.openModal("ticketPassModal");
  }

  // Generates an elegant SVG representation of a scannable QR Code
  generateSvgQrCode(refCode) {
    // Generates a decorative, realistic matrix pattern seeded with reference code
    let seed = 0;
    for (let i = 0; i < refCode.length; i++) {
      seed = (seed * 31 + refCode.charCodeAt(i)) % 999999;
    }

    const size = 17;
    const cellSize = 7;
    const totalDim = size * cellSize;
    let rects = "";

    // Corner finder patterns (7x7 corners)
    const isCorner = (r, c) => {
      if (r < 7 && c < 7) return true; // Top-left
      if (r < 7 && c >= size - 7) return true; // Top-right
      if (r >= size - 7 && c < 7) return true; // Bottom-left
      return false;
    };

    // Render corner finder squares
    const drawFinder = (startX, startY) => {
      let f = "";
      // Outer 7x7
      f += `<rect x="${startX * cellSize}" y="${startY * cellSize}" width="${7 * cellSize}" height="${7 * cellSize}" fill="#0f172a" rx="4"/>`;
      f += `<rect x="${(startX + 1) * cellSize}" y="${(startY + 1) * cellSize}" width="${5 * cellSize}" height="${5 * cellSize}" fill="#ffffff" rx="2"/>`;
      f += `<rect x="${(startX + 2) * cellSize}" y="${(startY + 2) * cellSize}" width="${3 * cellSize}" height="${3 * cellSize}" fill="#0f172a" rx="2"/>`;
      return f;
    };

    rects += drawFinder(0, 0);
    rects += drawFinder(size - 7, 0);
    rects += drawFinder(0, size - 7);

    // Random pseudo-deterministic dots for body
    let pseudoRand = seed;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isCorner(r, c)) {
          pseudoRand = (pseudoRand * 9301 + 49297) % 233280;
          if (pseudoRand / 233280 > 0.45) {
            rects += `<rect x="${c * cellSize}" y="${r * cellSize}" width="${cellSize - 1}" height="${cellSize - 1}" fill="#0f172a" rx="1.5"/>`;
          }
        }
      }
    }

    return `
      <svg width="${totalDim}" height="${totalDim}" viewBox="0 0 ${totalDim} ${totalDim}" xmlns="http://www.w3.org/2000/svg">
        ${rects}
      </svg>
    `;
  }

  // ==================== MY TICKETS TAB ====================
  renderMyTickets() {
    const list = document.getElementById("ticketsList");
    const emptyState = document.getElementById("noTicketsState");
    if (!list) return;

    if (this.bookings.length === 0) {
      list.innerHTML = "";
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    if (emptyState) emptyState.classList.add("hidden");

    list.innerHTML = this.bookings
      .map((b) => {
        return `
          <div class="ticket-card">
            <div class="ticket-card-header">
              <span class="ticket-status-pill"><i class="fa-solid fa-circle-check"></i> Confirmed</span>
              <span class="ticket-ref-no">${b.bookingRef}</span>
            </div>

            <div class="ticket-card-body">
              <h3 class="ticket-event-name">${this.escapeHtml(b.eventTitle)}</h3>
              <div class="ticket-details-grid">
                <div class="ticket-info-item">
                  <label>Date & Time</label>
                  <span>${b.eventDate} @ ${b.eventTime}</span>
                </div>
                <div class="ticket-info-item">
                  <label>Tier</label>
                  <span>${b.tier}</span>
                </div>
                <div class="ticket-info-item">
                  <label>Attendee</label>
                  <span>${this.escapeHtml(b.attendeeName)}</span>
                </div>
                <div class="ticket-info-item">
                  <label>Tickets</label>
                  <span>${b.quantity} Pass(es)</span>
                </div>
              </div>
              <div style="font-size: 0.85rem; color: var(--text-muted);">
                <i class="fa-solid fa-location-dot"></i> ${this.escapeHtml(b.eventLocation)}
              </div>
            </div>

            <div class="ticket-perforation">
              <div class="perforation-line"></div>
            </div>

            <div class="ticket-card-footer">
              <button class="btn btn-outline btn-sm text-danger" onclick="app.cancelBooking('${b.id}')" title="Cancel Reservation">
                <i class="fa-solid fa-trash-can"></i> Cancel
              </button>
              <button class="btn btn-primary btn-sm" onclick="app.openTicketPassModal('${b.id}')">
                <i class="fa-solid fa-qrcode"></i> View QR Pass
              </button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  cancelBooking(bookingId) {
    const booking = this.bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    if (!confirm(`Are you sure you want to cancel your booking for "${booking.eventTitle}"?`)) {
      return;
    }

    // Restore seat capacity to event
    const evt = this.events.find((e) => e.id === booking.eventId);
    if (evt) {
      evt.ticketsSold = Math.max(0, evt.ticketsSold - booking.quantity);
      this.saveEvents();
    }

    // Remove from bookings
    this.bookings = this.bookings.filter((b) => b.id !== bookingId);
    this.saveBookings();

    this.showToast("Booking cancelled successfully and capacity restored", "info");
    this.renderMyTickets();
    this.renderEvents();
  }

  // ==================== ORGANIZER HUB & DASHBOARD ====================
  renderDashboard() {
    const activeEventsCount = this.events.length;
    let totalAttendees = 0;
    let grossRevenue = 0;
    let totalCapacity = 0;
    const categorySales = {};

    this.events.forEach((evt) => {
      totalAttendees += evt.ticketsSold;
      totalCapacity += evt.capacity;
      grossRevenue += evt.ticketsSold * evt.basePrice;

      if (!categorySales[evt.category]) {
        categorySales[evt.category] = 0;
      }
      categorySales[evt.category] += evt.ticketsSold;
    });

    const avgFillRate = totalCapacity > 0 ? Math.round((totalAttendees / totalCapacity) * 100) : 0;

    // Update KPI Cards
    const kpiEvents = document.getElementById("kpiActiveEvents");
    const kpiAttendees = document.getElementById("kpiAttendees");
    const kpiRevenue = document.getElementById("kpiRevenue");
    const kpiFillRate = document.getElementById("kpiFillRate");

    if (kpiEvents) kpiEvents.textContent = activeEventsCount;
    if (kpiAttendees) kpiAttendees.textContent = totalAttendees.toLocaleString();
    if (kpiRevenue) kpiRevenue.textContent = `$${grossRevenue.toLocaleString()}`;
    if (kpiFillRate) kpiFillRate.textContent = `${avgFillRate}%`;

    // Render Category Breakdown Bars
    const chartContainer = document.getElementById("categoryChartContainer");
    if (chartContainer) {
      const maxSales = Math.max(1, ...Object.values(categorySales));
      chartContainer.innerHTML = Object.entries(categorySales)
        .map(([category, count]) => {
          const percent = Math.round((count / maxSales) * 100);
          return `
            <div class="chart-bar-item">
              <div class="chart-bar-labels">
                <span>${category}</span>
                <span><strong>${count.toLocaleString()}</strong> tickets</span>
              </div>
              <div class="chart-bar-track">
                <div class="chart-bar-progress" style="width: ${percent}%;"></div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    // Render Inventory Table
    this.renderDashboardTable();
  }

  renderDashboardTable(filteredEvents = this.events) {
    const tbody = document.getElementById("dashboardEventsTableBody");
    if (!tbody) return;

    if (filteredEvents.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 2rem;">No matching events in inventory</td></tr>`;
      return;
    }

    tbody.innerHTML = filteredEvents
      .map((evt) => {
        const remaining = Math.max(0, evt.capacity - evt.ticketsSold);
        const isSoldOut = remaining === 0;
        const fillPercent = Math.round((evt.ticketsSold / evt.capacity) * 100);

        return `
          <tr>
            <td>
              <div class="table-event-title" title="${this.escapeHtml(evt.title)}">
                ${this.escapeHtml(evt.title)}
              </div>
            </td>
            <td><span class="badge-subtle">${evt.category}</span></td>
            <td>${evt.date} @ ${evt.time}</td>
            <td style="max-width: 180px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              ${this.escapeHtml(evt.location)}
            </td>
            <td><strong>${evt.basePrice === 0 ? "FREE" : `$${evt.basePrice}`}</strong></td>
            <td>
              <div style="font-size: 0.85rem; font-weight: 600;">${evt.ticketsSold} / ${evt.capacity} (${fillPercent}%)</div>
            </td>
            <td>
              <span class="table-badge ${isSoldOut ? "soldout" : "live"}">
                ${isSoldOut ? "Sold Out" : "Active"}
              </span>
            </td>
            <td>
              <div class="table-action-btns">
                <button class="btn btn-sm btn-outline" title="Edit Event" onclick="app.editEvent('${evt.id}')">
                  <i class="fa-solid fa-pen-to-square"></i>
                </button>
                <button class="btn btn-sm btn-outline text-danger" title="Delete Event" onclick="app.deleteEvent('${evt.id}')">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  filterDashboardTable() {
    const query = (document.getElementById("dashboardSearch")?.value || "").toLowerCase().trim();
    const filtered = this.events.filter(
      (e) =>
        e.title.toLowerCase().includes(query) ||
        e.category.toLowerCase().includes(query) ||
        e.location.toLowerCase().includes(query)
    );
    this.renderDashboardTable(filtered);
  }

  deleteEvent(eventId) {
    const evt = this.events.find((e) => e.id === eventId);
    if (!evt) return;

    if (!confirm(`Are you sure you want to permanently delete "${evt.title}"?`)) {
      return;
    }

    this.events = this.events.filter((e) => e.id !== eventId);
    this.saveEvents();
    this.showToast(`Deleted "${evt.title}"`, "info");
    this.renderDashboard();
    this.renderEvents();
  }

  // ==================== CREATE / EDIT EVENT ====================
  handleCreateEventSubmit(e) {
    e.preventDefault();

    const editId = document.getElementById("editEventId")?.value;
    const title = document.getElementById("eventFormTitle")?.value.trim();
    const category = document.getElementById("eventFormCategory")?.value;
    const date = document.getElementById("eventFormDate")?.value;
    const time = document.getElementById("eventFormTime")?.value;
    const duration = document.getElementById("eventFormDuration")?.value.trim() || "Standard";
    const location = document.getElementById("eventFormLocation")?.value.trim();
    const type = document.getElementById("eventFormType")?.value;
    const basePrice = parseFloat(document.getElementById("eventFormPrice")?.value) || 0;
    const vipPrice = parseFloat(document.getElementById("eventFormVipPrice")?.value) || Math.round(basePrice * 1.8 + 20);
    const capacity = parseInt(document.getElementById("eventFormCapacity")?.value) || 100;
    let image = document.getElementById("eventFormImage")?.value.trim();
    const description = document.getElementById("eventFormDescription")?.value.trim();
    const organizer = document.getElementById("eventFormOrganizer")?.value.trim() || "Community Host";
    const organizerEmail = document.getElementById("eventFormOrganizerContact")?.value.trim() || "events@eventhub.io";

    if (!title || !date || !time || !location || !description) {
      this.showToast("Please complete all required fields", "error");
      return;
    }

    // Default image fallback per category
    if (!image) {
      const categoryFallbacks = {
        Technology: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
        Music: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80",
        Business: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
        Design: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80",
        Sports: "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=1200&q=80",
        Workshop: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80"
      };
      image = categoryFallbacks[category] || categoryFallbacks["Technology"];
    }

    if (editId) {
      // Edit existing event
      const existing = this.events.find((e) => e.id === editId);
      if (existing) {
        Object.assign(existing, {
          title,
          category,
          date,
          time,
          duration,
          location,
          type,
          basePrice,
          vipPrice,
          capacity,
          image,
          description,
          organizer,
          organizerEmail
        });
        this.showToast("Event successfully updated!", "success");
      }
    } else {
      // Create new event
      const newEvent = {
        id: "evt-" + Date.now(),
        title,
        category,
        date,
        time,
        duration,
        location,
        type,
        basePrice,
        vipPrice,
        capacity,
        ticketsSold: 0,
        organizer,
        organizerEmail,
        image,
        description
      };
      this.events.unshift(newEvent);
      this.showToast("🚀 Event published successfully!", "success");
    }

    this.saveEvents();
    this.closeModal("createEventModal");
    document.getElementById("createEventForm").reset();
    document.getElementById("editEventId").value = "";

    if (this.currentView === "dashboard") {
      this.renderDashboard();
    } else {
      this.renderEvents();
    }
  }

  editEvent(eventId) {
    const evt = this.events.find((e) => e.id === eventId);
    if (!evt) return;

    document.getElementById("editEventId").value = evt.id;
    document.getElementById("createEventModalTitle").textContent = "Edit Event Details";
    document.getElementById("saveEventSubmitBtn").innerHTML = `<i class="fa-solid fa-check"></i> Save Changes`;

    document.getElementById("eventFormTitle").value = evt.title;
    document.getElementById("eventFormCategory").value = evt.category;
    document.getElementById("eventFormDate").value = evt.date;
    document.getElementById("eventFormTime").value = evt.time;
    document.getElementById("eventFormDuration").value = evt.duration || "";
    document.getElementById("eventFormLocation").value = evt.location;
    document.getElementById("eventFormType").value = evt.type || "In-Person";
    document.getElementById("eventFormPrice").value = evt.basePrice;
    document.getElementById("eventFormVipPrice").value = evt.vipPrice || "";
    document.getElementById("eventFormCapacity").value = evt.capacity;
    document.getElementById("eventFormImage").value = evt.image;
    document.getElementById("eventFormDescription").value = evt.description;
    document.getElementById("eventFormOrganizer").value = evt.organizer || "";
    document.getElementById("eventFormOrganizerContact").value = evt.organizerEmail || "";

    this.openModal("createEventModal");
  }

  setSampleImage() {
    const sampleImages = [
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80"
    ];
    const picked = sampleImages[Math.floor(Math.random() * sampleImages.length)];
    const imgInput = document.getElementById("eventFormImage");
    if (imgInput) {
      imgInput.value = picked;
      this.showToast("Preset image URL inserted", "info");
    }
  }

  // ==================== EXPORT & BACKUP ====================
  exportEventsJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.events, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `eventhub_export_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    this.showToast("Events inventory exported as JSON", "success");
  }

  resetToSampleData() {
    if (confirm("Reset all events and bookings to initial sample data?")) {
      this.events = [...INITIAL_EVENTS];
      this.bookings = [];
      this.bookmarks = new Set();
      this.saveEvents();
      this.saveBookings();
      this.saveBookmarks();
      this.showToast("Sample data restored!", "success");
      this.renderEvents();
      if (this.currentView === "dashboard") this.renderDashboard();
      if (this.currentView === "my-tickets") this.renderMyTickets();
    }
  }

  handleNewsletter(e) {
    e.preventDefault();
    this.showToast("Thank you for subscribing to EventHub updates!", "success");
    e.target.reset();
  }

  // ==================== MODAL HELPERS ====================
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      // If opening create modal directly, ensure reset
      if (modalId === "createEventModal" && !document.getElementById("editEventId").value) {
        document.getElementById("createEventModalTitle").textContent = "Host a New Event";
        document.getElementById("saveEventSubmitBtn").innerHTML = `<i class="fa-solid fa-cloud-arrow-up"></i> Publish Event`;
        document.getElementById("createEventForm").reset();
      }
      modal.classList.add("show");
    }
  }

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove("show");
      if (modalId === "createEventModal") {
        document.getElementById("editEventId").value = "";
      }
    }
  }

  // ==================== TOAST SYSTEM ====================
  showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;

    let iconClass = "fa-solid fa-circle-info";
    if (type === "success") iconClass = "fa-solid fa-circle-check";
    if (type === "error") iconClass = "fa-solid fa-triangle-exclamation";

    toast.innerHTML = `<i class="${iconClass}"></i><span>${this.escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = "slideToastOut 0.3s forwards";
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 3500);
  }

  escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}

// Instantiate global app instance
const app = new EventApp();
window.app = app;
