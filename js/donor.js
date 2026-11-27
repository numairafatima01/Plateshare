// donor.js - Donor ke pages: dashboard, add/edit listing, my listings, listing details.
// Page ki pehchan body ke data-page attribute se hoti hai.

(function () {
  var user = PlateStore.getCurrentUser();
  if (!user) return; // main.js pehle hi login page par bhej chuka hota hai
  var page = document.body.getAttribute('data-page');

  // Sirf is donor ki apni listings
  function myListings() {
    return PlateStore.getListings().filter(function (l) { return l.donorId === user.id; });
  }

  // Delete modal: confirm hone par callback chalata hai
  function askDelete(id, after) {
    var modal = document.getElementById('deleteModal');
    modal.classList.add('show');
    document.getElementById('confirmDelete').onclick = function () {
      var all = PlateStore.getListings().filter(function (l) { return l.id !== id; });
      PlateStore.saveListings(all);
      modal.classList.remove('show');
      after();
    };
    document.getElementById('cancelDelete').onclick = function () { modal.classList.remove('show'); };
  }

  // ---------------- DASHBOARD ----------------
  if (page === 'donor-dashboard') {
    var list = myListings();
    var count = function (s) { return list.filter(function (l) { return PlateUI.effectiveStatus(l) === s; }).length; };
    document.getElementById('statTotal').textContent = list.length;
    document.getElementById('statActive').textContent = count('Active');
    document.getElementById('statClaimed').textContent = count('Claimed');
    document.getElementById('statExpired').textContent = count('Expired');

    var recent = list.slice().reverse().slice(0, 5); // naye 5 listings
    var body = document.getElementById('recentBody');
    body.innerHTML = recent.length ? recent.map(function (l) {
      return '<tr><td>' + PlateUI.esc(l.name) + '</td><td>' + l.quantity + ' ' + PlateUI.esc(l.unit) + '</td><td>' +
        PlateUI.formatDate(l.expiryTime) + '</td><td>' + PlateUI.badge(PlateUI.effectiveStatus(l)) +
        '</td><td><a href="listing-details.html?id=' + l.id + '">View</a></td></tr>';
    }).join('') : '<tr><td colspan="5" class="empty">No listings yet. Add your first one!</td></tr>';
  }

  // ---------------- ADD / EDIT LISTING ----------------
  if (page === 'add-listing') {
    var fields = ['name', 'category', 'quantity', 'unit', 'prepTime', 'storage', 'expiryTime', 'pickupTime', 'location', 'confirm'];
    var form = document.getElementById('listingForm');
    var editId = Number(PlateUI.getParam('id')) || null;
    var editing = null;

    // Edit mode: ?id=5 ho to purana data form mein bhar do
    if (editId) {
      editing = myListings().filter(function (l) { return l.id === editId; })[0];
      if (!editing || PlateUI.effectiveStatus(editing) !== 'Active') {
        window.location.href = 'my-listings.html'; // sirf Active listing edit ho sakti hai
      } else {
        document.getElementById('formTitle').textContent = 'Edit Food Listing';
        document.getElementById('submitBtn').textContent = 'Save Changes';
        fields.forEach(function (f) { if (f !== 'confirm') document.getElementById(f).value = editing[f]; });
        document.getElementById('allergens').value = editing.allergens || '';
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      PlateUI.hideAlert('formAlert');
      var data = {};
      fields.forEach(function (f) { data[f] = f === 'confirm' ? document.getElementById(f).checked : document.getElementById(f).value; });
      data.allergens = document.getElementById('allergens').value.trim();

      var errors = Validate.listing(data);
      PlateUI.showErrors(errors, fields);
      if (Object.keys(errors).length) {
        PlateUI.showAlert('formAlert', 'Please fix the highlighted fields', 'error');
        return;
      }
      var all = PlateStore.getListings();
      if (editing) {
        all = all.map(function (l) {
          if (l.id !== editing.id) return l;
          return Object.assign({}, l, { name: data.name.trim(), category: data.category, quantity: Number(data.quantity),
            unit: data.unit, prepTime: data.prepTime, storage: data.storage, expiryTime: data.expiryTime,
            pickupTime: data.pickupTime, location: data.location.trim(), allergens: data.allergens });
        });
      } else {
        all.push({ id: PlateStore.nextId(all), donorId: user.id, name: data.name.trim(), category: data.category,
          quantity: Number(data.quantity), unit: data.unit, prepTime: data.prepTime, storage: data.storage,
          expiryTime: data.expiryTime, pickupTime: data.pickupTime, location: data.location.trim(),
          allergens: data.allergens, status: 'Active' });
      }
      PlateStore.saveListings(all);
      PlateUI.showAlert('formAlert', editing ? 'Listing updated successfully' : 'Listing posted successfully', 'success');
      setTimeout(function () { window.location.href = 'my-listings.html'; }, 1200);
    });
  }

  // ---------------- MY LISTINGS ----------------
  if (page === 'my-listings') {
    var tbody = document.getElementById('listingBody');
    var filter = document.getElementById('statusFilter');

    function render() {
      var items = myListings().reverse().filter(function (l) {
        return filter.value === 'All' || PlateUI.effectiveStatus(l) === filter.value;
      });
      tbody.innerHTML = items.length ? items.map(function (l) {
        var st = PlateUI.effectiveStatus(l);
        var canChange = st === 'Active'; // claim hone ke baad edit/delete band
        return '<tr><td>' + PlateUI.esc(l.name) + '</td><td>' + l.quantity + ' ' + PlateUI.esc(l.unit) + '</td><td>' +
          PlateUI.formatDate(l.expiryTime) + '</td><td>' + PlateUI.badge(st) + '</td><td>' +
          '<a href="listing-details.html?id=' + l.id + '">View</a> &nbsp; ' +
          (canChange ? '<a href="add-listing.html?id=' + l.id + '">Edit</a> &nbsp; <a href="#" class="del" data-id="' + l.id + '">Delete</a>' : '') +
          '</td></tr>';
      }).join('') : '<tr><td colspan="5" class="empty">No listings found</td></tr>';
    }
    filter.addEventListener('change', render);
    // Event delegation: delete links dynamically bante hain, is liye table par listener
    tbody.addEventListener('click', function (e) {
      if (e.target.classList.contains('del')) {
        e.preventDefault();
        askDelete(Number(e.target.getAttribute('data-id')), render);
      }
    });
    render();
  }

  // ---------------- LISTING DETAILS ----------------
  if (page === 'listing-details') {
    var id = Number(PlateUI.getParam('id'));
    var l = myListings().filter(function (x) { return x.id === id; })[0];
    var box = document.getElementById('detailBox');
    if (!l) { box.innerHTML = '<p class="empty">Listing not found.</p>'; }
    else {
      var status = PlateUI.effectiveStatus(l);
      var steps = ['Active', 'Claimed', 'Driver Assigned', 'In Transit', 'Delivered'];
      var reached = steps.indexOf(status);
      var rows = [['Category', l.category], ['Quantity', l.quantity + ' ' + l.unit], ['Storage', l.storage],
        ['Prepared', PlateUI.formatDate(l.prepTime)], ['Expiry', PlateUI.formatDate(l.expiryTime)],
        ['Last pickup', PlateUI.formatDate(l.pickupTime)], ['Location', l.location], ['Allergens', l.allergens || 'None']];
      var canChange = status === 'Active';
      box.innerHTML = '<h2>' + PlateUI.esc(l.name) + ' ' + PlateUI.badge(status) + '</h2><dl class="detail-grid">' +
        rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + PlateUI.esc(r[1]) + '</dd>'; }).join('') + '</dl>' +
        '<h3>Status</h3><div class="timeline">' + steps.map(function (s, i) {
          return '<div class="step' + (i <= reached ? ' done' : '') + '"><div class="dot"></div>' + s + '</div>';
        }).join('') + '</div><div class="btn-row">' +
        (canChange ? '<a class="btn" href="add-listing.html?id=' + l.id + '">Edit</a><button class="btn btn-danger" id="delBtn" type="button">Delete</button>'
                   : '<span class="btn disabled">Edit</span><span class="btn disabled">Delete</span>') + '</div>';
      var del = document.getElementById('delBtn');
      if (del) del.addEventListener('click', function () {
        askDelete(l.id, function () { window.location.href = 'my-listings.html'; });
      });
    }
  }
})();
