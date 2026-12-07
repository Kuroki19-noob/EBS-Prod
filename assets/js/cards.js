// ---------- 1. Building blocks: each does one small job ----------

// makeEl("p", "card__text", "Hello") -> <p class="card__text">Hello</p>
function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// Fills ONE card element from ONE content object.
// It only displays things. It knows nothing about pages, roles or equipment.
function renderCard(element, { image, alt, title, text, action }) {
  const media = makeEl("div", "card__media");
  if (image) {
    const img = makeEl("img");
    img.src = image;
    img.alt = alt || "";
    img.loading = "lazy";
    img.addEventListener("error", () => img.remove()); // wrong path: fall back to the placeholder
    media.append(img);
  } else {
    media.setAttribute("aria-hidden", "true");
  }

  const content = makeEl("div", "card__content");
  content.append(
    makeEl("h2", "card__title", title),
    makeEl("p", "card__text", text),
  );

  const body = makeEl("div", "card__body");
  body.append(content);

  if (action) {
    // no action text, no button
    const button = makeEl("button", "card__btn", action);
    button.type = "button";
    const footer = makeEl("div", "card__footer");
    footer.append(button);
    body.append(footer);
  }

  element.replaceChildren(media, body);
}

// Fills a LIST of cards. Each item looks like { el, title, text, ... }.
function renderCards(list) {
  const used = new Set();
  list.forEach(({ el, ...content }, index) => {
    if (!el) {
      console.warn(
        `Card #${index} ("${content.title}"): element not found. Check the id or class in the HTML.`,
      );
      return;
    }
    if (used.has(el)) {
      console.warn(
        `Card #${index} ("${content.title}") uses an element another card already filled. It will overwrite it.`,
      );
    }
    used.add(el);
    renderCard(el, content);
  });
}

// ---------- 2. Guest page: fixed cards, each element used once ----------
const smallCard = document.querySelectorAll(".card--small"); // your real class

const guestCards = [
  {
    el: document.getElementById("featured-card"),
    title: "Borrow Now",
    image: "../../assets/images/equipments.jpg",
    alt: "Equipments",
    text: "Garden Equipments are Available to be borrowed",
    action: "Borrow Now",
  },
  {
    el: smallCard[0],
    title: "Interested?",
    image: "../../assets/images/equimg.jpg",
    alt: "equipment",
    text: "If you are interested try our website its free",
    action: "Login",
  },
  {
    el: smallCard[1],
    title: "Purpose",
    image: "../../assets/images/equimg.jpg",
    alt: "equipment",
    text: "Do you wanna know whats this website used for?",
    action: "Open",
  },
  {
    el: smallCard[2],
    title: "Creator",
    image: "../../assets/images/equimg.jpg",
    alt: "creator",
    text: "Interested of the creator check my socials",
    action: "Open",
  },
  {
    el: smallCard[3],
    title: "About",
    image: "../../assets/images/equimg.jpg",
    alt: "equipment",
    text: "What is this about click the button below",
    action: "Open",
  },
];

// only run on the page that actually has these cards
if (document.getElementById("featured-card")) renderCards(guestCards);

// ---------- 3. User page: cards generated from equipment data ----------
function renderEquipmentCards(containerId, available) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const elements = available.map((item) => {
    const element = makeEl("article", "card card--small"); // same classes as your HTML cards
    renderCard(element, {
      title: item.title,
      text: `${item.available}`, // the "logic" lives here, not in renderCard
      action: item.available > 0 ? "Check out " : "", // no button when none are left
    });
    return element;
  });
  container.replaceChildren(...elements);
}

const loginGreeting = [
  {
    
  }
]

const borrower =
  sessionStorage.getItem("borrower") ||
  sessionStorage.getItem("account") ||
  "user";

const equipment = window.EquipmentStore.getAll();
const myRecords = window.BorrowedStore
  .getAllBorrowed()
  .filter((record) => record.borrower === borrower);

const available = [
  {
    title: "Total equipment units",
    available: equipment.reduce(
      (sum, item) => sum + (Number(item.total) || 0),
      0
    ),
  },
  {
    title: "Currently borrowed",
    available: myRecords.filter((record) => record.status === "borrowed").length,
  },
  {
    title: "Returned",
    available: myRecords.filter((record) => record.status === "returned").length,
  },
  {
    title: "Lost",
    available: myRecords.filter((record) => record.status === "lost").length,
  },
];

renderEquipmentCards("equipment-list", available);

// example data: yours would come from available.js

renderEquipmentCards("equipment-list", available); // a <div id="equipment-list"> on the user page
