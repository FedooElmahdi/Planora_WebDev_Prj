// group.js

document.addEventListener("DOMContentLoaded", function () {
    initGroupPage();
    highlightActiveNavLink();
});

let meetCode = null;

/* ======================
   NAV ACTIVE HIGHLIGHT
   ====================== */
function highlightActiveNavLink() {
    var links = document.querySelectorAll(".nav-link[data-href]");
    var current = document.body.dataset.page;

    links.forEach(function (link) {
        var href = link.getAttribute("data-href") || "";
        var matches =
            (current === "dashboard" && href.indexOf("dashboard") > -1) ||
            (current === "tasks" && href.indexOf("tasks") > -1) ||
            (current === "calendar" && href.indexOf("calendar") > -1) ||
            (current === "analytics" && href.indexOf("analytics") > -1) ||
            (current === "focus" && href.indexOf("focus") > -1) ||
            (current === "group" && href.indexOf("group") > -1) ||
            (current === "settings" && href.indexOf("settings") > -1);

        if (matches) {
            link.classList.add("is-active");
        } else {
            link.classList.remove("is-active");
        }
    });
}

/* ======================
   GROUP PAGE LOGIC
   ====================== */
function initGroupPage() {
    var buildBtn      = document.getElementById("build_grid");
    var clearBtn      = document.getElementById("clear_slots");
    var gridContainer = document.getElementById("availabilityGrid");
    var summaryText   = document.getElementById("summary_text");
    var titleInput    = document.getElementById("meet_title");

    if (!buildBtn || !gridContainer) return;

    // Read meet code from URL, if present
    meetCode = getMeetCodeFromUrl();

    if (meetCode) {
        // Load existing meeting config & build grid from backend
        loadMeetingFromBackend(meetCode, gridContainer, summaryText, titleInput);
    }

    /* BUILD GRID (create meeting if needed) */
    buildBtn.addEventListener("click", async function () {
        var startHour = parseInt(document.getElementById("start_hour").value, 10);
        var endHour   = parseInt(document.getElementById("end_hour").value, 10);
        var dayCheckboxes = document.querySelectorAll(".days-checkboxes input[type='checkbox']");
        var days = [];

        dayCheckboxes.forEach(function (cb) {
            if (cb.checked) days.push(cb.value);
        });

        if (!days.length || isNaN(startHour) || isNaN(endHour) || endHour <= startHour) {
            alert("Please choose at least one day and a valid time range.");
            return;
        }

        var meetTitle = titleInput ? titleInput.value.trim() : "";

        // If there is no meeting yet, create one on backend
        if (!meetCode) {
            try {
                meetCode = await createMeetingOnBackend({
                    title: meetTitle || "Group meet",
                    startHour: startHour,
                    endHour: endHour,
                    days: days
                });
            } catch (err) {
                console.error("Failed to create meeting:", err);
                alert("Could not create meeting. Try again.");
                return;
            }
        }

        var subtitle = document.getElementById("avail_subtitle");
        if (subtitle) {
            if (meetTitle) {
                subtitle.textContent = 'Click time slots to mark when you are free for "' + meetTitle + '".';
            } else {
                subtitle.textContent = "Click time slots to mark when you are free.";
            }
        }

        renderAvailabilityGrid(gridContainer, days, startHour, endHour);
        wireSlotEvents(gridContainer, summaryText);
        updateSummary(gridContainer, summaryText);
    });

    /* CLEAR BUTTON */
    if (clearBtn) {
        clearBtn.addEventListener("click", function () {
            var slots = gridContainer.querySelectorAll(".avail-slot.is-selected");
            slots.forEach(function (slot) {
                slot.classList.remove("is-selected");
                slot.setAttribute("aria-pressed", "false");
            });
            updateSummary(gridContainer, summaryText);
        });
    }

    /* SAVE AVAILABILITY BUTTON */
    var saveBtn = document.getElementById("save_availability");
    if (saveBtn) {
        saveBtn.addEventListener("click", function () {
            if (!meetCode) {
                showStatusMessage("Please build the grid first to create a meeting.", "error");
                return;
            }

            var nameInput = document.getElementById("participant_name");
            var participantName = nameInput ? nameInput.value.trim() : "";

            if (!participantName) {
                showStatusMessage("Please enter your name before saving.", "error");
                return;
            }

            var selectedSlots = gridContainer.querySelectorAll(".avail-slot.is-selected");
            if (!selectedSlots.length) {
                showStatusMessage("Select at least one free slot before saving.", "error");
                return;
            }

            var pieces = [];
            selectedSlots.forEach(function (slot) {
                var day  = slot.dataset.day;
                var hour = slot.dataset.hour;
                pieces.push(day + "-" + hour);
            });

            // DISABLE BUTTON TO PREVENT DOUBLE CLICKS
            saveBtn.disabled = true;
            saveBtn.textContent = "Saving...";

            submitAvailability(meetCode, participantName, pieces.join(","))
                .then(function () {
                    showStatusMessage("✅ Availability saved successfully!", "success");
                    // Optional: Reset button text
                    saveBtn.textContent = "Save Availability";
                    saveBtn.disabled = false;
                })
                .catch(function (err) {
                    console.error("Failed to save availability:", err);
                    showStatusMessage("❌ Could not save. Try again.", "error");
                    saveBtn.textContent = "Save Availability";
                    saveBtn.disabled = false;
                });
        });
    }
    /* =============================
       RENDER AVAILABILITY GRID
       ============================= */
    function renderAvailabilityGrid(container, days, startHour, endHour) {
        container.innerHTML = "";

        var inner = document.createElement("div");
        inner.className = "availability-grid-inner";
        inner.style.gridTemplateColumns = "120px repeat(" + days.length + ", minmax(0, 1fr))";

        var headerRow = document.createElement("div");
        headerRow.className = "avail-row header-row";

        var timeHeader = document.createElement("div");
        timeHeader.className = "avail-cell time-header";
        timeHeader.textContent = "";
        headerRow.appendChild(timeHeader);

        days.forEach(function (day) {
            var dayCell = document.createElement("div");
            dayCell.className = "avail-cell day-header";
            dayCell.textContent = day;
            headerRow.appendChild(dayCell);
        });

        inner.appendChild(headerRow);

        for (var h = startHour; h < endHour; h++) {
            var row = document.createElement("div");
            row.className = "avail-row";

            var timeLabel = document.createElement("div");
            timeLabel.className = "avail-cell time-label";
            timeLabel.textContent = formatHour(h);
            row.appendChild(timeLabel);

            days.forEach(function (day) {
                var cell = document.createElement("div");
                cell.className = "avail-cell";

                var btn = document.createElement("button");
                btn.type = "button";
                btn.className = "avail-slot";
                btn.dataset.day = day;
                btn.dataset.hour = String(h);
                btn.setAttribute("aria-pressed", "false");

                var innerSlot = document.createElement("div");
                innerSlot.className = "avail-slot-inner";

                btn.appendChild(innerSlot);
                cell.appendChild(btn);
                row.appendChild(cell);
            });

            inner.appendChild(row);
        }

        container.appendChild(inner);
    }

    /* SLOT CLICK LOGIC */
    function wireSlotEvents(container, summaryTextEl) {
        container.addEventListener("click", function (e) {
            var slot = e.target.closest(".avail-slot");
            if (!slot) return;

            var nowSelected = !slot.classList.contains("is-selected");
            toggleSlot(slot, nowSelected);
            updateSummary(container, summaryTextEl);
        });
    }

    function toggleSlot(slot, shouldSelect) {
        if (shouldSelect) {
            slot.classList.add("is-selected");
            slot.setAttribute("aria-pressed", "true");
        } else {
            slot.classList.remove("is-selected");
            slot.setAttribute("aria-pressed", "false");
        }
    }

    /* SUMMARY COUNTER */
    function updateSummary(container, summaryTextEl) {
        var count = container.querySelectorAll(".avail-slot.is-selected").length;

        if (summaryTextEl) {
            if (count === 0) summaryTextEl.textContent = "0 slots selected.";
            else if (count === 1) summaryTextEl.textContent = "1 slot selected.";
            else summaryTextEl.textContent = count + " slots selected.";
        }

        updatePopularityMessage(container);
    }

    /* POPULAR / BEST TIME SUGGESTION (based on this user's selection) */
    function updatePopularityMessage(container) {
        var msgEl = document.getElementById("popularity_message");
        if (!msgEl) return;

        var selectedSlots = container.querySelectorAll(".avail-slot.is-selected");

        if (!selectedSlots.length) {
            msgEl.textContent = "Select some slots to see a suggested time range.";
            return;
        }

        var byDay = {}; // { Mon: [8,9], Tue: [14,15], ... }

        selectedSlots.forEach(function (slot) {
            var day = slot.dataset.day;
            var hour = parseInt(slot.dataset.hour, 10);
            if (!byDay[day]) byDay[day] = [];
            if (!byDay[day].includes(hour)) byDay[day].push(hour);
        });

        var bestDay = null;
        var bestCount = 0;

        Object.keys(byDay).forEach(function (day) {
            var count = byDay[day].length;
            if (count > bestCount) {
                bestCount = count;
                bestDay = day;
            }
        });

        if (!bestDay) {
            msgEl.textContent = "Select some slots to see a suggested time range.";
            return;
        }

        var hours = byDay[bestDay].slice().sort(function (a, b) { return a - b; });
        var startHour = hours[0];
        var endHourExclusive = hours[hours.length - 1] + 1;

        var startLabel = formatHour(startHour);
        var endLabel   = formatHour(endHourExclusive);

        msgEl.textContent =
            "Best time: " +
            bestDay +
            ", " +
            startLabel +
            " – " +
            endLabel +
            " based on your selected availability.";
    }

    /* URL PARAM HELPER */
    function getMeetCodeFromUrl() {
        var params = new URLSearchParams(window.location.search);
        return params.get("meet");
    }

    /* BACKEND: CREATE MEETING */
    async function createMeetingOnBackend(config) {
        var body = new URLSearchParams();
        body.append("title", config.title);
        body.append("start_hour", String(config.startHour));
        body.append("end_hour", String(config.endHour));
        body.append("days", config.days.join(","));

        var resp = await fetch("../group/create", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: body.toString()
        });

        if (!resp.ok) {
            throw new Error("HTTP " + resp.status);
        }

        var data = await resp.json();
        var code = data.code;

        // Update URL so user can share the link
        var url = new URL(window.location.href);
        url.searchParams.set("meet", code);
        window.history.replaceState({}, "", url.toString());

        return code;
    }

    /* BACKEND: SUBMIT AVAILABILITY */
    function submitAvailability(code, name, slotsStr) {
        var body = new URLSearchParams();
        body.append("code", code);
        body.append("name", name);
        body.append("slots", slotsStr);

        return fetch("../group/availability", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: body.toString()
        }).then(function (resp) {
            if (!resp.ok) {
                throw new Error("HTTP " + resp.status);
            }
            return resp.json();
        });
    }

    /* BACKEND: LOAD MEETING CONFIG & BUILD GRID */
    function loadMeetingFromBackend(code, container, summaryTextEl, titleInputEl) {
        fetch("../group/get?code=" + encodeURIComponent(code))
            .then(function (resp) {
                if (!resp.ok) {
                    throw new Error("HTTP " + resp.status);
                }
                return resp.json();
            })
            .then(function (data) {
                // Apply config to form
                if (titleInputEl) titleInputEl.value = data.title || "";

                var startSel = document.getElementById("start_hour");
                var endSel   = document.getElementById("end_hour");

                if (startSel) startSel.value = String(data.start_hour);
                if (endSel)   endSel.value   = String(data.end_hour);

                var daysArray = (data.days || "").split(",").filter(function (d) { return d; });

                var dayCheckboxes = document.querySelectorAll(".days-checkboxes input[type='checkbox']");
                dayCheckboxes.forEach(function (cb) {
                    cb.checked = daysArray.indexOf(cb.value) !== -1;
                });

                // Build grid using backend config
                renderAvailabilityGrid(container, daysArray, data.start_hour, data.end_hour);
                wireSlotEvents(container, summaryTextEl);
                updateSummary(container, summaryTextEl);

                // TODO later: use data.slots (group counts) to color popular slots
            })
            .catch(function (err) {
                console.error("Failed to load meeting:", err);
            });
    }

    /* HOUR FORMATTER */
    function formatHour(h) {
        var suffix = h >= 12 ? "PM" : "AM";
        var hour12 = ((h + 11) % 12) + 1;
        return hour12 + ":00 " + suffix;
    }
