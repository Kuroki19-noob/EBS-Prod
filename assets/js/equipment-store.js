/* One source of truth for equipment data used by both pages. */
(function () {
  const STORAGE_KEY = "ebs-equipment-v1";
  const SEED_EQUIPMENT = [
    { id: "sample-rake", name: "Rake", category: "Garden tools", total: 3, available: 3, image: "/assets/images/eqimg.jpg" },
    { id: "sample-shovel", name: "Shovel", category: "Garden tools", total: 4, available: 4, image: "/assets/images/eqimg2.jpg" },
    { id: "sample-cultivator", name: "Cultivator", category: "Garden tools", total: 2, available: 2, image: "/assets/images/eqimg3.jpg" },
    { id: "sample-watering-can", name: "Watering can", category: "Watering", total: 5, available: 5, image: "/assets/images/eqimg4.jpg" },
  ];

  function copy(items) {
    return items.map((item) => ({ ...item }));
  }

  function readAll() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      const initial = copy(SEED_EQUIPMENT);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }

    try {
      const items = JSON.parse(saved);
      if (!Array.isArray(items)) throw new Error("Saved equipment data is not a list.");
      return items;
    } catch (error) {
      console.error("Could not read saved equipment data; restoring the sample list.", error);
      const initial = copy(SEED_EQUIPMENT);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
  }

  function save(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function cleanText(value, label) {
    const result = String(value || "").trim();
    if (!result) throw new Error(label + " is required.");
    return result;
  }

  function cleanQuantity(value, label) {
    const result = Number(value);
    if (!Number.isInteger(result) || result < 0) {
      throw new Error(label + " must be a whole number zero or greater.");
    }
    return result;
  }

  function makeId() {
    return window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : "equipment-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  function getAll() {
    return copy(readAll());
  }

  function create(values) {
    const items = readAll();
    const item = {
      id: makeId(),
      name: cleanText(values.name, "Name"),
      category: cleanText(values.category, "Category"),
      total: cleanQuantity(values.total, "Total quantity"),
      available: cleanQuantity(values.total, "Total quantity"),
      image: String(values.image || "").trim(),
    };
    items.push(item);
    save(items);
    return { ...item };
  }

  function update(id, values) {
    const items = readAll();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) throw new Error("That equipment could not be found. Refresh and try again.");

    const borrowed = items[index].total - items[index].available;
    const total = cleanQuantity(values.total, "Total quantity");
    if (total < borrowed) {
      throw new Error("Total quantity cannot be less than the number currently borrowed (" + borrowed + ").");
    }

    const updated = {
      ...items[index],
      name: cleanText(values.name, "Name"),
      category: cleanText(values.category, "Category"),
      total,
      available: total - borrowed,
      image: String(values.image || "").trim(),
    };
    items[index] = updated;
    save(items);
    return { ...updated };
  }

  function remove(id) {
    const items = readAll();
    const remaining = items.filter((item) => item.id !== id);
    if (remaining.length === items.length) throw new Error("That equipment could not be found.");
    save(remaining);
  }

  function returnUnit(id) {
  const items = readAll();
  const item = items.find((entry) => entry.id === id);

  if (!item || item.available >= item.total) return false;

  item.available += 1;
  save(items);
  return true;
}

// Add returnUnit to the existing export:


  function borrow(id) {
    const items = readAll();
    const item = items.find((entry) => entry.id === id);
    if (!item) throw new Error("That equipment could not be found. Refresh and try again.");
    if (item.available < 1) throw new Error("No units are currently available.");
    item.available -= 1;
    save(items);
    return { ...item };
  }

  function restoreSample() {
  const items = copy(SEED_EQUIPMENT);
  save(items);
  return copy(items);
}


  window.EquipmentStore = Object.freeze({ getAll, create, update, remove, borrow, restoreSample, returnUnit});
})();
