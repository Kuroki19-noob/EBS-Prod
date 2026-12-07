(function () {
  const tableBody = document.getElementById("admin-transactions");
  if (!tableBody || !window.BorrowedStore) return;

  function escapeHTML(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
  }

  function renderTransactions() {
    const records = window.BorrowedStore.getAllBorrowed();

    if (records.length === 0) {
      tableBody.innerHTML =
        '<tr><td colspan="6">No transactions yet.</td></tr>';
      return;
    }

    tableBody.innerHTML = records
      .map((record) => `
        <tr>
          <td>${escapeHTML(record.refNumber || "—")}</td>
          <td>${escapeHTML(record.name || "—")}</td>
          <td>${escapeHTML(record.borrower || "—")}</td>
          <td>${escapeHTML(formatDate(record.borrowedAt))}</td>
          <td>${escapeHTML(record.status || "—")}</td>
          <td>${escapeHTML(formatDate(record.returnedAt))}</td>
        </tr>
      `)
      .join("");
  }

  renderTransactions();
})();