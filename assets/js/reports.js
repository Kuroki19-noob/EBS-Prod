const canvas = document.getElementById("borrowReturnChart");

if (canvas && window.BorrowedStore && window.Chart) {
  const records = window.BorrowedStore.getAllBorrowed();

  // Format dates in local time so the chart labels match the user's day.
  function dateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  // Create seven buckets, including days with no activity.
  const days = [];
  const counts = {};

  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - offset);

    const key = dateKey(date);
    days.push(key);
    counts[key] = { borrowed: 0, returned: 0 };
  }

  // Count borrow and return events by day.
  for (const record of records) {
    if (record.borrowedAt) {
      const key = dateKey(new Date(record.borrowedAt));
      if (counts[key]) counts[key].borrowed++;
    }

    if (record.returnedAt) {
      const key = dateKey(new Date(record.returnedAt));
      if (counts[key]) counts[key].returned++;
    }
  }

  new Chart(canvas.getContext("2d"), {
    type: "line",
    data: {
      labels: days,
      datasets: [
        {
          label: "Borrowed",
          data: days.map((day) => counts[day].borrowed),
          borderColor: "rgb(75, 192, 192)",
          tension: 0.3,
        },
        {
          label: "Returned",
          data: days.map((day) => counts[day].returned),
          borderColor: "rgb(255, 99, 132)",
          tension: 0.3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: { precision: 0 },
        },
      },
    },
  });
}
