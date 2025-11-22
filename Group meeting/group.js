document.addEventListener('DOMContentLoaded', () => {
    const brandBtn = document.getElementById("brand_menu");
   const nav = document.getElementById("site_nav");

  if (brandBtn && nav) {
    const backdrop = nav.querySelector(".nav-backdrop");
    const closeBtns = nav.querySelectorAll("[data-close]");
    const links = nav.querySelectorAll(".nav-link[data-href]");

    function openNav() {
      nav.hidden = false;
      requestAnimationFrame(function () { nav.classList.add("open"); });
      brandBtn.setAttribute("aria-expanded", "true");
      const first = nav.querySelector(".nav-link");
      if (first) first.focus();
    }

    function closeNav() {
      nav.classList.remove("open");
      brandBtn.setAttribute("aria-expanded", "false");
      setTimeout(function () { nav.hidden = true; }, 180);
      brandBtn.focus();
    }

    brandBtn.addEventListener("click", function () {
      if (nav.hidden) openNav(); else closeNav();
    });

    if (backdrop) backdrop.addEventListener("click", closeNav);
    closeBtns.forEach(function (b) { b.addEventListener("click", closeNav); });

    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        const href = a.getAttribute("data-href");
        if (href) window.location.href = href;
      });
    });
  }

  const page = document.body.dataset.page;

  if (page === 'group') {
    initGroupPage();
  }

  // Keep nav highlighting
  highlightActiveNavLink();
});

function highlightActiveNavLink() {
  const links = document.querySelectorAll('.nav-link[data-href]');
  const current = document.body.dataset.page;

  links.forEach(link => {
    const href = link.getAttribute('data-href') || '';
    const matches =
      (current === 'dashboard' && href.includes('dashboard')) ||
      (current === 'tasks' && href.includes('tasks')) ||
      (current === 'calendar' && href.includes('calendar')) ||
      (current === 'analytics' && href.includes('analytics')) ||
      (current === 'focus' && href.includes('focus')) ||
      (current === 'group' && href.includes('group')) ||
      (current === 'settings' && href.includes('settings'));

    if (matches) {
      link.classList.add('is-active');
    } else {
      link.classList.remove('is-active');
    }
  });
}

function initGroupPage() {
  const buildBtn = document.getElementById('build_grid');
  const clearBtn = document.getElementById('clear_slots');
  const gridContainer = document.getElementById('availabilityGrid');
  const summaryText = document.getElementById('summary_text');
  const titleInput = document.getElementById('meet_title');

  if (!buildBtn || !gridContainer) return;

  buildBtn.addEventListener('click', () => {
    const startHour = parseInt(document.getElementById('start_hour').value, 10);
    const endHour = parseInt(document.getElementById('end_hour').value, 10);
    const dayCheckboxes = document.querySelectorAll('.days-checkboxes input[type="checkbox"]');

    const days = Array.from(dayCheckboxes)
      .filter(cb => cb.checked)
      .map(cb => cb.value);

    if (!days.length || isNaN(startHour) || isNaN(endHour) || endHour <= startHour) {
      alert('Please choose at least one day and a valid time range.');
      return;
    }

    const meetTitle = titleInput?.value.trim() || '';
    const subtitle = document.getElementById('avail_subtitle');

    if (subtitle) {
      if (meetTitle) {
        subtitle.textContent = `Click time slots to mark when you are free for “${meetTitle}”.`;
      } else {
        subtitle.textContent = 'Click time slots to mark when you are free.';
      }
    }

    renderAvailabilityGrid(gridContainer, days, startHour, endHour);
    wireSlotEvents(gridContainer, summaryText);
    updateSummary(gridContainer, summaryText);
  });

  clearBtn?.addEventListener('click', () => {
    const slots = gridContainer.querySelectorAll('.avail-slot.is-selected');
    slots.forEach(slot => {
      slot.classList.remove('is-selected');
      slot.setAttribute('aria-pressed', 'false');
    });
    updateSummary(gridContainer, summaryText);
  });

  function renderAvailabilityGrid(container, days, startHour, endHour) {
    container.innerHTML = '';

    const inner = document.createElement('div');
    inner.className = 'availability-grid-inner';

    // one time column + N day columns
    inner.style.gridTemplateColumns = `120px repeat(${days.length}, minmax(0, 1fr))`;

    // header row
    const headerRow = document.createElement('div');
    headerRow.className = 'avail-row header-row';

    const timeHeader = document.createElement('div');
    timeHeader.className = 'avail-cell time-header';
    timeHeader.textContent = '';
    headerRow.appendChild(timeHeader);

    days.forEach(day => {
      const dayCell = document.createElement('div');
      dayCell.className = 'avail-cell day-header';
      dayCell.textContent = day;
      headerRow.appendChild(dayCell);
    });

    inner.appendChild(headerRow);

    // time rows
    for (let h = startHour; h < endHour; h++) {
      const row = document.createElement('div');
      row.className = 'avail-row';

      const timeLabel = document.createElement('div');
      timeLabel.className = 'avail-cell time-label';
      timeLabel.textContent = formatHour(h);
      row.appendChild(timeLabel);

      days.forEach(day => {
        const cell = document.createElement('div');
        cell.className = 'avail-cell';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'avail-slot';
        btn.dataset.day = day;
        btn.dataset.hour = h.toString();
        btn.setAttribute('aria-pressed', 'false');

        const innerSlot = document.createElement('div');
        innerSlot.className = 'avail-slot-inner';

        btn.appendChild(innerSlot);
        cell.appendChild(btn);
        row.appendChild(cell);
      });

      inner.appendChild(row);
    }

    container.appendChild(inner);
  }

  function wireSlotEvents(container, summaryTextEl) {
    container.addEventListener('click', e => {
      const slot = e.target.closest('.avail-slot');
      if (!slot) return;

      const nowSelected = !slot.classList.contains('is-selected');
      toggleSlot(slot, nowSelected);
      updateSummary(container, summaryTextEl);
    });
  }

  function toggleSlot(slot, shouldSelect) {
    if (shouldSelect) {
      slot.classList.add('is-selected');
      slot.setAttribute('aria-pressed', 'true');
    } else {
      slot.classList.remove('is-selected');
      slot.setAttribute('aria-pressed', 'false');
    }
  }

  function updateSummary(container, summaryTextEl) {
    const count = container.querySelectorAll('.avail-slot.is-selected').length;
    if (!summaryTextEl) return;

    if (count === 0) {
      summaryTextEl.textContent = '0 slots selected.';
    } else if (count === 1) {
      summaryTextEl.textContent = '1 slot selected.';
    } else {
      summaryTextEl.textContent = `${count} slots selected.`;
    }
  }

  function formatHour(h) {
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = ((h + 11) % 12) + 1;
    return `${hour12}:00 ${suffix}`;
  }
}

