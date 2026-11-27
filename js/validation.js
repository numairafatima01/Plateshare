// validation.js - saari form validation yahan hai. Har function errors ka object deta hai:
// { fieldId: 'message' }. Khali object ka matlab data theek hai.

var Validate = {
  isEmpty: function (v) { return v === undefined || v === null || String(v).trim() === ''; },
  isEmail: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); },

  register: function (d) {
    var e = {};
    if (this.isEmpty(d.name)) e.name = 'Full name is required';
    else if (d.name.trim().length < 3) e.name = 'Name must be at least 3 characters';
    if (this.isEmpty(d.email)) e.email = 'Email is required';
    else if (!this.isEmail(d.email)) e.email = 'Enter a valid email address';
    if (this.isEmpty(d.password)) e.password = 'Password is required';
    else if (d.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (!d.role) e.role = 'Please select a role';
    return e;
  },

  login: function (d) {
    var e = {};
    if (this.isEmpty(d.email)) e.email = 'Email is required';
    else if (!this.isEmail(d.email)) e.email = 'Enter a valid email address';
    if (this.isEmpty(d.password)) e.password = 'Password is required';
    return e;
  },

  // Food listing: quantity > 0, expiry bilkul abhi ya guzra hua nahi ho sakta (boundary case),
  // pickup time expiry se pehle hona chahiye.
  listing: function (d) {
    var e = {};
    var now = new Date();
    if (this.isEmpty(d.name)) e.name = 'Food name is required';
    else if (d.name.trim().length < 3 || d.name.trim().length > 50) e.name = 'Name must be 3 to 50 characters';
    if (this.isEmpty(d.category)) e.category = 'Select a category';
    var q = Number(d.quantity);
    if (this.isEmpty(d.quantity) || isNaN(q)) e.quantity = 'Quantity is required';
    else if (q <= 0) e.quantity = 'Quantity must be greater than 0';
    else if (q > 10000) e.quantity = 'Quantity cannot exceed 10000';
    if (this.isEmpty(d.unit)) e.unit = 'Select a unit';
    if (this.isEmpty(d.storage)) e.storage = 'Select storage type';
    if (this.isEmpty(d.prepTime)) e.prepTime = 'Preparation time is required';
    if (this.isEmpty(d.expiryTime)) e.expiryTime = 'Expiry time is required';
    else if (new Date(d.expiryTime) <= now) e.expiryTime = 'Expiry must be in the future';
    else if (!e.prepTime && new Date(d.expiryTime) <= new Date(d.prepTime)) e.expiryTime = 'Expiry must be after preparation time';
    if (this.isEmpty(d.pickupTime)) e.pickupTime = 'Last pickup time is required';
    else if (new Date(d.pickupTime) <= now) e.pickupTime = 'Pickup time must be in the future';
    else if (!e.expiryTime && !this.isEmpty(d.expiryTime) && new Date(d.pickupTime) > new Date(d.expiryTime)) e.pickupTime = 'Pickup must be before expiry';
    if (this.isEmpty(d.location)) e.location = 'Pickup location is required';
    if (!d.confirm) e.confirm = 'You must confirm the food is safe';
    return e;
  }
};
