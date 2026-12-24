(function () {
  "use strict";

  var STORE_KEY = "workout-data-v1";
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var DAY3 = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  var DAYFULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  // ---------- storage ----------
  function emptyData() { return { weights: {}, reps: {}, checks: {}, settings: { fourthPeriods: [] } }; }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return emptyData();
      var d = JSON.parse(raw);
      d.weights = d.weights || {};
      d.reps = d.reps || {};
      d.checks = d.checks || {};
      d.settings = d.settings || {};
      d.settings.fourthPeriods = d.settings.fourthPeriods || [];
      return d;
    } catch (e) { return emptyData(); }
  }
  var data = load();
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { /* storage full or blocked */ }
  }

  // ---------- dates ----------
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function keyOf(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function fromKey(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function mondayOf(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var dow = (x.getDay() + 6) % 7; // Monday = 0
    x.setDate(x.getDate() - dow);
    return x;
  }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }

  var thisMonday = keyOf(mondayOf(new Date()));
  var viewWeek = thisMonday;

  // ---------- fourth sets ----------
  function fourthOn(week) {
    var ps = data.settings.fourthPeriods;
    for (var i = 0; i < ps.length; i++) {
      if (ps[i].from <= week && (!ps[i].to || week < ps[i].to)) return true;
    }
    return false;
  }
  function fourthToggleState() {
    var ps = data.settings.fourthPeriods;
    return ps.length > 0 && !ps[ps.length - 1].to;
  }
  function setFourth(on) {
    var ps = data.settings.fourthPeriods;
    var open = fourthToggleState();
    if (on && !open) {
      // if a period closed this same week, just reopen it
      if (ps.length && ps[ps.length - 1].to === thisMonday) ps[ps.length - 1].to = null;
      else ps.push({ from: thisMonday, to: null });
    } else if (!on && open) {
      var last = ps[ps.length - 1];
      if (last.from === thisMonday) ps.pop(); else last.to = thisMonday;
    }
    save();
  }

  // ---------- weights ----------
  function wKey(week, dayId, exId) { return week + "|" + dayId + "|" + exId; }
  function priorValue(map, week, dayId, exId) {
    var suffix = "|" + dayId + "|" + exId, best = null, bestWeek = "";
    for (var k in map) {
      if (k.slice(-suffix.length) === suffix) {
        var wk = k.slice(0, 10);
        if (wk < week && wk > bestWeek && map[k] !== "") { bestWeek = wk; best = map[k]; }
      }
    }
    return best;
  }
  function priorWeight(week, dayId, exId) { return priorValue(data.weights, week, dayId, exId); }
  function cKey(week, dayId, itemId) { return week + "|" + dayId + "|" + itemId; }

  // ---------- render ----------
  var app = document.getElementById("days");
  var titleEl = document.getElementById("weekTitle");
  var todayBtn = document.getElementById("todayBtn");

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function checkbox(checked, label, onChange) {
    var b = el("button", "check" + (checked ? " on" : ""));
    b.type = "button";
    b.setAttribute("role", "checkbox");
    b.setAttribute("aria-checked", checked ? "true" : "false");
    b.setAttribute("aria-label", label);
    b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.addEventListener("click", function () {
      var now = b.getAttribute("aria-checked") !== "true";
      b.setAttribute("aria-checked", now ? "true" : "false");
      b.classList.toggle("on", now);
      onChange(now);
    });
    return b;
  }

  function checklistGroup(title, items, week, dayId, onAny) {
    var g = el("div", "group");
    if (title) g.appendChild(el("div", "group-title", title));
    items.forEach(function (it) {
      var row = el("div", "todo");
      var k = cKey(week, dayId, it.id);
      var cb = checkbox(!!data.checks[k], it.text, function (on) {
        if (on) data.checks[k] = true; else delete data.checks[k];
        row.classList.toggle("done", on);
        save(); onAny();
      });
      row.appendChild(cb);
      row.appendChild(el("span", "todo-text", it.text));
      if (data.checks[k]) row.classList.add("done");
      g.appendChild(row);
    });
    return g;
  }

  function section(title, extra) {
    var s = el("div", "section");
    var h = el("div", "section-title", title);
    if (extra) h.appendChild(el("span", "section-extra", extra));
    s.appendChild(h);
    return s;
  }

  // A checklist section that folds away once everything in it is checked.
  function checklistSection(title, extra, groups, week, dayId) {
    var s = el("div", "section foldable");
    var h = el("button", "section-title fold-head");
    h.type = "button";
    var left = el("span", "fold-left");
    left.appendChild(el("span", "chev", ""));
    left.appendChild(document.createTextNode(title));
    h.appendChild(left);
    var count = el("span", "section-extra");
    h.appendChild(count);
    s.appendChild(h);
    var body = el("div", "fold-body");
    s.appendChild(body);
    var all = [];
    groups.forEach(function (g) { all = all.concat(g.items); });
    function refresh(auto) {
      var done = all.filter(function (it) { return data.checks[cKey(week, dayId, it.id)]; }).length;
      count.textContent = (extra ? extra + " \u00b7 " : "") + done + "/" + all.length;
      if (auto) s.classList.toggle("collapsed", done === all.length);
    }
    groups.forEach(function (g) {
      body.appendChild(checklistGroup(g.title, g.items, week, dayId, function () { refresh(true); }));
    });
    h.addEventListener("click", function () { s.classList.toggle("collapsed"); });
    refresh(true);
    return s;
  }

  function renderDay(day, week) {
    var date = addDays(fromKey(week), day.dow);
    var dateLabel = DAY3[day.dow] + ", " + MON3[date.getMonth()] + " " + date.getDate();
    var isToday = keyOf(date) === keyOf(new Date());

    if (day.rest) {
      var r = el("div", "rest" + (isToday ? " today" : ""));
      r.appendChild(el("span", "rest-day", dateLabel));
      r.appendChild(el("span", "rest-label", "Rest"));
      return r;
    }

    var card = el("section", "card" + (day.optional ? " optional" : "") + (isToday ? " today" : ""));
    var head = el("div", "card-head");
    var left = el("div", "card-head-left");
    var top = el("div", "card-date", dateLabel);
    if (day.optional) top.appendChild(el("span", "badge", "Optional"));
    if (isToday) top.appendChild(el("span", "badge today-badge", "Today"));
    left.appendChild(top);
    left.appendChild(el("div", "card-name", day.name));
    left.appendChild(el("div", "card-rooms", day.rooms));
    head.appendChild(left);
    var prog = el("div", "progress");
    head.appendChild(prog);
    card.appendChild(head);

    if (day.optional && day.optionalNote) card.appendChild(el("div", "opt-note", day.optionalNote));

    function updateProgress() {
      var done = 0;
      day.exercises.forEach(function (ex) { if (data.checks[cKey(week, day.id, "ex-" + ex.id)]) done++; });
      prog.textContent = done + "/" + day.exercises.length;
      prog.classList.toggle("complete", done === day.exercises.length);
    }

    // Before you lift
    card.appendChild(checklistSection("Before you lift", null, [
      { title: "PT warm-up", items: PLAN.ptWarmup },
      { title: "Joint prep", items: PLAN.jointPrep },
      { title: null, items: [PLAN.warmupSets] }
    ], week, day.id));

    // Workout
    var wo = section("Workout");
    var four = fourthOn(week);
    day.exercises.forEach(function (ex, i) {
      var row = el("div", "ex");
      var ck = cKey(week, day.id, "ex-" + ex.id);
      var wk = wKey(week, day.id, ex.id);

      row.appendChild(el("div", "ex-num", String(i + 1)));

      var mid = el("div", "ex-main");
      mid.appendChild(el("div", "ex-name", ex.name));
      var sets = (ex.plus && four) ? 4 : ex.sets;
      var meta = el("div", "ex-meta");
      meta.appendChild(el("span", "room " + (ex.room === "Machine room" ? "room-m" : "room-w"), ex.room === "Machine room" ? "Machine" : "Weights"));
      meta.appendChild(el("span", "sets", sets + " \u00d7 " + ex.reps));
      mid.appendChild(meta);
      mid.appendChild(el("div", "ex-note", ex.note));
      row.appendChild(mid);

      // weight and reps boxes, each prefilled from the last week you logged this exercise
      function numBox(mapName, label, unit, mode) {
        var map = data[mapName];
        var wrap = el("label", "num-wrap");
        var input = el("input", "num");
        input.type = "text";
        input.setAttribute("inputmode", mode);
        input.setAttribute("aria-label", ex.name + " " + label);
        input.setAttribute("autocomplete", "off");
        var saved = map[wk];
        if (saved != null && saved !== "") input.value = saved;
        else {
          var prior = priorValue(map, week, day.id, ex.id);
          if (prior != null) { input.value = prior; input.classList.add("prefill"); }
        }
        input.addEventListener("focus", function () { input.select(); });
        input.addEventListener("input", function () {
          var v = input.value.replace(mode === "numeric" ? /[^0-9]/g : /[^0-9.]/g, "");
          if (v !== input.value) input.value = v;
          if (v === "") delete map[wk]; else map[wk] = v;
          input.classList.remove("prefill");
          save();
        });
        wrap.appendChild(input);
        wrap.appendChild(el("span", "num-unit", unit));
        return { wrap: wrap, input: input, map: map };
      }
      var wBox = numBox("weights", "weight in pounds", "lb", "decimal");
      var rBox = numBox("reps", "reps", "reps", "numeric");
      var inputs = el("div", "nums");
      inputs.appendChild(wBox.wrap);
      inputs.appendChild(rBox.wrap);
      row.appendChild(inputs);

      var cb = checkbox(!!data.checks[ck], "Done: " + ex.name, function (on) {
        if (on) {
          data.checks[ck] = true;
          [wBox, rBox].forEach(function (b) {
            if ((b.map[wk] == null || b.map[wk] === "") && b.input.value !== "") {
              b.map[wk] = b.input.value;
              b.input.classList.remove("prefill");
            }
          });
        } else delete data.checks[ck];
        row.classList.toggle("done", on);
        save(); updateProgress();
      });
      row.appendChild(cb);
      if (data.checks[ck]) row.classList.add("done");
      wo.appendChild(row);
    });
    card.appendChild(wo);

    // Cool-down
    var cd = checklistSection("Cool-down", null, [{ title: null, items: PLAN.coolDown[day.cool] }], week, day.id);
    cd.querySelector(".fold-body").insertBefore(el("div", "hold-note", PLAN.coolDown.holdNote), cd.querySelector(".fold-body").firstChild);
    card.appendChild(cd);

    updateProgress();
    return card;
  }

  function weekTitle(week) {
    var d = fromKey(week);
    var t = "Week of Monday, " + MONTHS[d.getMonth()] + " " + d.getDate();
    if (d.getFullYear() !== new Date().getFullYear()) t += ", " + d.getFullYear();
    return t;
  }

  function render() {
    titleEl.textContent = weekTitle(viewWeek);
    todayBtn.hidden = viewWeek === thisMonday;
    app.innerHTML = "";
    PLAN.days.forEach(function (day) { app.appendChild(renderDay(day, viewWeek)); });
  }

  function shiftWeek(n) {
    viewWeek = keyOf(addDays(fromKey(viewWeek), 7 * n));
    render();
    window.scrollTo(0, 0);
  }

  document.getElementById("prevBtn").addEventListener("click", function () { shiftWeek(-1); });
  document.getElementById("nextBtn").addEventListener("click", function () { shiftWeek(1); });
  todayBtn.addEventListener("click", function () { viewWeek = thisMonday; render(); window.scrollTo(0, 0); });

  // swipe on header
  var header = document.querySelector(".top");
  var sx = null, sy = null;
  header.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  header.addEventListener("touchend", function (e) {
    if (sx == null) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) shiftWeek(dx < 0 ? 1 : -1);
    sx = sy = null;
  });

  // ---------- settings ----------
  var sheet = document.getElementById("settings");
  var fourthToggle = document.getElementById("fourthToggle");
  document.getElementById("gearBtn").addEventListener("click", function () {
    fourthToggle.checked = fourthToggleState();
    sheet.hidden = false;
  });
  document.getElementById("closeSettings").addEventListener("click", function () { sheet.hidden = true; render(); });
  sheet.addEventListener("click", function (e) { if (e.target === sheet) { sheet.hidden = true; render(); } });
  fourthToggle.addEventListener("change", function () { setFourth(fourthToggle.checked); });

  document.getElementById("exportBtn").addEventListener("click", function () {
    var json = JSON.stringify(data, null, 2);
    var name = "workout-backup-" + keyOf(new Date()) + ".json";
    var blob = new Blob([json], { type: "application/json" });
    try {
      var file = new File([blob], name, { type: "application/json" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: "Workout backup" }).catch(function () {});
        return;
      }
    } catch (e) { /* fall back to download */ }
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  var importFile = document.getElementById("importFile");
  document.getElementById("importBtn").addEventListener("click", function () { importFile.click(); });
  importFile.addEventListener("change", function () {
    var f = importFile.files && importFile.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var d = JSON.parse(reader.result);
        if (!d || typeof d !== "object" || !d.weights || !d.checks) throw new Error("bad");
        if (!confirm("Replace everything in the app with this backup?")) return;
        data = d;
        data.settings = data.settings || {};
        data.settings.fourthPeriods = data.settings.fourthPeriods || [];
        data.reps = data.reps || {};
        save();
        fourthToggle.checked = fourthToggleState();
        render();
        alert("Backup restored.");
      } catch (e) { alert("That file isn't a Workout backup."); }
      importFile.value = "";
    };
    reader.readAsText(f);
  });

  // refresh "this week" if the app stays open across midnight / reopened
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") {
      var m = keyOf(mondayOf(new Date()));
      if (m !== thisMonday) { var wasCurrent = viewWeek === thisMonday; thisMonday = m; if (wasCurrent) viewWeek = m; render(); }
    }
  });

  render();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("./sw.js").catch(function () {}); });
  }

  // expose for tests
  window.__workout = { priorWeight: priorWeight, fourthOn: fourthOn, setFourth: setFourth, mondayOf: mondayOf, keyOf: keyOf, weekTitle: weekTitle, data: function () { return data; } };
})();
