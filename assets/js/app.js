// Navigation links for each role (the only place links are written)
const NAV = {
  user: {
    home: "../../user/dashboard",
    links: [
      { label: "Borrow", item: "../../user/borrow/" },
      { label: "Borrowed", item: "../../user/borrowed/" },
    ],
    cta: { label: "Log out", item: "../../login" },
  },
  admin: {
    home: "../../admin/dashboard",
    links: [
      { label: "Equipment", item: "../../admin/equipments/" },
      { label: "Reports", item: "../../admin/reports/" },
      { label: "Transactions", item: "../../admin/transactions/" },
    ],
    cta: { label: "Log out", item: "../../login" },
  },
  guest: {
    home: "../../guest/dashboard",
    links: [
      { label: "Purpose", item: "../../guest/purpose/" },
      { label: "Creator", item: "../../guest/creator/" }, // was labelled "Reports"
      { label: "About", item: "../../guest/about/" },     // was labelled "User"
    ],
    cta: { label: "Login", item: "../../login" },
  },
};

// Returns "admin", "user", or null (nobody / unknown value).
function getRoleFromUrl() {
  const segments = window.location.pathname.split("/");
  return segments.find((segment) => Object.hasOwn(NAV, segment)) || null;
}

const container = document.getElementById("nav-container");
console.log("renderNav:", window.location.pathname, container); 

const logo = '<span class="highlight">K</span>ari<span class="highlight">E</span>quip';


// Makes "/user/home/index.html" and "/user/home" both become "/user/home/"
function normalizePath(path) {
  path = path.replace(/index\.html$/, ""); // remove trailing index.html
  path = path.replace(/\.html$/, "");      // remove trailing .html
  if (!path.endsWith("/")) {
    path += "/";
  }
  return path;
}

function isActive(item) {
  // startsWith keeps "Borrow" lit on sub-pages like /user/borrow/confirm/.
  // The trailing "/" is what stops "/user/borrow/" from matching "/user/borrowed/".
  return normalizePath(window.location.pathname).startsWith(normalizePath(item));
}

//function getRoleFromUrl() {
  // "/admin/equipments/".split("/") gives ["", "admin", "equipments", ""],
  // so index 1 is the first folder name.
//  const folder = window.location.pathname.split("/")[1];
// const knownRoles = Object.keys(NAV); // ["user", "admin", "guest"]

//  if (knownRoles.includes(folder)) {
//    return folder;
// }
//  return null; // not inside a role folder (e.g. /login)
//}
//const role = sessionStorage.getItem("userRole"); security purpose
// const links = NAV_LINKS[role];
// if (!links) return;

  const currentPath = normalizePath(window.location.pathname);


function navItemHTML(link) {
  const active = isActive(link.item);
  const linkClass = active ? "nav-link active" : "nav-link";
  const current = active ? ' aria-current="page"' : ""; // tells screen readers "you are here"

  return `<li class="nav-item"><a href="${link.item}" class="${linkClass}"${current}>${link.label}</a></li>`;
}

function memberNavHTML(role, config, itemsHTML) {
  // `role` is safe to put in the HTML because getRoleFromUrl() only returns names from NAV_CONFIG.
  return `
    <header class="site-header site-header--${role}">
      <nav aria-label="Main">
      <ul class="left-side">
      <li>
        <a href="${config.home}" class="logo">
          <span class="logo-name">${logo}</span>
        </a>
        </li>
      </ul>
        <ul>${itemsHTML}</ul>
        <ul class="right-side">
          <li><a href="${config.cta.item}" class="login-btn" data-logout>${config.cta.label}</a></li>
        </ul>
      </nav>
    </header>`;
}

function guestNavHTML(config, itemsHTML) {
  return `
    <header class="header">
      <nav aria-label="Main">
        <ul class="left-side">
          <li>
            <a href="${config.home}" class="logo">
              <h1 class="logo-name">${logo}</h1>
            </a>
          </li>
        </ul>
        <ul>${itemsHTML}</ul>
        <ul class="right-side">
          <li><a href="${config.cta.item}" class="login-btn" data-logout>${config.cta.label}</a></li>
        </ul>
      </nav>
    </header>`;

    
}
function getRole() {
  return ['admin', 'user', 'guest'].find(r => location.pathname.includes(`/${r}/`)) || 'guest';
}

