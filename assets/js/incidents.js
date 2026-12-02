/**
 * Measures / Explore / Incidents
 * Illustrative list for reviewing error grouping, a 10-row selection cap,
 * group exclusion, and the incident details panel.
 */
(function () {
  var root = document.querySelector(".app-layout");
  if (!root || !document.getElementById("incident-rows")) return;

  var labels = {
    m503: "HTTP 503 on /api/meter-reading",
    mtimeout: "Connection timeout after 30s",
    melement: "Element not found: #submit-reading",
    massert: "Assertion failed: response time above 8000 ms",
    m500: "HTTP 500 on /login"
  };

  var incidents = [
    { id: "i1", opened: "01/11/2026 23:50", closed: "01/11/2026 23:55", duration: "5 minutes", scenario: "Brightwell-J01-MeterReading", application: "IP-LABEL", messages: ["m503", "m503", "m503"] },
    { id: "i2", opened: "01/11/2026 23:32", closed: "01/11/2026 23:48", duration: "16 minutes", scenario: "sc1", application: "amel application auto 846", messages: ["melement", "melement", "m500", "massert", "mtimeout"] },
    { id: "i3", opened: "01/11/2026 23:00", closed: "01/11/2026 23:16", duration: "16 minutes", scenario: "sc1", application: "amel application auto 846", messages: ["m503", "mtimeout", "melement", "massert", "m500"] },
    { id: "i4", opened: "01/11/2026 22:36", closed: "01/11/2026 22:46", duration: "10 minutes", scenario: "sc1", application: "amel application auto 846", messages: ["massert"] },
    { id: "i5", opened: "01/11/2026 22:36", closed: "01/11/2026 22:40", duration: "4 minutes", scenario: "Brightwell-J01-MeterReading", application: "IP-LABEL", messages: ["mtimeout"] },
    { id: "i6", opened: "01/11/2026 22:06", closed: "01/11/2026 22:15", duration: "10 minutes", scenario: "sc1", application: "amel application auto 846", messages: ["m500"] },
    { id: "i7", opened: "01/11/2026 21:35", closed: "01/11/2026 21:47", duration: "12 minutes", scenario: "sc1", application: "amel application auto 846", messages: ["melement"] },
    { id: "i8", opened: "01/11/2026 21:02", closed: "01/11/2026 21:16", duration: "14 minutes", scenario: "sc1", application: "amel application auto 846", messages: ["massert", "melement"] },
    { id: "i9", opened: "01/11/2026 21:05", closed: "01/11/2026 21:10", duration: "5 minutes", scenario: "Brightwell-J01-MeterReading", application: "IP-LABEL", messages: ["m503"] },
    { id: "i10", opened: "01/11/2026 20:50", closed: "01/11/2026 20:55", duration: "6 minutes", scenario: "Brightwell-J01-MeterReading", application: "IP-LABEL", messages: ["mtimeout"] },
    { id: "i11", opened: "01/11/2026 20:35", closed: "01/11/2026 20:47", duration: "12 minutes", scenario: "sc1", application: "amel application auto 846", messages: ["m500"] },
    { id: "i12", opened: "01/11/2026 20:21", closed: "01/11/2026 20:25", duration: "5 minutes", scenario: "Brightwell-J01-MeterReading", application: "IP-LABEL", messages: ["m503", "mtimeout"] },
    { id: "i13", opened: "01/11/2026 20:06", closed: "01/11/2026 20:17", duration: "11 minutes", scenario: "sc1", application: "amel application auto 846", messages: ["massert"] }
  ];

  var MAX = 10;
  var selected = {};
  var excluded = {};
  var expanded = {};
  var openMenu = null;
  var excluding = false;
  var detailId = null;

  var scenario = document.getElementById("filter-scenario");
  var query = document.getElementById("error-query");
  var searchField = document.getElementById("error-search");
  var errorToggle = document.getElementById("error-toggle");
  var rowsEl = document.getElementById("incident-rows");
  var resultEl = document.getElementById("incident-count");
  var selectAll = document.getElementById("select-all");
  var limitNote = document.getElementById("limit-note");
  var actionsBtn = document.getElementById("actions-btn");
  var actionsMenu = document.getElementById("actions-menu");
  var actChoice = document.getElementById("act-choice");
  var actForm = document.getElementById("act-form");
  var overlay = document.getElementById("modal-overlay");
  var panel = document.getElementById("slide-panel");
  var panelTitle = document.getElementById("panel-title");
  var panelBody = document.getElementById("panel-body");

  function escapeHtml(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function texts(item) {
    return item.messages.map(function (id) { return labels[id]; });
  }

  function grouped(item) {
    var order = [];
    var counts = {};
    item.messages.forEach(function (id) {
      if (!counts[id]) {
        counts[id] = 0;
        order.push(id);
      }
      counts[id] += 1;
    });
    return order.map(function (id) {
      return { label: labels[id], count: counts[id] };
    });
  }

  function messageHtml(group) {
    var prefix = group.count > 1 ? '<span class="incidents-count">(' + group.count + ")</span> " : "";
    return '<span class="incidents-msg">' + prefix + escapeHtml(group.label) + "</span>";
  }

  function fragment() {
    return query.value.trim().toLowerCase();
  }

  function matches(item) {
    if (scenario.value !== "all" && item.scenario !== scenario.value) return false;
    var part = fragment();
    if (!part) return true;
    return texts(item).some(function (text) { return text.toLowerCase().indexOf(part) !== -1; });
  }

  function shown() {
    return incidents.filter(matches);
  }

  function pickedCount(list) {
    return list.filter(function (item) { return selected[item.id]; }).length;
  }

  function countLabel(n, singular, plural) {
    return n + " " + (n === 1 ? singular : plural);
  }

  function findIncident(id) {
    for (var i = 0; i < incidents.length; i++) {
      if (incidents[i].id === id) return incidents[i];
    }
    return null;
  }

  function selectionTargets(rowId) {
    var picked = shown().filter(function (item) { return selected[item.id]; });
    if (picked.length > 1 && selected[rowId]) return picked;
    var one = findIncident(rowId);
    return one ? [one] : [];
  }

  function closeRowMenu() {
    openMenu = null;
    excluding = false;
  }

  function closeActions() {
    actionsMenu.classList.remove("open");
    actForm.classList.add("hidden");
    actChoice.hidden = false;
    actionsBtn.setAttribute("aria-expanded", "false");
    document.getElementById("act-error").hidden = true;
  }

  function closeDetail() {
    detailId = null;
    panel.classList.remove("open");
    overlay.classList.remove("open");
    document.documentElement.classList.remove("slide-panel-open");
    panel.setAttribute("aria-hidden", "true");
  }

  function rowHtml(item) {
    var checked = !!selected[item.id];
    var atCap = pickedCount(shown()) >= MAX;
    var mark = excluded[item.id];
    var groups = grouped(item);
    var showAll = !!expanded[item.id] || !!fragment();
    var visibleGroups = showAll ? groups : groups.slice(0, 2);
    var errors = visibleGroups.map(messageHtml).join("");
    if (!fragment() && groups.length > 2) {
      var rest = groups.length - 2;
      errors += '<button type="button" class="incidents-more" data-more="' + item.id + '" aria-expanded="' + (showAll ? "true" : "false") + '">' + (showAll ? "Show less" : "+ " + rest + " more") + "</button>";
    }
    var excludedLine = mark ? '<span class="incidents-excluded">Data excluded ' + escapeHtml(mark.from) + " – " + escapeHtml(mark.to) + "</span>" : "";
    var menuOpen = openMenu === item.id;
    var targets = selectionTargets(item.id);
    var excludeLabel = targets.length > 1 ? "Exclude data (" + countLabel(targets.length, "incident", "incidents") + ")" : "Exclude data";
    var menuBody = excluding && menuOpen
      ? '<form class="incidents-exclude" onsubmit="return false;">' +
          '<label class="form-label" for="ex-from">From</label><input class="form-input" id="ex-from" type="text" value="06/10/2026 00:00" autocomplete="off">' +
          '<label class="form-label" for="ex-to">To</label><input class="form-input" id="ex-to" type="text" value="01/11/2026 23:59" autocomplete="off">' +
          '<p class="form-error" id="ex-error" hidden>Enter a start and an end.</p>' +
          '<div class="incidents-exclude-actions"><button type="button" class="btn btn-primary" id="ex-apply">Exclude</button><button type="button" class="btn btn-outline" id="ex-cancel">Cancel</button></div>' +
        "</form>"
      : '<button type="button" class="dropdown-item" data-start-exclude="' + item.id + '">' + excludeLabel + "</button>";
    return '<tr class="' + (checked ? "is-selected" : "") + '">' +
      '<td class="incidents-check"><input type="checkbox" data-pick="' + item.id + '"' + (checked ? " checked" : "") + (atCap && !checked ? " disabled" : "") + ' aria-label="Select incident opened ' + escapeHtml(item.opened) + '"></td>' +
      "<td>" + escapeHtml(item.opened) + "</td>" +
      "<td>" + escapeHtml(item.closed) + "</td>" +
      "<td>" + escapeHtml(item.duration) + "</td>" +
      "<td>" + escapeHtml(item.scenario) + "</td>" +
      "<td>" + escapeHtml(item.application) + "</td>" +
      "<td>" + errors + excludedLine + "</td>" +
      '<td class="incidents-details-col"><button type="button" class="btn btn-primary incidents-details" data-details="' + item.id + '">' +
        '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.4 8c2-3.2 4.2-4.6 6.6-4.6S12.6 4.8 14.6 8c-2 3.2-4.2 4.6-6.6 4.6S3.4 11.2 1.4 8z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/></svg>' +
        "Details</button></td>" +
      '<td class="incidents-row-menu"><button type="button" class="btn-icon" data-kebab="' + item.id + '" aria-expanded="' + (menuOpen ? "true" : "false") + '" aria-label="Incident actions">⋮</button>' +
      '<div class="dropdown-menu incidents-menu' + (menuOpen ? " open" : "") + '">' + menuBody + "</div></td></tr>";
  }

  function render() {
    var list = shown();
    var visible = {};
    list.forEach(function (item) { visible[item.id] = true; });
    Object.keys(selected).forEach(function (id) { if (!visible[id]) delete selected[id]; });
    if (openMenu && !visible[openMenu]) closeRowMenu();
    if (detailId && !visible[detailId]) closeDetail();
    if (list.length === 0) {
      resultEl.textContent = fragment() ? "No incidents contain this error text." : "No incidents for this scenario in this period.";
      rowsEl.innerHTML = '<tr><td colspan="9">' + (fragment() ? "No incidents contain this part of the error text. Clear the error filter." : "No incidents for this scenario in this period. Choose another scenario.") + "</td></tr>";
    } else {
      var summary = countLabel(list.length, "incident", "incidents");
      if (fragment()) summary += ". Error contains “" + query.value.trim() + "”.";
      resultEl.textContent = summary;
      rowsEl.innerHTML = list.map(rowHtml).join("");
    }
    var picked = pickedCount(list);
    selectAll.checked = list.length > 0 && picked === list.length;
    selectAll.indeterminate = picked > 0 && picked < list.length;
    selectAll.disabled = list.length === 0;
    if (list.length > MAX && picked >= MAX) {
      limitNote.hidden = false;
      limitNote.textContent = MAX + " incidents selected. Exclude this group, then select the next ones.";
    } else if (list.length > MAX) {
      limitNote.hidden = false;
      limitNote.textContent = "You can select " + MAX + " incidents at a time.";
    } else {
      limitNote.hidden = true;
      limitNote.textContent = "";
    }
    errorToggle.classList.toggle("is-on", !searchField.hidden || fragment() !== "");
    actionsBtn.disabled = picked === 0;
    actChoice.textContent = picked > 1 ? "Exclude data (" + countLabel(picked, "incident", "incidents") + ")" : "Exclude data";
    if (picked === 0) closeActions();
  }

  function applyExclusion(ids, from, to) {
    ids.forEach(function (id) { excluded[id] = { from: from, to: to }; });
    ids.forEach(function (id) { delete selected[id]; });
  }

  function fillPanel(item) {
    var account = item.application === "IP-LABEL" ? "IP-LABEL" : "amel";
    var triggers = grouped(item).map(function (group) {
      var label = (group.count > 1 ? "(" + group.count + ") " : "") + group.label;
      return '<li class="incidents-event"><span class="incidents-mark incidents-mark--fail" aria-hidden="true">×</span><span><strong>' + escapeHtml(label) + "</strong><span>" + escapeHtml(item.opened) + "</span></span></li>";
    }).join("");
    panelTitle.textContent = item.scenario;
    panelBody.innerHTML =
      '<div class="incidents-facts">' +
        "<div><span class=\"form-label\">Opened</span><strong>" + escapeHtml(item.opened) + "</strong></div>" +
        "<div><span class=\"form-label\">Closed</span><strong>" + escapeHtml(item.closed) + "</strong></div>" +
        "<div><span class=\"form-label\">Duration</span><strong>" + escapeHtml(item.duration) + "</strong></div>" +
      "</div>" +
      '<h3 class="form-label">Triggering events</h3><ul class="incidents-events">' + triggers + "</ul>" +
      '<h3 class="form-label">Incident end event</h3><ul class="incidents-events"><li class="incidents-event"><span class="incidents-mark incidents-mark--ok" aria-hidden="true">✓</span><span><strong>' + escapeHtml(item.scenario) + "</strong><span>" + escapeHtml(item.closed) + "</span></span></li></ul>" +
      '<div class="incidents-see-test"><button type="button" class="btn btn-outline">See test details</button></div>' +
      '<div class="incidents-facts incidents-facts--pair">' +
        "<div><span class=\"form-label\">Account</span><strong>" + escapeHtml(account) + "</strong></div>" +
        "<div><span class=\"form-label\">Application</span><strong>" + escapeHtml(item.application) + "</strong></div>" +
      "</div>" +
      '<div class="incidents-alert"><span class="incidents-badge incidents-badge--ok">Resolved</span><span>Alert on ' + escapeHtml(item.closed) + "</span></div>" +
      '<div class="incidents-alert"><span class="incidents-badge incidents-badge--bad">Triggered</span><span>Alert on ' + escapeHtml(item.opened) + "</span></div>" +
      '<section class="incidents-error-block"><h3 class="form-label">Errors</h3><div class="incidents-error-list">' + grouped(item).map(messageHtml).join("") + "</div></section>" +
      '<div class="incidents-comment"><span class="form-label">Comment</span><button type="button" class="btn btn-primary incidents-details" id="comment-add">Add</button></div>' +
      '<label class="incidents-comment-box" id="comment-box" hidden>Comment<textarea class="form-input" id="comment-text" rows="3"></textarea></label>';
  }

  function openDetail(id) {
    var item = findIncident(id);
    if (!item) return;
    closeRowMenu();
    closeActions();
    detailId = id;
    fillPanel(item);
    overlay.classList.add("open");
    panel.classList.add("open");
    document.documentElement.classList.add("slide-panel-open");
    panel.setAttribute("aria-hidden", "false");
    document.getElementById("panel-close").focus();
    render();
  }

  function setSearch(open) {
    searchField.hidden = !open;
    errorToggle.setAttribute("aria-expanded", open ? "true" : "false");
    errorToggle.classList.toggle("is-on", open || fragment() !== "");
    if (open) query.focus();
  }

  document.addEventListener("input", function (event) {
    if (event.target === query) render();
  });

  document.addEventListener("change", function (event) {
    if (event.target === scenario) {
      render();
      return;
    }
    if (event.target === selectAll) {
      var list = shown();
      var picked = pickedCount(list);
      var cap = Math.min(MAX, list.length);
      if (picked >= cap && picked > 0) {
        list.forEach(function (item) { delete selected[item.id]; });
      } else {
        list.forEach(function (item) {
          if (pickedCount(list) >= MAX) return;
          selected[item.id] = true;
        });
      }
      render();
      return;
    }
    if (event.target.matches("[data-pick]")) {
      var id = event.target.getAttribute("data-pick");
      if (event.target.checked) {
        if (pickedCount(shown()) >= MAX) event.target.checked = false;
        else selected[id] = true;
      } else {
        delete selected[id];
      }
      render();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (panel.classList.contains("open")) { closeDetail(); return; }
    if (!searchField.hidden) setSearch(false);
    closeActions();
    if (openMenu) { closeRowMenu(); render(); }
  });

  document.addEventListener("click", function (event) {
    if (event.target.closest("#panel-close") || event.target.id === "panel-done" || event.target.id === "modal-overlay") {
      closeDetail();
      return;
    }
    if (event.target.id === "comment-add") {
      event.target.hidden = true;
      var box = document.getElementById("comment-box");
      box.hidden = false;
      document.getElementById("comment-text").focus();
      return;
    }
    var moreBtn = event.target.closest("[data-more]");
    if (moreBtn) {
      var moreId = moreBtn.getAttribute("data-more");
      if (expanded[moreId]) delete expanded[moreId];
      else expanded[moreId] = true;
      render();
      return;
    }
    var detailBtn = event.target.closest("[data-details]");
    if (detailBtn) {
      openDetail(detailBtn.getAttribute("data-details"));
      return;
    }
    if (event.target.closest("#error-toggle")) {
      setSearch(searchField.hidden);
      return;
    }
    if (event.target.closest("#actions-btn")) {
      if (actionsBtn.disabled) return;
      var opening = !actionsMenu.classList.contains("open");
      if (!opening) closeActions();
      else {
        actForm.classList.add("hidden");
        actChoice.hidden = false;
        actionsMenu.classList.add("open");
        actionsBtn.setAttribute("aria-expanded", "true");
      }
      return;
    }
    if (event.target === actChoice) {
      actChoice.hidden = true;
      actForm.classList.remove("hidden");
      document.getElementById("act-from").focus();
      return;
    }
    if (event.target.id === "act-cancel") {
      actForm.classList.add("hidden");
      actChoice.hidden = false;
      document.getElementById("act-error").hidden = true;
      return;
    }
    if (event.target.id === "act-apply") {
      var from = document.getElementById("act-from").value.replace(/\s+/g, " ").trim();
      var to = document.getElementById("act-to").value.replace(/\s+/g, " ").trim();
      if (!from || !to) {
        document.getElementById("act-error").hidden = false;
        return;
      }
      applyExclusion(shown().filter(function (item) { return selected[item.id]; }).map(function (item) { return item.id; }), from, to);
      closeActions();
      render();
      return;
    }
    var kebab = event.target.closest("[data-kebab]");
    if (kebab) {
      var kebabId = kebab.getAttribute("data-kebab");
      if (openMenu === kebabId && !excluding) closeRowMenu();
      else { openMenu = kebabId; excluding = false; }
      closeActions();
      render();
      return;
    }
    var start = event.target.closest("[data-start-exclude]");
    if (start) {
      openMenu = start.getAttribute("data-start-exclude");
      excluding = true;
      render();
      var fromInput = document.getElementById("ex-from");
      if (fromInput) fromInput.focus();
      return;
    }
    if (event.target.id === "ex-cancel") {
      excluding = false;
      render();
      return;
    }
    if (event.target.id === "ex-apply") {
      var rowFrom = document.getElementById("ex-from").value.replace(/\s+/g, " ").trim();
      var rowTo = document.getElementById("ex-to").value.replace(/\s+/g, " ").trim();
      if (!rowFrom || !rowTo) {
        document.getElementById("ex-error").hidden = false;
        return;
      }
      applyExclusion(selectionTargets(openMenu).map(function (item) { return item.id; }), rowFrom, rowTo);
      closeRowMenu();
      render();
      return;
    }
    if (!event.target.closest(".incidents-actions") && !event.target.closest(".incidents-row-menu")) {
      var hadMenu = !!openMenu || actionsMenu.classList.contains("open");
      closeActions();
      if (openMenu) {
        closeRowMenu();
        render();
      } else if (hadMenu) {
        render();
      }
    }
  });

  render();
})();
