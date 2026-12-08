document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const accounts = {
        user: {
          username: "lccborrower",
          password: "lccborrower123",
          role: "../user/dashboard",
        },
        admin: {
          username: "lccborroweradmin",
          password: "lccborroweradmin123",
          role: "../admin/dashboard",
        },
      };

      const username = document.getElementById("username").value.trim();
      const password = document.getElementById("password").value;
      const role = document.getElementById("role").value;
      const loginMessage = document.getElementById("loginMessage");
      const account = accounts[role];

      if (
        account &&
        username === account.username &&
        password === account.password
      ) {
        sessionStorage.setItem("account", role);
        sessionStorage.setItem("borrower", username);
        loginMessage.textContent = "Login successful!";
        loginMessage.className = "login-message success";

        setTimeout(() => {
          window.location.href = account.role;
        }, 500);
      } else {
        loginMessage.textContent = "Invalid username or password.";
        loginMessage.className = "login-message error";
      }
    });
     
  
  }
});

/* =====================================================
   /assets/js/auth.js  -  session auth + logout (front-end only)
   Load it BEFORE app.js, inside <head>, with no "defer".
   ===================================================== */

const AUTH = {
  key: "account",                              // sessionStorage key your nav already reads
  loginPage: "../../login",             // <-- change to your real login page
  home: { admin: "../admin/", user: "../user/" }   // <-- where each role lands after login
};

// Who is logged in? Returns "admin", "user", or null (nobody / unknown value).
//function getRole() {
  //const role = sessionStorage.getItem(AUTH.key);
  //return role === "admin" || role === "user" ? role : null;
//}

// Call this right after a successful login.
function startSession(role) {
  sessionStorage.setItem(AUTH.key, role);
}

// Send a logged-in person to their own dashboard (does nothing if logged out).
// Handy at the top of the login page to skip the form when already logged in.
function goHome() {
  const role = getRole();
  if (role) window.location.replace(AUTH.home[role]);
}

// LOGOUT: end the session, then go to the login page.
function logout() {
  // if (!confirm("Log out?")) return;          // <-- optional "are you sure?"
  sessionStorage.removeItem(AUTH.key);
  window.location.replace(AUTH.loginPage);      // replace() = the page you left isn't kept in history
}

// Put this on every admin/user page:  requireRole("admin")  or  requireRole("user")
function requireRole(role) {
  checkAccess(role);
  // The Back button can bring back a cached page without re-running scripts,
  // so check again whenever a page is restored from the cache.
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) checkAccess(role);
  });
}

// Returns "admin", "user", or null (nobody / unknown value).
function getRoleFromUrl() {
  const segments = window.location.pathname.split("/");
  return segments.find((segment) => Object.hasOwn(NAV, segment)) || null;
}

function checkAccess(role) {
  const current = getRole();
  if (current === role) {
    document.documentElement.style.visibility = "visible";
    return;
  }
  // Not allowed: hide the page so nothing flashes, then send them away.
  // Logged out -> login page. Wrong section (e.g. user opening /admin/) -> their own home.
  document.documentElement.style.visibility = "hidden";
  window.location.replace(current ? AUTH.home[current] : AUTH.loginPage);
}

// Any element with data-logout logs out when clicked:
//   <a href="#" data-logout>Logout</a>
// Listening on document means it also works for a nav that JavaScript builds later.
document.addEventListener("click", function (event) {
  if (event.target.closest("[data-logout]")) {
    event.preventDefault();
    logout();
  }
});

