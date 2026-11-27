// storage.js - saara data browser ke localStorage mein JSON ki shakal mein save hota hai.
// Backend nahi hai, is liye yehi "database" hai. Baqi sab files isi ke functions use karti hain.

var PlateStore = {
  KEYS: { users: 'ps_users', listings: 'ps_listings', current: 'ps_current_user' },

  // localStorage se JSON parh kar wapas deta hai; na mile to fallback
  read: function (key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  },
  write: function (key, value) { localStorage.setItem(key, JSON.stringify(value)); },

  // Pehli baar chalne par demo data banata hai (login test ke liye)
  init: function () {
    if (this.read(this.KEYS.users, null)) return;
    var now = new Date();
    var hours = function (h) { // abhi se h ghantay baad ka time, datetime-local format mein
      var d = new Date(now.getTime() + h * 3600000);
      d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
      return d.toISOString().slice(0, 16);
    };
    this.saveUsers([
      { id: 1, name: 'Admin', email: 'admin@plateshare.com', password: 'admin123', role: 'admin', status: 'approved', date: now.toISOString() },
      { id: 2, name: 'Demo Donor', email: 'donor@plateshare.com', password: 'donor123', role: 'donor', status: 'approved', date: now.toISOString() },
      { id: 3, name: 'Hope NGO', email: 'hope@mail.com', password: 'ngo12345', role: 'ngo', status: 'pending', date: now.toISOString() },
      { id: 4, name: 'Sara Ahmed', email: 'sara@mail.com', password: 'driver123', role: 'driver', status: 'pending', date: now.toISOString() }
    ]);
    this.saveListings([
      { id: 1, donorId: 2, name: 'Cooked Rice', category: 'Cooked Food', quantity: 10, unit: 'kg', prepTime: hours(-2), storage: 'Hot', expiryTime: hours(8), pickupTime: hours(5), location: 'Gulberg, Faisalabad', allergens: 'None', status: 'Active' },
      { id: 2, donorId: 2, name: 'Bread Loaves', category: 'Bakery', quantity: 25, unit: 'pieces', prepTime: hours(-5), storage: 'Normal', expiryTime: hours(30), pickupTime: hours(20), location: 'Satiana Road, Faisalabad', allergens: 'Gluten', status: 'Claimed' },
      { id: 3, donorId: 2, name: 'Vegetable Curry', category: 'Cooked Food', quantity: 8, unit: 'kg', prepTime: hours(-30), storage: 'Hot', expiryTime: hours(-6), pickupTime: hours(-8), location: 'D Ground, Faisalabad', allergens: 'None', status: 'Active' }
    ]);
  },

  // Check: browser pages ke beech localStorage chalne deta hai ya nahi (file:// par aksar masla hota hai)
  available: function () {
    try {
      localStorage.setItem('ps_test', '1');
      var ok = localStorage.getItem('ps_test') === '1';
      localStorage.removeItem('ps_test');
      // Firefox file:// par har page ka storage alag hota hai, login yaad nahi rehta
      var badFile = window.location.protocol === 'file:' && /firefox/i.test(navigator.userAgent);
      return ok && !badFile;
    } catch (e) { return false; }
  },

  getUsers: function () { return this.read(this.KEYS.users, []); },
  saveUsers: function (u) { this.write(this.KEYS.users, u); },
  getListings: function () { return this.read(this.KEYS.listings, []); },
  saveListings: function (l) { this.write(this.KEYS.listings, l); },

  // Naya id = sab se bara id + 1 (delete ke baad bhi duplicate id nahi banta)
  nextId: function (items) {
    return items.length ? Math.max.apply(null, items.map(function (i) { return i.id; })) + 1 : 1;
  },

  getCurrentUser: function () { return this.read(this.KEYS.current, null); },
  setCurrentUser: function (u) { this.write(this.KEYS.current, { id: u.id, name: u.name, role: u.role }); },
  logout: function () { localStorage.removeItem(this.KEYS.current); }
};

PlateStore.init();
