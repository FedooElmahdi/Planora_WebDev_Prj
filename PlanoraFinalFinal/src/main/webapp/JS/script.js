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
    const API_BASE = 'http://localhost:8080/PlanoraToday'; // Your context path
    const COLORS = {
        personal: "#f1e9ff",
        work: "#e0f2ff",
        other: "#fff1e0"
    };
    const DEFAULT_COLOR = COLORS.personal;

    let view = "month";
    let cursor = startOfDay(new Date());
    let selectedDate = null;
    let tasks = [];
    let events = [];

    // Load both tasks and events from server when page loads
    loadAllData();
    makeColorSwatches();
    wireTopbar();
    wireDialog();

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
        const widgets = document.querySelectorAll(".widget[data-href]");
        widgets.forEach(function(w) {
            w.addEventListener("click", function() {
                const href = w.getAttribute("data-href");
                if (href) window.location.href = href;
            });
        });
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
        x.setDate(x.getDate() - x.getDay());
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

    /* =========================
       DATA MANAGEMENT (BACKEND INTEGRATION)
       ========================= */
    function loadAllData() {
        // Check authentication first
        fetch(API_BASE + '/tasks')
            .then(function(response) {
                if (response.status === 401) {
                    window.location.href = '../HTML/log.html';
                    return;
                }
                return response.json();
            })
            .then(function(tasksData) {
                if (tasksData) {
                    tasks = tasksData;
                }
                return fetch(API_BASE + '/events');
            })
            .then(function(response) {
                if (response && response.status === 401) {
                    window.location.href = '../HTML/log.html';
                    return;
                }
                if (response && response.ok) {
                    return response.json();
                }
                return [];
            })
            .then(function(eventsData) {
                if (eventsData) {
                    events = eventsData;
                }
                render();
            })
            .catch(function(error) {
                console.error('Error loading data:', error);
                if (error.message !== 'User not authenticated') {
                    alert('Failed to load data from server');
                }
            });
    }

    function createTask(taskData) {
        return fetch(API_BASE + '/tasks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(taskData)
        })
        .then(function(response) {
            if (response.status === 401) {
                window.location.href = '../HTML/log.html';
                return;
            }
            if (!response.ok) throw new Error('Failed to create task');
            return response.json();
        });
    }

    function updateTask(taskData) {
        return fetch(API_BASE + '/tasks/' + taskData.task_id, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(taskData)
        })
        .then(function(response) {
            if (response.status === 401) {
                window.location.href = '../HTML/log.html';
                return;
            }
            if (!response.ok) throw new Error('Failed to update task');
            return response.json();
        });
    }

    function deleteTask(taskId) {
        return fetch(API_BASE + '/tasks/' + taskId, {
            method: 'DELETE'
        })
        .then(function(response) {
            if (response.status === 401) {
                window.location.href = '../HTML/log.html';
                return;
            }
            if (!response.ok) throw new Error('Failed to delete task');
            return response.json();
        });
    }

    function createEvent(eventData) {
        return fetch(API_BASE + '/events', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(eventData)
        })
        .then(function(response) {
            if (response.status === 401) {
                window.location.href = '../HTML/log.html';
                return;
            }
            if (!response.ok) throw new Error('Failed to create event');
            return response.json();
        });
    }

    function updateEvent(eventData) {
        return fetch(API_BASE + '/events/' + eventData.event_id, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(eventData)
        })
        .then(function(response) {
            if (response.status === 401) {
                window.location.href = '../HTML/log.html';
                return;
            }
            if (!response.ok) throw new Error('Failed to update event');
            return response.json();
        });
    }

    function deleteEvent(eventId) {
        return fetch(API_BASE + '/events/' + eventId, {
            method: 'DELETE'
        })
        .then(function(response) {
            if (response.status === 401) {
                window.location.href = '../HTML/log.html';
                return;
            }
            if (!response.ok) throw new Error('Failed to delete event');
            return response.json();
        });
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
       MONTH VIEW (TASKS & EVENTS)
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

            // Combine tasks and events for this date
            const daysTasks = tasks.filter(function(task) {
                return task.due_date === iso;
            });
            const daysEvents = events.filter(function(event) {
                return event.event_date === iso;
            });

            // Show tasks (with task indicator)
            daysTasks.forEach(function(task) {
                const chip = document.createElement("button");
                chip.type = "button";
                chip.className = "event-chip task-chip";
                chip.dataset.id = task.task_id;
                chip.dataset.type = "task";
                
                const dot = document.createElement("span");
                dot.className = "event-dot";
                dot.style.background = COLORS[task.category] || DEFAULT_COLOR;
                
                const txt = document.createElement("span");
                txt.textContent = "✓ " + task.title;
                
                chip.appendChild(dot);
                chip.appendChild(txt);
                
                chip.addEventListener("click", function(e) {
                    e.stopPropagation();
                    openEdit("task", task.task_id);
                });
                
                li.appendChild(chip);
            });

            // Show events (with event indicator)
            daysEvents.forEach(function(event) {
                const chip = document.createElement("button");
                chip.type = "button";
                chip.className = "event-chip event-chip";
                chip.dataset.id = event.event_id;
                chip.dataset.type = "event";
                
                const dot = document.createElement("span");
                dot.className = "event-dot";
                dot.style.background = COLORS[event.category] || DEFAULT_COLOR;
                
                const txt = document.createElement("span");
                let timeText = event.start_time ? formatRange(event.start_time, event.end_time) : "All day";
                txt.textContent = "● " + event.title + " (" + timeText + ")";
                
                chip.appendChild(dot);
                chip.appendChild(txt);
                
                chip.addEventListener("click", function(e) {
                    e.stopPropagation();
                    openEdit("event", event.event_id);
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
       WEEK VIEW (TASKS & EVENTS WITH TIME)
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

        // Time column (for events with time)
        timeCol.innerHTML = "";
        for (let h = 0; h < 24; h++) {
            const cell = document.createElement("div");
            cell.className = "time-cell";
            cell.textContent = pad2(h) + ":00";
            timeCol.appendChild(cell);
        }

        // Day columns - show both tasks and events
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

            // Show tasks for this date (all day)
            const daysTasks = tasks.filter(function(task) {
                return task.due_date === iso;
            });
            
            daysTasks.forEach(function(task) {
                const block = document.createElement("div");
                block.className = "event-block task-block";
                block.style.background = COLORS[task.category] || DEFAULT_COLOR;
                block.style.borderColor = COLORS[task.category] || DEFAULT_COLOR;
                block.style.top = "0px";
                block.style.height = "32px";
                
                const t1 = document.createElement("div");
                t1.textContent = "✓ " + task.title;
                
                const status = document.createElement("div");
                status.className = "time";
                status.textContent = task.status === 'done' ? 'Completed' : 'Pending';
                
                block.appendChild(t1);
                block.appendChild(status);
                
                block.addEventListener("click", function(e) {
                    e.stopPropagation();
                    openEdit("task", task.task_id);
                });
                
                col.appendChild(block);
            });

            // Show events for this date (with time positioning)
            const daysEvents = events.filter(function(event) {
                return event.event_date === iso;
            });
            
            daysEvents.forEach(function(event) {
                const sH = timeToHours(event.start_time || "00:00");
                const eH = timeToHours(
                    event.end_time || (event.start_time ? oneHourAfter(event.start_time) : "01:00")
                );
                
                const block = document.createElement("div");
                block.className = "event-block";
                block.style.top = (sH * 48) + "px";
                block.style.height = Math.max(32, (eH - sH) * 48) + "px";
                block.style.background = COLORS[event.category] || DEFAULT_COLOR;
                block.style.borderColor = COLORS[event.category] || DEFAULT_COLOR;
                
                const t1 = document.createElement("div");
                t1.textContent = "● " + event.title;
                
                const t2 = document.createElement("div");
                t2.className = "time";
                if (event.start_time) t2.textContent = formatRange(event.start_time, event.end_time);
                
                block.appendChild(t1);
                if (event.start_time) block.appendChild(t2);
                
                block.addEventListener("click", function(e) {
                    e.stopPropagation();
                    openEdit("event", event.event_id);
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
       COLOR SWATCHES
       ========================= */
    function makeColorSwatches() {
        const row = document.getElementById("colorRow");
        if (!row) return;
        row.innerHTML = "";
    }

    /* =========================
       DIALOG / FORM WIRING (TASKS & EVENTS)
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
            const type = fType.value;
            const data = {
                title: fTitle.value.trim(),
                category: fCategory.value.toLowerCase()
            };

            if (!data.title) {
                alert("Please enter a title.");
                return;
            }

            if (type === "task") {
                data.due_date = fDate.value;
                data.status = 'pending';
                if (!data.due_date) {
                    alert("Please select a date for the task.");
                    return;
                }
                if (fId.value) {
                    // Update existing task
                    data.task_id = parseInt(fId.value);
                    updateTask(data)
                        .then(function() {
                            loadAllData();
                            dlg.close();
                        })
                        .catch(function(error) {
                            console.error('Error updating task:', error);
                            alert('Failed to update task');
                        });
                } else {
                    // Create new task
                    createTask(data)
                        .then(function() {
                            loadAllData();
                            dlg.close();
                        })
                        .catch(function(error) {
                            console.error('Error creating task:', error);
                            alert('Failed to create task');
                        });
                }
            } else { // event
                data.event_date = fDate.value;
                data.start_time = fStart.value || null;
                data.end_time = fEnd.value || null;
                if (!data.event_date) {
                    alert("Please select a date for the event.");
                    return;
                }
                if (data.start_time && data.end_time && data.end_time < data.start_time) {
                    alert("End time must be after start time.");
                    return;
                }
                if (fId.value) {
                    // Update existing event
                    data.event_id = parseInt(fId.value);
                    updateEvent(data)
                        .then(function() {
                            loadAllData();
                            dlg.close();
                        })
                        .catch(function(error) {
                            console.error('Error updating event:', error);
                            alert('Failed to update event');
                        });
                } else {
                    // Create new event
                    createEvent(data)
                        .then(function() {
                            loadAllData();
                            dlg.close();
                        })
                        .catch(function(error) {
                            console.error('Error creating event:', error);
                            alert('Failed to create event');
                        });
                }
            }
        });

        deleteBtn.addEventListener("click", function() {
            if (!fId.value) return;
            
            const type = fType.value;
            if (confirm("Are you sure you want to delete this " + type + "?")) {
                if (type === "task") {
                    deleteTask(parseInt(fId.value))
                        .then(function() {
                            loadAllData();
                            dlg.close();
                        })
                        .catch(function(error) {
                            console.error('Error deleting task:', error);
                            alert('Failed to delete task');
                        });
                } else {
                    deleteEvent(parseInt(fId.value))
                        .then(function() {
                            loadAllData();
                            dlg.close();
                        })
                        .catch(function(error) {
                            console.error('Error deleting event:', error);
                            alert('Failed to delete event');
                        });
                }
            }
        });

        cancelBtn.addEventListener("click", function() {
            dlg.close();
        });

        // Show/hide time fields based on type selection
        fType.addEventListener("change", function() {
            const isEvent = this.value === "event";
            fStart.closest('div').style.display = isEvent ? 'block' : 'none';
            fEnd.closest('div').style.display = isEvent ? 'block' : 'none';
        });
    }

    /* =========================
       OPEN CREATE/EDIT DIALOG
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
        fType.value = "event"; // Default to event
        fDate.value = dateISO || "";
        fStart.value = startTime || "";
        fEnd.value = endTime || "";
        if (!fCategory.value) {
            fCategory.value = "Personal";
        }

        // Show/hide time fields based on type
        const isEvent = fType.value === "event";
        fStart.closest('div').style.display = isEvent ? 'block' : 'none';
        fEnd.closest('div').style.display = isEvent ? 'block' : 'none';

        dlg.showModal();
        setTimeout(function() {
            fTitle.focus();
        }, 0);
    }

    function openEdit(type, itemId) {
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

        let item;
        if (type === "task") {
            item = tasks.find(function(t) {
                return t.task_id === itemId;
            });
        } else {
            item = events.find(function(e) {
                return e.event_id === itemId;
            });
        }

        if (!item) return;

        dlgTitle.textContent = "Edit " + (type === "task" ? "Task" : "Event");
        deleteBtn.hidden = false;
        fId.value = itemId;
        fTitle.value = item.title;
        fType.value = type;
        fCategory.value = item.category.charAt(0).toUpperCase() + item.category.slice(1);

        if (type === "task") {
            fDate.value = item.due_date;
        } else {
            fDate.value = item.event_date;
            fStart.value = item.start_time || "";
            fEnd.value = item.end_time || "";
        }

        // Show/hide time fields based on type
        const isEvent = type === "event";
        fStart.closest('div').style.display = isEvent ? 'block' : 'none';
        fEnd.closest('div').style.display = isEvent ? 'block' : 'none';

        dlg.showModal();
        setTimeout(function() {
            fTitle.focus();
        }, 0);
    }
});
