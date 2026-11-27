// main.js - har page par chalta hai: login check (route guard), sidebar, logout.
// Page ki body par data-role="donor" ya "admin" likha ho to sirf wahi role andar aa sakta hai.

(function () {
  var role = document.body.getAttribute('data-role');
  if (!role) return; // public page (landing, login, register)

  var user = PlateStore.getCurrentUser();
  if (!user || user.role !== role) {
    window.location.href = 'login.html'; // login nahi kiya ya galat role
    return;
  }

  var file = window.location.pathname.split('/').pop();
  // details/edit pages par sidebar ka relevant link active rakhne ke liye mapping
  var activeMap = { 'listing-details.html': 'my-listings.html', 'user-details.html': 'pending-requests.html' };
  PlateUI.renderSidebar(role, activeMap[file] || file);

  var logout = document.getElementById('logoutLink');
  if (logout) logout.addEventListener('click', function (e) {
    e.preventDefault();
    PlateStore.logout();
    window.location.href = 'login.html';
  });

  var nameEl = document.getElementById('userName');
  if (nameEl) nameEl.textContent = user.name;
})();
