// auth.js - Register aur Login ka logic.

(function () {
  var STORAGE_MSG = 'Your browser is blocking saved data between pages. Open the site with VS Code Live Server (http://127.0.0.1:5500) or use Chrome/Edge.';
  var registerForm = document.getElementById('registerForm');
  var loginForm = document.getElementById('loginForm');

  // ---------- REGISTER ----------
  if (registerForm) {
    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!PlateStore.available()) { alert(STORAGE_MSG); return; }
      var roleInput = registerForm.querySelector('input[name="role"]:checked');
      var data = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value.trim().toLowerCase(),
        password: document.getElementById('password').value,
        role: roleInput ? roleInput.value : ''
      };
      var errors = Validate.register(data);
      PlateUI.showErrors(errors, ['name', 'email', 'password']);
      document.getElementById('err-role').textContent = errors.role || '';
      if (Object.keys(errors).length) return;

      var users = PlateStore.getUsers();
      var exists = users.some(function (u) { return u.email === data.email; });
      if (exists) { // same email dobara register nahi ho sakti
        PlateUI.showErrors({ email: 'This email is already registered' }, ['name', 'email', 'password']);
        return;
      }
      // Donor foran approve ho jata hai aur seedha dashboard par jata hai.
      // NGO aur Driver ko admin verify karta hai (is liye 'pending'). Sab ko auto-approve karna ho to
      // neeche AUTO_APPROVE_ROLES mein 'ngo' aur 'driver' bhi likh do.
      var AUTO_APPROVE_ROLES = ['donor'];
      var status = AUTO_APPROVE_ROLES.indexOf(data.role) > -1 ? 'approved' : 'pending';
      var newUser = { id: PlateStore.nextId(users), name: data.name.trim(), email: data.email,
        password: data.password, role: data.role, status: status, date: new Date().toISOString() };
      users.push(newUser);
      PlateStore.saveUsers(users);
      if (status === 'approved') {
        PlateStore.setCurrentUser(newUser); // auto login
        window.location.href = 'donor-dashboard.html';
      } else {
        window.location.href = 'login.html?registered=1'; // admin approval ka message
      }
    });
  }

  // ---------- LOGIN ----------
  if (loginForm) {
    // Register ke baad yahan aate hain: success message dikhao
    if (PlateUI.getParam('registered')) {
      PlateUI.showAlert('loginAlert', 'Registration successful! Your account is awaiting admin approval.', 'success');
    }
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      PlateUI.hideAlert('loginAlert');
      if (!PlateStore.available()) { PlateUI.showAlert('loginAlert', STORAGE_MSG, 'error'); return; }
      var data = {
        email: document.getElementById('email').value.trim().toLowerCase(),
        password: document.getElementById('password').value
      };
      var errors = Validate.login(data);
      PlateUI.showErrors(errors, ['email', 'password']);
      if (Object.keys(errors).length) return;

      var user = PlateStore.getUsers().filter(function (u) {
        return u.email === data.email && u.password === data.password;
      })[0];
      if (!user) { PlateUI.showAlert('loginAlert', 'Invalid email or password', 'error'); return; }

      // Status ke hisaab se aage bhejo
      if (user.status === 'pending') { PlateUI.showAlert('loginAlert', 'Your account is awaiting admin approval. Please try again later.', 'error'); return; }
      if (user.status === 'rejected') { PlateUI.showAlert('loginAlert', 'Your registration was rejected by the admin', 'error'); return; }

      // Role ke hisaab se dashboard
      if (user.role === 'admin') { PlateStore.setCurrentUser(user); window.location.href = 'admin-dashboard.html'; }
      else if (user.role === 'donor') { PlateStore.setCurrentUser(user); window.location.href = 'donor-dashboard.html'; }
      else PlateUI.showAlert('loginAlert', PlateUI.roleName(user.role) + ' dashboard is part of the NGO/Driver module (not in this build).', 'error');
    });
  }
})();