/* HELPER: SHOW STATUS MESSAGE ON PAGE */
    function showStatusMessage(message, type) {
        // 1. Remove any existing message so they don't stack
        var existingMsg = document.getElementById("status_msg");
        if (existingMsg) existingMsg.remove();

        // 2. Create the element
        var msgEl = document.createElement("div");
        msgEl.id = "status_msg";
        msgEl.textContent = message;
        
        // 3. Style it (You can move this to CSS later if you want)
        msgEl.style.marginTop = "15px";
        msgEl.style.padding = "10px";
        msgEl.style.borderRadius = "5px";
        msgEl.style.fontWeight = "600";
        msgEl.style.textAlign = "center";
        
        if (type === "success") {
            msgEl.style.backgroundColor = "#d4edda"; // Light green
            msgEl.style.color = "#155724";         // Dark green
            msgEl.style.border = "1px solid #c3e6cb";
        } else {
            msgEl.style.backgroundColor = "#f8d7da"; // Light red
            msgEl.style.color = "#721c24";         // Dark red
            msgEl.style.border = "1px solid #f5c6cb";
        }

        // 4. Insert it after the Save button
        var saveBtn = document.getElementById("save_availability");
        if (saveBtn && saveBtn.parentNode) {
            saveBtn.parentNode.insertBefore(msgEl, saveBtn.nextSibling);
        }

        // 5. Auto-remove after 3 seconds
        setTimeout(function() {
            if (msgEl.parentNode) msgEl.parentNode.removeChild(msgEl);
        }, 3000);
    }
}