function renderNav() {
  const box = document.getElementById('nav-container');
  if (!box) return console.error('nav container not found on', location.pathname);
  const links = NAV[getRole()];
  
  const container = document.getElementById("nav-container");
  if (!container) return; // page has no nav container (e.g. login page)

  const role = getRoleFromUrl();
  if (!role) {
    console.warn("renderNav: no nav for " + window.location.pathname + " (expected /admin/, /user/ or /guest/)");
    return;
  }

  const config = NAV[role];

  // Home first, then the role's links (same for every role)
  let itemsHTML = navItemHTML({ label: "Home", item: config.home });
  for (const item of config.links) {
    itemsHTML += navItemHTML(item);
  }

  // The only condition: which design?
  if (role === "guest") {
    container.innerHTML = guestNavHTML(config, itemsHTML);
  } else {
    container.innerHTML = memberNavHTML(role, config, itemsHTML);
  }
}



document.addEventListener("DOMContentLoaded", renderNav);

const footerLinks = {
  guest: [
    { label: 'Home', href: '/guest/dashboard.html' },
    { label: 'Equipments', href: '/guest/equipments.html' },
    { label: 'Creator', href: '/guest/creator.html' },
    { label: 'About', href: '/guest/about.html' },
    { label: 'Login', href: '/login.html' },
  ],
  user: [
    { label: 'Dashboard', href: '/user/dashboard.html' },
    { label: 'Borrow equipment', href: '/user/borrow.html' },
    { label: 'Return equipment', href: '/user/return.html' },
  ],
  admin: [
    { label: 'Dashboard', href: '/admin/dashboard.html' },
    { label: 'Inventory', href: '/admin/inventory.html' },
    { label: 'Reports', href: '/admin/reports.html' },
  ],
};

function renderFooter() {
  // The role saved at login ('user' or 'admin'). Anyone else is a guest.
  const role = sessionStorage.getItem('account');
  const links = footerLinks[role] || footerLinks.guest;
  const year = new Date().getFullYear();

  const linkItems = links
    .map((link) => `<li><a href="${link.href}">${link.label}</a></li>`)
    .join('');

  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="site-footer__inner">
      <div>
        <p class="site-footer__brand"><span class="site-footer__accent">K</span>ari<span class="site-footer__accent">E</span>quip</p>
        <p class="site-footer__tagline">Equipment borrowing system you need.</p>
      </div>
    </div>
    <p class="site-footer__bottom">&copy; ${year} KariEquip. All rights reserved.</p>
  `;

  const container = document.getElementById('footer-container');
  if (container) {
    container.replaceChildren(footer);
  } else {
    document.body.append(footer);
  }
}

renderFooter();























document.addEventListener("DOMContentLoaded", () => {
  cons = document.getElementById("greetings");
  const currentPage = window.location.pathname;

  // Testing Purpose
  //if (currentPage.includes('user')){
  //    greetings.textContent = 'Welcome User'
  //}
  //else if (currentPage.includes('admin')){
  //    greetings.textContent = 'Welcome Admin'
  //}
  //else{
  //    greetings.textContent = ' Guest'
  //}

  //User Pages

  if (currentPage.includes("user/")) {
    if (currentPage.includes("user/borrow")) {
      greetings.textContent = "Borrow Section";
    } else if (currentPage.includes("user/borrowed")) {
      greetings.textContent = "Borrowed Section";
    } else if (currentPage.includes("user/reports")) {
      greetings.textContent = "Reports Section";
    }
    else {
      greetings.textContent = "User Dashboard";
    }
  }

  //Admin Pages
  else {
    if (currentPage.includes("admin/equipments")) {
      greetings.textContent = "Equipments Section";
    } else if (currentPage.includes("admin/inventory")) {
      greetings.textContent = "Borrowed Section";
    } else if (currentPage.includes("admin/reports")) {
      greetings.textContent = "Reports Section";
    }else if(currentPage.includes("admin/transactions")) {
      greetings.textContent = "Transactions";
    } 
    else {
      greetings.textContent = "Admin Dashboard";
    }
  }
});


