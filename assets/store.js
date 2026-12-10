/* =========================================================================
   SUTRA — SHARED CLIENT STATE STORE (localStorage-backed)
   Syncs Wedding Theme, Couple Profile, Vendors, Guest Pickups, RSVPs & Bookings
   ========================================================================= */

(function (global) {
  const STORAGE_KEY = 'sutra_wedding_space_v1';

  const DEFAULT_STATE = {
    theme: 'ivory',
    couple: {
      bride: 'Ananya',
      groom: 'Kabir',
      city: 'Udaipur',
      venue: 'Taj Lake Palace',
      date: '2026-12-14',
      budgetLakhs: 80,
      packageName: 'Gold Sovereign'
    },
    vendors: [
      { id: 'v1', name: 'Rajesh Floral Concepts', role: 'Mandap & Haldi Decor', phone: '+91 98290 11234', ceremony: 'Baraat & Pheras', amount: '₹2,40,000', status: 'confirmed', lastCheck: 'Confirmed 9:15 AM' },
      { id: 'v2', name: 'DJ Kabir Collective', role: 'Sangeet Sound & Lights', phone: '+91 98111 45092', ceremony: 'Sangeet Night', amount: '₹1,85,000', status: 'confirmed', lastCheck: 'Soundcheck locked 4 PM' },
      { id: 'v3', name: 'Chawla Royal Caterers', role: 'Feast & Live Counters', phone: '+91 99102 88321', ceremony: 'All Ceremonies', amount: '₹8,50,000', status: 'paid', lastCheck: 'Advance protected' },
      { id: 'v4', name: 'Riya Henna Studio', role: 'Bridal & Family Mehendi', phone: '+91 97994 22190', ceremony: 'Haldi & Mehendi', amount: '₹65,000', status: 'pending', lastCheck: 'Scheduled call at 6 PM' },
      { id: 'v5', name: 'Lumiere Wedding Films', role: 'Photo & Cinema Crew', phone: '+91 98201 77654', ceremony: 'All Ceremonies', amount: '₹3,20,000', status: 'confirmed', lastCheck: 'Flight tickets verified' }
    ],
    pickups: [
      { id: 'p1', guest: 'Chacha Ji & Family (4)', flight: 'UK-954 • 11:15 AM', car: 'Innova #RJ27-4410', picked: true },
      { id: 'p2', guest: 'Neha & London Cousins (6)', flight: 'AI-471 • 1:40 PM', car: '2x Crystas (Gate 2)', picked: false },
      { id: 'p3', guest: 'Nani & Mausi Ji (3)', flight: '6E-218 • 3:05 PM', car: 'Mercedes Sedan', picked: false }
    ],
    rsvps: [
      { id: 'r1', name: 'Aarav & Meera Sharma', guests: 3, ceremony: 'All Ceremonies', blessing: 'Cannot wait to dance at the Sangeet!' },
      { id: 'r2', name: 'Vikramaditya Singhania', guests: 2, ceremony: 'Baraat & Reception', blessing: 'Wishing Ananya & Kabir endless joy.' }
    ],
    bookings: []
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const parsed = JSON.parse(raw);
      return {
        theme: parsed.theme || DEFAULT_STATE.theme,
        couple: { ...DEFAULT_STATE.couple, ...(parsed.couple || {}) },
        vendors: Array.isArray(parsed.vendors) ? parsed.vendors : DEFAULT_STATE.vendors,
        pickups: Array.isArray(parsed.pickups) ? parsed.pickups : DEFAULT_STATE.pickups,
        rsvps: Array.isArray(parsed.rsvps) ? parsed.rsvps : DEFAULT_STATE.rsvps,
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : []
      };
    } catch (_) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota errors in private frames
    }
    return state;
  }

  function applyTheme(themeName) {
    const valid = ['ivory', 'marigold', 'mehendi', 'jaipur', 'velvet'];
    const chosen = valid.includes(themeName) ? themeName : 'ivory';
    valid.forEach(t => document.body.classList.remove(`palette-${t}`));
    document.body.classList.add(`palette-${chosen}`);

    valid.forEach(t => {
      const btn = document.getElementById(`theme-${t}`);
      if (btn) {
        btn.style.transform = t === chosen ? 'scale(1.18)' : 'scale(0.95)';
        btn.style.boxShadow = t === chosen ? '0 0 0 2px var(--accent-zari)' : 'none';
      }
    });

    const s = loadState();
    s.theme = chosen;
    saveState(s);
    return chosen;
  }

  function resetAll() {
    const fresh = JSON.parse(JSON.stringify(DEFAULT_STATE));
    saveState(fresh);
    applyTheme(fresh.theme);
    return fresh;
  }

  global.SutraStore = {
    loadState,
    saveState,
    applyTheme,
    resetAll,
    DEFAULT_STATE
  };
})(window);
