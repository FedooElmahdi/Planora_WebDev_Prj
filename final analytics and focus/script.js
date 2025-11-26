document.addEventListener("DOMContentLoaded", function() {
    /* =========================
       GLOBAL NAVBAR
       ========================= */
    setupGlobalNavbar();

    const page = document.body.dataset.page;

    /* =========================
       DASHBOARD PAGE
       ========================= */
    if (page === "dashboard") {
        setupDashboard();
        return; 
    }

    /* =========================
       CALENDAR PAGE GUARD
       ========================= */
    const periodEl = document.getElementById("period");
    const monthViewEl = document.getElementById("monthView");
    const weekViewEl = document.getElementById("weekView");

    if (!periodEl || !monthViewEl || !weekViewEl) {
        return;
    }

    /* =========================
       CALENDAR CONSTANTS / STATE
       ========================= */
    const STORAGE_KEY = "planora.events.v1";

    const COLORS = {
        Personal: "#f1e9ff",
        Work: "#e0f2ff",
        Other: "#fff1e0"
    };

    const DEFAULT_COLOR = COLORS.Personal;

    let view = "month"; // "month" or "week"
    let cursor = startOfDay(new Date()); // current cursor date
    let selectedDate = null; // ISO string
    let events = loadEvents(); // all events

    makeColorSwatches();
    wireTopbar();
    wireDialog();
    render();

    /* =========================
       GLOBAL NAVBAR SETUP
       ========================= */
    function setupGlobalNavbar() {
        const brandBtn = document.getElementById("brand_menu");
        const nav = document.getElementById("site_nav");

        if (!brandBtn || !nav) return;

        const backdrop = nav.querySelector(".nav-backdrop");
        const closeBtns = nav.querySelectorAll("[data-close]");
        const links = nav.querySelectorAll(".nav-link[data-href]");

        function openNav() {
            nav.hidden = false;
            requestAnimationFrame(function() {
                nav.classList.add("open");
            });
            brandBtn.setAttribute("aria-expanded", "true");
            const first = nav.querySelector(".nav-link");
            if (first) first.focus();
        }

        function closeNav() {
            nav.classList.remove("open");
            brandBtn.setAttribute("aria-expanded", "false");
            setTimeout(function() {
                nav.hidden = true;
            }, 180);
            brandBtn.focus();
        }

        brandBtn.addEventListener("click", function() {
            if (nav.hidden) openNav();
            else closeNav();
        });

        if (backdrop) backdrop.addEventListener("click", closeNav);

        closeBtns.forEach(function(btn) {
            btn.addEventListener("click", closeNav);
        });

        links.forEach(function(a) {
            a.addEventListener("click", function(e) {
                e.preventDefault();
                const href = a.getAttribute("data-href");
                if (href) window.location.href = href;
            });
        });
    }

    /* =========================
   DASHBOARD SETUP
   ========================= */
function setupDashboard() {
    // Make widgets clickable
    const widgets = document.querySelectorAll(".widget[data-href]");
    widgets.forEach(function(w) {
        w.addEventListener("click", function() {
            const href = w.getAttribute("data-href");
            if (href) window.location.href = href;
        });
    });

    // BACKEND DASHBOARD LOADER
    async function loadDashboardDataFromBackend() {
        try {
            const response = await fetch("/planora/dashboard-data");
            const data = await response.json();

            // NAME
            const welcome = document.getElementById("welcomeUser");
            if (welcome) {
                welcome.textContent = "Welcome back, " + data.name + "!";
            }

            // TASKS
            const tasksEl = document.querySelector(".widget--tasks .widget-count");
            if (tasksEl) {
                tasksEl.textContent = data.tasks + " tasks";
            }

            // EVENTS
            const calEl = document.querySelector(".widget--calendar .widget-count");
            if (calEl) {
                calEl.textContent = data.events + " events";
            }

            // ANALYTICS
            const analyticsEl = document.querySelector(".widget--analytics .widget-count");
            if (analyticsEl) {
                analyticsEl.textContent = data.weekly + " sessions";
            }

            // GROUP MEMBERS
            const groupEl = document.querySelector(".widget--group .widget-count");
            if (groupEl) {
                groupEl.textContent = data.members + " members";
            }

        } catch (err) {
            console.error("Dashboard load error:", err);
        }
    }

    // CALL BACKEND
    loadDashboardDataFromBackend();
}

    /* =========================
       CALENDAR UTILITIES
       ========================= */
    function pad2(n) {
        return (n < 10 ? "0" : "") + n;
    }

    function startOfDay(d) {
        const x = new Date(d);
        x.setHours(0, 0, 0, 0);
        return x;
    }

    function fmtISO(d) {
        return (
            d.getFullYear() +
            "-" +
            pad2(d.getMonth() + 1) +
            "-" +
            pad2(d.getDate())
        );
    }

    function monthLabel(d) {
        return d.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric"
        });
    }

    function startOfWeek(d) {
        const x = startOfDay(d);
        x.setDate(x.getDate() - x.getDay()); // Sunday-based week
        return x;
    }

    function weekLabel(d) {
        const s = startOfWeek(d);
        const e = new Date(s);
        e.setDate(e.getDate() + 6);

        if (s.getMonth() === e.getMonth()) {
            return (
                s.toLocaleDateString(undefined, { month: "long" }) +
                " " +
                s.getDate() +
                "–" +
                e.getDate() +
                ", " +
                s.getFullYear()
            );
        }

        return (
            s.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric"
            }) +
            " – " +
            e.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric"
            })
        );
    }

    function timeToHours(t) {
        if (!t) return 0;
        const parts = t.split(":");
        return (
            parseInt(parts[0], 10) +
            (parseInt(parts[1] || "0", 10) / 60)
        );
    }

    function oneHourAfter(t) {
        const parts = t.split(":");
        const h = parseInt(parts[0], 10);
        const m = parseInt(parts[1] || "0", 10);
        return pad2(Math.min(23, h + 1)) + ":" + pad2(m);
    }

    function formatRange(s, e) {
        if (!s) return "All day";

        function to12(x) {
            const parts = x.split(":");
            const d = new Date();
            d.setHours(
                parseInt(parts[0], 10),
                parseInt(parts[1] || "0", 10)
            );
            return d.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            });
        }

        return e ? to12(s) + "–" + to12(e) : to12(s);
    }

    function loadEvents() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr : [];
        } catch (e) {
            return [];
        }
    }

    function saveEvents() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    }

    /* =========================
       RENDER ENTRY POINT
       ========================= */
    function render() {
        if (view === "month") {
            renderMonth();
        } else {
            renderWeek();
        }
    }

    /* =========================
       MONTH VIEW
       ========================= */
    function renderMonth() {
        const monthView = document.getElementById("monthView");
        const weekView = document.getElementById("weekView");
        const period = document.getElementById("period");
        const datesUL = document.getElementById("calendarDates");

        monthView.classList.remove("hidden");
        weekView.classList.add("hidden");
        period.textContent = monthLabel(cursor);
        datesUL.innerHTML = "";

        const y = cursor.getFullYear();
        const m = cursor.getMonth();
        const first = new Date(y, m, 1);
        const firstDay = first.getDay();
        const daysInMonth = new Date(y, m + 1, 0).getDate();
        const prevMonthDays = new Date(y, m, 0).getDate();
        const todayISO = fmtISO(new Date());

        for (let i = 0; i < 42; i++) {
            const li = document.createElement("li");
            let dayNum;
            let dateObj;
            let outside = false;

            if (i < firstDay) {
                dayNum = prevMonthDays - firstDay + i + 1;
                dateObj = new Date(y, m - 1, dayNum);
                outside = true;
            } else if (i >= firstDay + daysInMonth) {
                dayNum = i - (firstDay + daysInMonth) + 1;
                dateObj = new Date(y, m + 1, dayNum);
                outside = true;
            } else {
                dayNum = i - firstDay + 1;
                dateObj = new Date(y, m, dayNum);
            }

            const iso = fmtISO(dateObj);
            li.dataset.date = iso;

            const label = document.createElement("div");
            label.className = "date-label";
            label.textContent = dayNum;
            li.appendChild(label);

            if (outside) li.classList.add("is-outside");
            if (iso === todayISO) li.classList.add("is-today");
            if (selectedDate === iso) li.classList.add("is-selected");

            const todays = events
                .filter(function(e) {
                    return e.date === iso;
                })
                .sort(function(a, b) {
                    return (a.start || "").localeCompare(b.start || "");
                });

            todays.forEach(function(ev) {
                const chip = document.createElement("button");
                chip.type = "button";
                chip.className = "event-chip";
                chip.dataset.id = ev.id;

                const dot = document.createElement("span");
                dot.className = "event-dot";
                dot.style.background = ev.color || DEFAULT_COLOR;

                const txt = document.createElement("span");
                txt.textContent = ev.title;

                chip.appendChild(dot);
                chip.appendChild(txt);

                chip.addEventListener("click", function(e) {
                    e.stopPropagation();
                    openEdit(ev.id);
                });

                li.appendChild(chip);
            });

            li.addEventListener("click", function() {
                selectedDate = this.dataset.date;
                render();
                openCreate(this.dataset.date);
            });

            datesUL.appendChild(li);
        }
    }

    /* =========================
       WEEK VIEW
       ========================= */
    function renderWeek() {
        const weekView = document.getElementById("weekView");
        const monthView = document.getElementById("monthView");
        const period = document.getElementById("period");
        const weekGrid = document.getElementById("weekGrid");
        const timeCol = document.getElementById("timeCol");
        const weekHeadDays = weekView.querySelectorAll(".week-head .week-day");
        const dayCols = weekGrid.querySelectorAll(".day-col");

        monthView.classList.add("hidden");
        weekView.classList.remove("hidden");
        period.textContent = weekLabel(cursor);

        const s = startOfWeek(cursor);
        const todayISO = fmtISO(new Date());

        // Header row (day labels)
        for (let d = 0; d < 7; d++) {
            const dt = new Date(s);
            dt.setDate(s.getDate() + d);
            weekHeadDays[d].textContent = dt.toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric"
            });
        }

        // Time column
        timeCol.innerHTML = "";
        for (let h = 0; h < 24; h++) {
            const cell = document.createElement("div");
            cell.className = "time-cell";
            cell.textContent = pad2(h) + ":00";
            timeCol.appendChild(cell);
        }

        // Day columns
        dayCols.forEach(function(col, d) {
            col.innerHTML = "";
            const dt = new Date(s);
            dt.setDate(s.getDate() + d);
            const iso = fmtISO(dt);

            col.dataset.date = iso;
            col.classList.toggle("is-today", iso === todayISO);

            col.addEventListener("click", function(ev) {
                const rect = col.getBoundingClientRect();
                const y = ev.clientY - rect.top;
                const hr = Math.max(0, Math.min(23, Math.round(y / 48)));

                const st = pad2(hr) + ":00";
                const en = pad2(Math.min(23, hr + 1)) + ":00";

                selectedDate = iso;
                openCreate(iso, st, en);
            });

            const todays = events
                .filter(function(e) {
                    return e.date === iso;
                })
                .sort(function(a, b) {
                    return (a.start || "").localeCompare(b.start || "");
                });

            todays.forEach(function(ev) {
                const sH = timeToHours(ev.start || "00:00");
                const eH = timeToHours(
                    ev.end || (ev.start ? oneHourAfter(ev.start) : "01:00")
                );

                const block = document.createElement("div");
                block.className = "event-block";
                block.style.top = (sH * 48) + "px";
                block.style.height = Math.max(32, (eH - sH) * 48) + "px";
                block.style.background = ev.color || DEFAULT_COLOR;
                block.style.borderColor = ev.color || DEFAULT_COLOR;
                block.style.opacity = "0.3";

                const t1 = document.createElement("div");
                t1.textContent = ev.title;

                const t2 = document.createElement("div");
                t2.className = "time";
                if (ev.start) t2.textContent = formatRange(ev.start, ev.end);

                block.appendChild(t1);
                if (ev.start) block.appendChild(t2);

                block.addEventListener("click", function(e) {
                    e.stopPropagation();
                    openEdit(ev.id);
                });

                col.appendChild(block);
            });
        });
    }

    /* =========================
       TOP BAR / CONTROLS
       ========================= */
    function wireTopbar() {
        const monthBtn = document.getElementById("month");
        const weekBtn = document.getElementById("week");
        const todayBtn = document.getElementById("today");
        const prevBtn = document.getElementById("calendar-prev");
        const nextBtn = document.getElementById("calendar-next");
        const addBtn = document.getElementById("add_btn");

        if (!monthBtn || !weekBtn || !todayBtn || !prevBtn || !nextBtn || !addBtn) {
            return;
        }

        monthBtn.addEventListener("click", function() {
            view = "month";
            render();
        });

        weekBtn.addEventListener("click", function() {
            view = "week";
            render();
        });

        todayBtn.addEventListener("click", function() {
            cursor = startOfDay(new Date());
            selectedDate = fmtISO(cursor);
            render();
        });

        prevBtn.addEventListener("click", function() {
            if (view === "month") {
                cursor = new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1);
            } else {
                cursor.setDate(cursor.getDate() - 7);
            }
            render();
        });

        nextBtn.addEventListener("click", function() {
            if (view === "month") {
                cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
            } else {
                cursor.setDate(cursor.getDate() + 7);
            }
            render();
        });

        addBtn.addEventListener("click", function() {
            const d = selectedDate || fmtISO(new Date());
            openCreate(d);
        });
    }

    /* =========================
       COLOR SWATCHES (OPTIONAL)
       ========================= */
    function makeColorSwatches() {
        const row = document.getElementById("colorRow");
        if (!row) return;

        // If you want visual swatches, build them here.
        // For now, we just clear anything that might be there.
        row.innerHTML = "";
    }

    /* =========================
       DIALOG / FORM WIRING
       ========================= */
    function wireDialog() {
        const dlg = document.getElementById("dlg");
        const form = document.getElementById("event_form");
        const deleteBtn = document.getElementById("delete_btn");
        const cancelBtn = document.getElementById("cancel_btn");

        if (!dlg || !form || !deleteBtn || !cancelBtn) return;

        const fId = document.getElementById("eventId");
        const fTitle = document.getElementById("title");
        const fType = document.getElementById("etype");
        const fDate = document.getElementById("date");
        const fStart = document.getElementById("start");
        const fEnd = document.getElementById("end");
        const fCategory = document.getElementById("category");

        form.addEventListener("submit", function(e) {
            e.preventDefault();

            const data = {
                id: fId.value || null,
                title: fTitle.value.trim(),
                type: fType.value,
                date: fDate.value,
                start: fStart.value || null,
                end: fEnd.value || null,
                category: fCategory.value,
                color: COLORS[fCategory.value] || DEFAULT_COLOR
            };

            if (!data.title || !data.date) {
                alert("Please enter a title and date.");
                return;
            }

            if (data.start && data.end && data.end < data.start) {
                alert("End time must be after start time.");
                return;
            }

            if (data.id) {
                const i = events.findIndex(function(x) {
                    return x.id === data.id;
                });
                if (i > -1) events[i] = data;
            } else {
                data.id = String(Date.now()) + Math.random().toString(16).slice(2);
                events.push(data);
            }

            saveEvents();
            dlg.close();
            render();
        });

        deleteBtn.addEventListener("click", function() {
            if (!fId.value) return;
            events = events.filter(function(e) {
                return e.id !== fId.value;
            });
            saveEvents();
            dlg.close();
            render();
        });

        cancelBtn.addEventListener("click", function() {
            dlg.close();
        });
    }

    /* =========================
       OPEN / EDIT EVENT
       ========================= */
    function openCreate(dateISO, startTime, endTime) {
        const dlg = document.getElementById("dlg");
        const dlgTitle = document.getElementById("dlg_title");
        const deleteBtn = document.getElementById("delete_btn");

        const fId = document.getElementById("eventId");
        const fTitle = document.getElementById("title");
        const fType = document.getElementById("etype");
        const fDate = document.getElementById("date");
        const fStart = document.getElementById("start");
        const fEnd = document.getElementById("end");
        const fCategory = document.getElementById("category");

        if (!dlg || !dlgTitle || !deleteBtn) return;

        dlgTitle.textContent = "Add Item";
        deleteBtn.hidden = true;

        fId.value = "";
        fTitle.value = "";
        fType.value = "event";
        fDate.value = dateISO || "";
        fStart.value = startTime || "";
        fEnd.value = endTime || "";

        if (!fCategory.value) {
            fCategory.value = "Personal";
        }

        dlg.showModal();
        setTimeout(function() {
            fTitle.focus();
        }, 0);
    }

    function openEdit(id) {
        const dlg = document.getElementById("dlg");
        const dlgTitle = document.getElementById("dlg_title");
        const deleteBtn = document.getElementById("delete_btn");

        const fId = document.getElementById("eventId");
        const fTitle = document.getElementById("title");
        const fType = document.getElementById("etype");
        const fDate = document.getElementById("date");
        const fStart = document.getElementById("start");
        const fEnd = document.getElementById("end");
        const fCategory = document.getElementById("category");

        if (!dlg || !dlgTitle || !deleteBtn) return;

        const ev = events.find(function(x) {
            return x.id === id;
        });
        if (!ev) return;

        dlgTitle.textContent = "Edit Item";
        deleteBtn.hidden = false;

        fId.value = ev.id;
        fTitle.value = ev.title;
        fType.value = ev.type;
        fDate.value = ev.date;
        fStart.value = ev.start || "";
        fEnd.value = ev.end || "";
        fCategory.value = ev.category || "Personal";

        dlg.showModal();
        setTimeout(function() {
            fTitle.focus();
        }, 0);
    }
});