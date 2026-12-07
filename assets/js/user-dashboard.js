(function () {
  const elements = {
    total: document.getElementById("dashboard-total"),
    borrowed: document.getElementById("dashboard-borrowed"),
    returned: document.getElementById("dashboard-returned"),
    lost: document.getElementById("dashboard-lost"),
  };

  if (
    !elements.total ||
    !elements.borrowed ||
    !elements.returned ||
    !elements.lost ||
    !window.EquipmentStore ||
    !window.BorrowedStore
  ) {
    console.error("Dashboard summary is missing its elements or data stores.");
    return;
  }

  const borrower =
    sessionStorage.getItem("borrower") ||
    sessionStorage.getItem("account") ||
    "user";

  const equipment = window.EquipmentStore.getAll();
  const myRecords = window.BorrowedStore
    .getAllBorrowed()
    .filter((record) => record.borrower === borrower);

  // Sum quantities across equipment types, rather than counting types.
  const totalUnits = equipment.reduce(
    (sum, item) => sum + (Number(item.total) || 0),
    0
  );

  elements.total.textContent = totalUnits;
  elements.borrowed.textContent = myRecords.filter(
    (record) => record.status === "borrowed"
  ).length;
  elements.returned.textContent = myRecords.filter(
    (record) => record.status === "returned"
  ).length;
  elements.lost.textContent = myRecords.filter(
    (record) => record.status === "lost"
  ).length;
})();