// ui.js - chhote helper functions jo har page use karta hai (alerts, badges, sidebar, dates).

var PlateUI = {
  // XSS se bachne ke liye user ka text HTML mein daalne se pehle escape karte hain
  esc: function (s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  },

  roleName: function (r) { return { donor: 'Donor', ngo: 'NGO', driver: 'Volunteer Driver', admin: 'Admin' }[r] || r; },

  formatDate: function (iso) {
    if (!iso) return '-';
    var d = new Date(iso);
    return isNaN(d) ? '-' : d.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  },

  // Listing active hai magar expiry guzar chuki ho to "Expired" dikhao
  effectiveStatus: function (l) {
    if (l.status === 'Active' && new Date(l.expiryTime) <= new Date()) return 'Expired';
    return l.status;
  },

  badge: function (status) {
    var cls = 'badge-' + String(status).toLowerCase().replace(/\s+/g, '-');
    return '<span class="badge ' + cls + '">' + this.esc(status.charAt(0).toUpperCase() + status.slice(1)) + '</span>';
  },

  getParam: function (name) { return new URLSearchParams(window.location.search).get(name); },

  showAlert: function (id, msg, type) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.className = 'alert show alert-' + type;
  },
  hideAlert: function (id) { var el = document.getElementById(id); if (el) el.className = 'alert'; },

  // errors object ko form ke fields ke neeche dikhata hai
  showErrors: function (errors, fields) {
    fields.forEach(function (f) {
      var input = document.getElementById(f), msg = document.getElementById('err-' + f);
      if (input) input.classList.toggle('invalid', !!errors[f]);
      if (msg) msg.textContent = errors[f] || '';
    });
  },

  // Role ke hisaab se sidebar banata hai
  renderSidebar: function (role, active) {
    var menus = {
      donor: [['Dashboard', 'donor-dashboard.html'], ['Add Listing', 'add-listing.html'], ['My Listings', 'my-listings.html']],
      admin: [['Dashboard', 'admin-dashboard.html'], ['Pending Requests', 'pending-requests.html'], ['Manage Users', 'manage-users.html']]
    };
    var html = '<a class="logo" href="../index.html">PlateShare</a>';
    (menus[role] || []).forEach(function (m) {
      html += '<a class="side-link' + (m[1] === active ? ' active' : '') + '" href="' + m[1] + '">' + m[0] + '</a>';
    });
    html += '<a class="side-link" href="#" id="logoutLink">Logout</a>';
    var el = document.getElementById('sidebar');
    if (el) el.innerHTML = html;
  }
};
