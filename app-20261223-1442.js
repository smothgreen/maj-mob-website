/**
 * Maj Mob - Client Interactivity Script
 * Handlers for Navigation, Dynamic Schedule Filtering, Scroll Reveal, and Form Feedback
 */

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; document.addEventListener('DOMContentLoaded', () => { if (!window.location.hash) window.scrollTo(0, 0);
  
  // ==========================================================================
  // Header Scroll Effect
  // ==========================================================================
  const header = document.getElementById('header');
  const handleScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Run once in case user loads page scrolled down

  // ==========================================================================
  // Mobile Hamburger Navigation Menu
  // ==========================================================================
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link, .nav-menu .btn');

  const toggleMenu = () => {
    const isExpanded = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', !isExpanded);
    hamburger.classList.toggle('open');
    navMenu.classList.toggle('open');
    
    // Prevent background scrolling when menu is open on mobile
    if (!isExpanded) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  };

  const closeMenu = () => {
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.classList.remove('open');
    navMenu.classList.remove('open');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', toggleMenu);

  // Close menu when links are clicked
  navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close menu if user clicks outside of nav area
  document.addEventListener('click', (e) => {
    if (!header.contains(e.target) && navMenu.classList.contains('open')) {
      closeMenu();
    }
  });

  // ==========================================================================
  // Dynamic Events Schedule & Automatic Past Date Filter
  // ==========================================================================
  const filterButtons = document.querySelectorAll('.filter-btn');
  const eventCards = document.querySelectorAll('.event-card');
  const noEventsMsg = document.getElementById('no-events-msg');

  // Helper to parse ISO date string (YYYY-MM-DD) into local end-of-day Date object
  const parseDate = (dateStr) => {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return null;
    return new Date(parts[0], parts[1] - 1, parts[2], 23, 59, 59);
  };

  const now = new Date(); // Current local time

  // 1. Hide individual past class rows and past registration buttons
  document.querySelectorAll('[data-date]').forEach(el => {
    const classDate = parseDate(el.getAttribute('data-date'));
    if (classDate && classDate < now) {
      el.style.display = 'none';
      el.classList.add('is-past-item');
    }
  });

  // 2. Hide entire event cards if all their classes have passed or end date is past
  const updateScheduleDisplay = (filterValue = 'all') => {
    let visibleCount = 0;

    // Control Martinis & Mahjong featured event panel visibility
    const martinisPanel = document.getElementById('martinis-and-mahjong');
    if (martinisPanel) {
      if (filterValue === 'all' || filterValue === 'open-play' || filterValue === 'private-club' || filterValue === 'stpaul') {
        martinisPanel.style.display = 'block';
      } else {
        martinisPanel.style.display = 'none';
      }
    }

    eventCards.forEach(card => {
      const cardText = card.textContent.toLowerCase();
      const endDate = parseDate(card.getAttribute('data-end-date'));
      const cardLocation = card.getAttribute('data-location');
      
      // Check if all class rows in this card are past
      const dateRows = card.querySelectorAll('.event-row[data-date]');
      const allRowsPast = dateRows.length > 0 && Array.from(dateRows).every(row => {
        const d = parseDate(row.getAttribute('data-date'));
        return d && d < now;
      });

      // Force active status for upcoming featured events (Chips & Pool/Yacht)
      const isSpecialEventCard = cardText.includes('pickleball') || cardText.includes('pool and yacht');
      const isPast = !isSpecialEventCard && ((endDate && endDate < now) || allRowsPast);

      // Check if card contains Open Play, Pickleball, or Special Events
      const hasOpenPlayOrEvent = cardText.includes('open play') || cardText.includes('martinis') || cardText.includes('pickleball') || cardText.includes('combo') || cardText.includes('special event');

      card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';

      const matchesLocation = cardLocation && cardLocation.split(' ').includes(filterValue);

      if (isPast) {
        card.style.display = 'none';
        card.classList.add('is-past-card');
      } else if (filterValue === 'all' || matchesLocation || (filterValue === 'open-play' && hasOpenPlayOrEvent)) {
        visibleCount++;
        card.style.display = 'flex';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0) scale(1)';
      } else {
        card.style.display = 'none';
        card.style.opacity = '0';
        card.style.transform = 'translateY(10px) scale(0.98)';
      }
    });

    // Ensure column wrappers hide if all inner cards are hidden and center grid when filtered
    document.querySelectorAll('.schedule-col').forEach(col => {
      const hasVisibleChild = Array.from(col.children).some(child => child.style.display !== 'none');
      col.style.display = hasVisibleChild ? 'flex' : 'none';
    });

    const scheduleGrid = document.getElementById('schedule-grid');
    if (scheduleGrid) {
      if (filterValue === 'open-play') {
        scheduleGrid.style.display = 'flex';
        scheduleGrid.style.justifyContent = 'center';
        scheduleGrid.style.flexWrap = 'wrap';
        scheduleGrid.style.gap = '1.5rem';
        document.querySelectorAll('.schedule-col').forEach(col => {
          if (col.style.display !== 'none') {
            col.style.width = '100%';
            col.style.maxWidth = '360px';
          }
        });
      } else {
        scheduleGrid.style.display = 'grid';
        scheduleGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(310px, 1fr))';
        scheduleGrid.style.justifyContent = 'start';
        scheduleGrid.style.gap = '1.25rem';
        document.querySelectorAll('.schedule-col').forEach(col => {
          col.style.width = '';
          col.style.maxWidth = '';
        });
      }
    }

    // Toggle "No upcoming events" fallback message
    if (noEventsMsg) {
      noEventsMsg.style.display = visibleCount === 0 ? 'block' : 'none';
    }
  };

  // Initial calculation on page load
  updateScheduleDisplay('all');

  // Handle location filter button clicks
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filterValue = btn.getAttribute('data-filter');
      updateScheduleDisplay(filterValue);
    });
  });

  // ==========================================================================
  // Scroll Reveal Animation (Intersection Observer)
  // ==========================================================================
  const revealElements = document.querySelectorAll('.reveal, .reveal-scale');
  
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target); // Reveal only once
        }
      });
    }, {
      root: null,
      threshold: 0.12, // Trigger when 12% of element is in viewport
      rootMargin: '0px 0px -40px 0px' // Slightly offset bottom for a nicer trigger feel
    });

    revealElements.forEach(el => {
      revealObserver.observe(el);
      // Immediately activate elements if already in initial viewport bounds
      if (el.getBoundingClientRect().top < window.innerHeight + 500) {
        el.classList.add('active');
      }
    });
  } else {
    // Fallback if IntersectionObserver is not supported
    revealElements.forEach(el => el.classList.add('active'));
  }

  // ==========================================================================
  // Smooth Scrolling for Anchors
  // ==========================================================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        
        // Add slightly larger offset to accommodate header spacing
        const offset = 90;
        const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
        const offsetPosition = elementPosition - offset;

        // Use a short delay to let mobile menu close transitions & overflow reset complete
        setTimeout(() => {
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }, 50);
      }
    });
  });

  // ==========================================================================
  // Handle hash scrolling on page load (e.g. when coming from another page)
  // ==========================================================================
  if (window.location.hash) {
    const targetElement = document.querySelector(window.location.hash);
    if (targetElement) {
      // Wait for page resources to fully load so scroll height is accurate
      window.addEventListener('load', () => {
        setTimeout(() => {
          const offset = 90;
          const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
          const offsetPosition = elementPosition - offset;
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }, 200);
      });
    }
  }

  // ==========================================================================
  // Interactive Contact Form Feedback
  // ==========================================================================
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Select submit button
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      
      // Update loading status
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending Message...';
      formStatus.className = 'form-feedback';
      formStatus.style.display = 'none';

      // Mock API call delay
      setTimeout(() => {
        // Reset submit button state
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        
        // Clear inputs
        contactForm.reset();
        
        // Show success status
        formStatus.textContent = 'Thank you! Your message has been sent successfully. I will get back to you shortly.';
        formStatus.classList.add('success');
        formStatus.style.display = 'block';
        
        // Auto hide message after 8 seconds
        setTimeout(() => {
          formStatus.style.opacity = '0';
          setTimeout(() => {
            formStatus.style.display = 'none';
            formStatus.style.opacity = '1';
          }, 400);
        }, 8000);
        
      }, 1000);
    });
  }

  // ==========================================================================
  // Free Taste of Mini Mahj Registration Form
  // ==========================================================================
  const freeTasteForm = document.getElementById('free-taste-form');
  const freeTasteStatus = document.getElementById('free-taste-status');

  if (freeTasteForm) {
    freeTasteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const submitBtn = freeTasteForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      
      submitBtn.disabled = true;
      submitBtn.textContent = 'Reserving Spot...';
      freeTasteStatus.className = 'form-feedback';
      freeTasteStatus.style.display = 'none';

      // Mock API call delay
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        
        // Clear inputs
        freeTasteForm.reset();
        
        // Show success status
        freeTasteStatus.textContent = 'Success! Your free spot is reserved for Wednesday, July 15 at 1:00 PM at Kiddywampus West End. I will email you confirmation details shortly!';
        freeTasteStatus.classList.add('success');
        freeTasteStatus.style.display = 'block';
        freeTasteStatus.style.backgroundColor = 'rgba(12, 69, 36, 0.08)';
        freeTasteStatus.style.border = '1px solid rgba(12, 69, 36, 0.2)';
        freeTasteStatus.style.color = '#0c4524';
        
        // Auto hide message after 10 seconds
        setTimeout(() => {
          freeTasteStatus.style.opacity = '0';
          setTimeout(() => {
            freeTasteStatus.style.display = 'none';
            freeTasteStatus.style.opacity = '1';
          }, 400);
        }, 10000);
        
      }, 1000);
    });
  }

  // ==========================================================================
  // Schedule View Mode Switcher (Venue Cards vs Monthly Calendar)
  // ==========================================================================
  const tabCardsBtn = document.getElementById('view-tab-cards');
  const tabCalendarBtn = document.getElementById('view-tab-calendar');
  const scheduleFilterControls = document.querySelector('.schedule-controls');
  const scheduleGrid = document.getElementById('schedule-grid');
  const calendarViewContainer = document.getElementById('calendar-view-container');

  if (tabCardsBtn && tabCalendarBtn) {
    tabCardsBtn.addEventListener('click', () => {
      tabCardsBtn.classList.add('active');
      tabCalendarBtn.classList.remove('active');
      tabCardsBtn.style.backgroundColor = 'var(--primary)';
      tabCardsBtn.style.color = '#fff';
      tabCalendarBtn.style.backgroundColor = 'transparent';
      tabCalendarBtn.style.color = 'var(--text-dark)';
      
      if (scheduleFilterControls) scheduleFilterControls.style.display = 'flex';
      if (scheduleGrid) scheduleGrid.style.display = 'grid';
      if (calendarViewContainer) calendarViewContainer.style.display = 'none';
    });

    tabCalendarBtn.addEventListener('click', () => {
      tabCalendarBtn.classList.add('active');
      tabCardsBtn.classList.remove('active');
      tabCalendarBtn.style.backgroundColor = 'var(--primary)';
      tabCalendarBtn.style.color = '#fff';
      tabCardsBtn.style.backgroundColor = 'transparent';
      tabCardsBtn.style.color = 'var(--text-dark)';
      
      if (scheduleFilterControls) scheduleFilterControls.style.display = 'none';
      if (scheduleGrid) scheduleGrid.style.display = 'none';
      if (calendarViewContainer) { calendarViewContainer.style.display = 'block'; (document.querySelector('.schedule-toolbar') || calendarViewContainer).scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      renderCalendar();
    });
  }

  // ==========================================================================
  // Calendar Engine & Dynamic Event Extractor
  // ==========================================================================
  const todayForCalendar = new Date(); const currentMonthStart = new Date(todayForCalendar.getFullYear(), todayForCalendar.getMonth(), 1); let currentCalDate = new Date(currentMonthStart);

  const extractAllEvents = () => {
    const events = [];
    const cards = document.querySelectorAll('.event-card');

    cards.forEach(card => {
      const venueName = card.querySelector('.event-venue')?.textContent.trim() || 'Class Venue';
      const rawLocationType = card.getAttribute('data-location');
      const locationType = rawLocationType === 'private-club' ? 'private-club' : 'public';
      
      const dateRows = card.querySelectorAll('[data-date]');
      dateRows.forEach(row => {
        const dateStr = row.getAttribute('data-date');
        const todayStr = todayForCalendar.getFullYear() + '-' + String(todayForCalendar.getMonth() + 1).padStart(2, '0') + '-' + String(todayForCalendar.getDate()).padStart(2, '0'); if (!dateStr || dateStr < todayStr || row.classList.contains('btn')) return;

        const titleEl = row.querySelector('.event-name');
        const timeEl = row.querySelector('.event-time');

        const title = titleEl ? titleEl.textContent.trim() : 'Mahjong Class';
        const time = timeEl ? timeEl.textContent.trim() : '';

        events.push({
          date: dateStr,
          venue: venueName,
          title: title,
          time: time,
          type: locationType
        });
      });
    });

    return events;
  };

  const renderCalendar = () => {
    const gridMount = document.getElementById('calendar-grid-mount');
    const calHeading = document.getElementById('cal-title-heading');
    if (!gridMount || !calHeading) return;

    const year = currentCalDate.getFullYear();
    const month = currentCalDate.getMonth();

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    calHeading.textContent = `${monthNames[month]} ${year}`;

    const allEvents = extractAllEvents();
    
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let gridHTML = `
      <div class="cal-grid-header">
        <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
      </div>
      <div class="cal-grid-days">
    `;

    for (let i = 0; i < firstDayIndex; i++) {
      gridHTML += `<div class="cal-day-cell other-month"></div>`;
    }

    const agendaEvents = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const formattedMonth = String(month + 1).padStart(2, '0');
      const formattedDay = String(day).padStart(2, '0');
      const dateStr = `${year}-${formattedMonth}-${formattedDay}`;

      const dayEvents = allEvents.filter(e => e.date === dateStr);
      const hasEvents = dayEvents.length > 0;

      gridHTML += `<div class="cal-day-cell ${hasEvents ? 'has-events' : ''}">`;
      gridHTML += `<div class="cal-day-number">${day}</div>`;
      gridHTML += `<div class="cal-events-list">`;

      dayEvents.forEach(evt => {
        agendaEvents.push({ ...evt, dayDisplay: day });
        const typeClass = evt.type === 'private-club' ? 'private-club' : 'public';
        const typeBadge = evt.type === 'private-club' ? '🔒 ' : '';
        gridHTML += `
          <a href="#schedule-grid" onclick="document.getElementById('view-tab-cards').click();" class="cal-event-pill ${typeClass}" title="${evt.venue}: ${evt.title} (${evt.time})">
            ${typeBadge}<strong>${evt.venue}</strong>: ${evt.title}
          </a>
        `;
      });

      gridHTML += `</div></div>`;
    }

    gridHTML += `</div>`; // end cal-grid-days

    // Agenda view for mobile
    gridHTML += `<div class="cal-agenda-view" style="margin-top: 1rem;">`;
    if (agendaEvents.length === 0) {
      gridHTML += `<p style="text-align:center; color:var(--text-muted); padding:1.5rem;">No classes scheduled for this month.</p>`;
    } else {
      agendaEvents.forEach(evt => {
        const typeClass = evt.type === 'private-club' ? 'private-club' : 'public';
        const typeLabel = evt.type === 'private-club' ? 'Private Club 🔒' : 'Open to Public';
        gridHTML += `
          <div class="cal-agenda-item ${typeClass}">
            <div>
              <strong style="color:var(--primary); display:block; font-size:0.95rem;">${monthNames[month]} ${evt.dayDisplay}, ${year} &bull; ${evt.venue}</strong>
              <span style="font-size:0.88rem; color:#475569;">${evt.title} (${evt.time})</span>
            </div>
            <span class="legend-badge ${typeClass}" style="font-size:0.75rem; font-weight:700; padding:0.2rem 0.6rem; border-radius:12px; background:${evt.type==='private-club'?'#eff6ff':'#e6f4f1'}; color:${evt.type==='private-club'?'#1e3a8a':'#0f766e'};">${typeLabel}</span>
          </div>
        `;
      });
    }
    gridHTML += `</div>`; // end cal-agenda-view

    gridMount.innerHTML = gridHTML;
  };

  const calPrevBtn = document.getElementById('cal-prev-btn');
  const calNextBtn = document.getElementById('cal-next-btn');

  if (calPrevBtn && calNextBtn) {
    calPrevBtn.addEventListener('click', () => {
      if (currentCalDate > currentMonthStart) currentCalDate.setMonth(currentCalDate.getMonth() - 1);
      renderCalendar();
    });

    calNextBtn.addEventListener('click', () => {
      currentCalDate.setMonth(currentCalDate.getMonth() + 1);
      renderCalendar();
    });
  }

});


