document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("post-calendar");
  if (!container) return;

  const dataUrl = container.dataset.url;
  let posts = [];

  try {
    const res = await fetch(dataUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    posts = await res.json();
  } catch (err) {
    console.error("캘린더 데이터 로드 실패:", err);
  }

  const postsByDate = {};
  posts.forEach(p => {
    if (!p.date) return;
    if (!postsByDate[p.date]) postsByDate[p.date] = [];
    postsByDate[p.date].push(p);
  });

  let viewYear, viewMonth;
  if (posts.length && posts[0].date) {
    const parts = posts[0].date.split("-").map(Number);
    viewYear = parts[0];
    viewMonth = parts[1] - 1;
  } else {
    const today = new Date();
    viewYear = today.getFullYear();
    viewMonth = today.getMonth();
  }

  const titleEl = document.getElementById("cal-title");
  const daysEl = document.getElementById("cal-days");
  const listEl = document.getElementById("cal-post-list");

  function renderCalendar(year, month) {
    titleEl.textContent = `${year}년 ${month + 1}월`;
    daysEl.innerHTML = "";
    listEl.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      daysEl.appendChild(document.createElement("span"));
    }

    for (let d = 1; d <= lastDate; d++) {
      const mm = String(month + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      const dateKey = `${year}-${mm}-${dd}`;
      const dayPosts = postsByDate[dateKey];

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cal-day";
      btn.textContent = d;

      if (dayPosts) {
        btn.classList.add("has-post");
        btn.title = `${dayPosts.length}개의 포스트`;
        btn.addEventListener("click", () => {
          daysEl.querySelectorAll(".selected").forEach(el => el.classList.remove("selected"));
          btn.classList.add("selected");
          showPosts(dateKey, dayPosts);
        });
      } else {
        btn.disabled = true;
      }

      daysEl.appendChild(btn);
    }
  }

  function showPosts(dateKey, dayPosts) {
    listEl.innerHTML = "";
    const heading = document.createElement("div");
    heading.className = "cal-list-date";
    heading.textContent = `${dateKey} (${dayPosts.length})`;
    listEl.appendChild(heading);

    const ul = document.createElement("ul");
    dayPosts.forEach(p => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = p.url;
      a.textContent = p.title;
      li.appendChild(a);
      ul.appendChild(li);
    });
    listEl.appendChild(ul);
  }

  document.getElementById("cal-prev").addEventListener("click", () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderCalendar(viewYear, viewMonth);
  });

  document.getElementById("cal-next").addEventListener("click", () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCalendar(viewYear, viewMonth);
  });

  renderCalendar(viewYear, viewMonth);
});
