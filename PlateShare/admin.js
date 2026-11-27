// admin.js - Admin ke pages: dashboard, pending requests, user details (approve/reject), manage users.

(function () {
  var page = document.body.getAttribute('data-page');
  // Admin account khud list mein nahi dikhana
  function users() { return PlateStore.getUsers().filter(function (u) { return u.role !== 'admin'; }); }
  function byStatus(s) { return users().filter(function (u) { return u.status === s; }); }

  function row(u, actionText, withStatus) {
    return '<tr><td>' + PlateUI.esc(u.name) + '</td><td>' + PlateUI.esc(u.email) + '</td><td>' + PlateUI.roleName(u.role) +
      '</td><td>' + (withStatus ? PlateUI.badge(u.status) : PlateUI.formatDate(u.date)) +
      '</td><td><a href="user-details.html?id=' + u.id + '">' + actionText + '</a></td></tr>';
  }

  // ---------------- DASHBOARD ----------------
  if (page === 'admin-dashboard') {
    document.getElementById('statTotal').textContent = users().length;
    document.getElementById('statPending').textContent = byStatus('pending').length;
    document.getElementById('statApproved').textContent = byStatus('approved').length;
    document.getElementById('statRejected').textContent = byStatus('rejected').length;
    var recent = byStatus('pending').slice(-5).reverse();
    document.getElementById('recentBody').innerHTML = recent.length
      ? recent.map(function (u) { return row(u, 'Review', false); }).join('')
      : '<tr><td colspan="5" class="empty">No pending requests</td></tr>';
  }

  // ---------------- PENDING REQUESTS ----------------
  if (page === 'pending-requests') {
    var p = byStatus('pending');
    document.getElementById('pendingBody').innerHTML = p.length
      ? p.map(function (u) { return row(u, 'View Details', false); }).join('')
      : '<tr><td colspan="5" class="empty">No pending requests</td></tr>';
  }

  // ---------------- USER DETAILS ----------------
  if (page === 'user-details') {
    var id = Number(PlateUI.getParam('id'));
    var box = document.getElementById('userBox');

    function draw() {
      var u = PlateStore.getUsers().filter(function (x) { return x.id === id && x.role !== 'admin'; })[0];
      if (!u) { box.innerHTML = '<p class="empty">User not found.</p>'; return; }
      var pending = u.status === 'pending';
      box.innerHTML = '<dl class="detail-grid"><dt>Full name</dt><dd>' + PlateUI.esc(u.name) + '</dd><dt>Email</dt><dd>' +
        PlateUI.esc(u.email) + '</dd><dt>Role</dt><dd>' + PlateUI.roleName(u.role) + '</dd><dt>Registered</dt><dd>' +
        PlateUI.formatDate(u.date) + '</dd><dt>Status</dt><dd>' + PlateUI.badge(u.status) + '</dd></dl><div class="btn-row">' +
        (pending ? '<button class="btn btn-success" id="approveBtn" type="button">Approve</button><button class="btn btn-danger" id="rejectBtn" type="button">Reject</button>' : '') +
        '<a class="btn btn-secondary" href="pending-requests.html">Back</a></div>';
      if (pending) {
        document.getElementById('approveBtn').addEventListener('click', function () { setStatus(u.id, 'approved'); });
        document.getElementById('rejectBtn').addEventListener('click', function () { setStatus(u.id, 'rejected'); });
      }
    }
    // Status badal kar save karo aur page dobara draw karo
    function setStatus(uid, status) {
      var all = PlateStore.getUsers().map(function (x) { if (x.id === uid) x.status = status; return x; });
      PlateStore.saveUsers(all);
      PlateUI.showAlert('userAlert', 'User ' + status + ' successfully', 'success');
      draw();
    }
    draw();
  }

  // ---------------- MANAGE USERS ----------------
  if (page === 'manage-users') {
    var search = document.getElementById('search'), roleF = document.getElementById('roleFilter'), statF = document.getElementById('statusFilter');
    function render() {
      var q = search.value.trim().toLowerCase();
      var items = users().filter(function (u) {
        return (roleF.value === 'all' || u.role === roleF.value) && (statF.value === 'all' || u.status === statF.value) &&
          (!q || u.name.toLowerCase().indexOf(q) > -1 || u.email.toLowerCase().indexOf(q) > -1);
      });
      document.getElementById('usersBody').innerHTML = items.length
        ? items.map(function (u) { return row(u, 'View', true); }).join('')
        : '<tr><td colspan="5" class="empty">No users found</td></tr>';
    }
    [search, roleF, statF].forEach(function (el) { el.addEventListener('input', render); });
    render();
  }
})();
