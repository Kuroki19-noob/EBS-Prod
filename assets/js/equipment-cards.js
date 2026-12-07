(function () {
  const list = document.getElementById("borrow-equipment-list");
  const message = document.getElementById("borrow-message");
  if (!list || !window.EquipmentStore) return;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function render() {
    const items = EquipmentStore.getAll();
    if (items.length === 0) {
      list.replaceChildren(element("p", "equipment-empty", "No equipment is listed right now."));
      return;
    }

    const cards = items.map((item) => {
      const card = element("article", "equipment-card");
      if (item.image) {
        const image = element("img", "equipment-card__image");
        image.src = item.image;
        image.alt = item.name;
        image.loading = "lazy";
        image.addEventListener("error", () => {
          image.replaceWith(element("div", "equipment-card__placeholder", "Image unavailable"));
        }, { once: true });
        card.append(image);
      } else {
        card.append(element("div", "equipment-card__placeholder", "No image"));
      }

      const content = element("div", "equipment-card__content");
      content.append(
        element("h2", "equipment-card__title", item.name),
        element("p", "equipment-card__meta", item.category),
        element("p", "equipment-card__availability", item.available + " available of " + item.total)
      );
      const actions = element("div", "equipment-card__actions");
      const borrow = element("button", "equipment-button", item.available > 0 ? "Borrow" : "Unavailable");
      borrow.type = "button";
      borrow.dataset.action = "borrow";
      borrow.dataset.id = item.id;
      borrow.disabled = item.available < 1;
      actions.append(borrow);
      content.append(actions);
      card.append(content);
      return card;
    });
    list.replaceChildren(...cards);
  }

  list.addEventListener("click", (event) => {
  const button = event.target.closest('button[data-action="borrow"]');
  if (!button || button.disabled) return;

  try {
    const item = EquipmentStore.borrow(button.dataset.id);
    borrowItem(item);
    message.textContent =
      "Borrowed one “" + item.name + "”. " + item.available + " remain available.";
    render();
  } catch (error) {
    message.textContent = error.message || "Could not borrow this equipment.";
    render();
  }
});

  try {
    render();
  } catch (error) {
    message.textContent = "Could not load equipment. Check that browser storage is enabled.";
    console.error(error);
  }
})();
