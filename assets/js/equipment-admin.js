(function () {
  const form = document.getElementById("equipment-form");
  const list = document.getElementById("admin-equipment-list");
  if (!form || !list || !window.EquipmentStore) return;

  const title = document.getElementById("form-title");
  const submitButton = document.getElementById("equipment-submit");
  const cancelButton = document.getElementById("equipment-cancel");
  const message = document.getElementById("equipment-message");
  let editingId = null;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  

  function render() {
    const items = EquipmentStore.getAll();
    if (items.length === 0) {
      const empty = element("p", "equipment-empty", "No equipment yet. Use the form above to add the first item.");
      list.replaceChildren(empty);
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
          const placeholder = element("div", "equipment-card__placeholder", "Image unavailable");
          image.replaceWith(placeholder);
        }, { once: true });
        card.append(image);
      } else {
        card.append(element("div", "equipment-card__placeholder", "No image"));
      }

      const content = element("div", "equipment-card__content");
      content.append(
        element("h3", "equipment-card__title", item.name),
        element("p", "equipment-card__meta", item.category),
        element("p", "equipment-card__availability", item.available + " available of " + item.total)
      );
      const actions = element("div", "equipment-card__actions");
      const edit = element("button", "equipment-button", "Edit");
      edit.type = "button";
      edit.dataset.action = "edit";
      edit.dataset.id = item.id;
      const remove = element("button", "equipment-button equipment-button--danger", "Delete");
      remove.type = "button";
      remove.dataset.action = "delete";
      remove.dataset.id = item.id;
      actions.append(edit, remove);
      content.append(actions);
      card.append(content);
      return card;
    });
    list.replaceChildren(...cards);
  }

  function resetForm() {
    editingId = null;
    form.reset();
    document.getElementById("equipment-total").value = "1";
    title.textContent = "Add equipment";
    submitButton.textContent = "Add equipment";
    cancelButton.hidden = true;
  }

  const restoreButton = document.getElementById("restore-btn");

if (restoreButton) {
  restoreButton.addEventListener("click", () => {
    if (!window.confirm("Restore the sample equipment? Current equipment changes will be lost.")) {
      return;
    }

    try {
      EquipmentStore.restoreSample();
      window.BorrowedStore.clearAllBorrowed();
      resetForm();
      render();
      showMessage("Sample equipment restored and all borrowed records cleared.");
    } catch (error) {
      showMessage(error.message || "Could not restore sample equipment.");
    }
  });
}



  function showMessage(text) {
    message.textContent = text;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      if (editingId) {
        EquipmentStore.update(editingId, values);
        showMessage("Equipment updated.");
      } else {
        EquipmentStore.create(values);
        showMessage("Equipment added.");
      }
      resetForm();
      render();
    } catch (error) {
      showMessage(error.message || "Could not save equipment. Please try again.");
    }
  });

  list.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const item = EquipmentStore.getAll().find((entry) => entry.id === button.dataset.id);
    if (!item) {
      showMessage("That equipment could not be found. Refresh the page.");
      render();
      return;
    }

    if (button.dataset.action === "edit") {
      editingId = item.id;
      document.getElementById("equipment-name").value = item.name;
      document.getElementById("equipment-category").value = item.category;
      document.getElementById("equipment-total").value = item.total;
      document.getElementById("equipment-image").value = item.image;
      title.textContent = "Edit equipment";
      submitButton.textContent = "Save changes";
      cancelButton.hidden = false;
      showMessage("Update the fields, then save your changes.");
      document.getElementById("equipment-name").focus();
      return;
    }

    if (button.dataset.action === "delete" && window.confirm("Delete “" + item.name + "”? This cannot be undone.")) {
      try {
        EquipmentStore.remove(item.id);
        if (editingId === item.id) resetForm();
        showMessage(item.name + " was deleted.");
        render();
      } catch (error) {
        showMessage(error.message || "Could not delete equipment.");
      }
    }
  });

  cancelButton.addEventListener("click", () => {
    resetForm();
    showMessage("Edit cancelled.");
  });

  try {
    render();
  } catch (error) {
    showMessage("Could not load equipment. Check that browser storage is enabled.");
    console.error(error);
  }
})();

