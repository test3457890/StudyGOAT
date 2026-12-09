(function (root) {
  "use strict";

  function mkCells(arr, marks, put) {
    return arr.map(function (v, k) {
      var t = put && put[k] !== undefined ? put[k] : v;
      return { t: String(t), s: (marks && marks[k]) || "plain", tag: "" };
    });
  }

  function hashProbe(o) {
    var m = o.size, key = o.key, table = o.table.map(function (x) { return x === null || x === undefined ? "" : String(x); });
    var mode = o.probe || "quadratic";
    var home = key % m;
    var q = Math.floor(key / m), r = key % m;
    var steps = [];
    var idx = [];
    for (var k = 0; k < m; k++) idx.push(String(k));
    function snap(say, marks, put, tags) {
      var cells = mkCells(table, marks, put);
      if (tags) Object.keys(tags).forEach(function (k2) { cells[k2].tag = tags[k2]; });
      steps.push({ say: say, rows: [{ label: "Table, slots 0 to " + (m - 1), idx: idx, cells: cells }] });
    }
    var jump = mode === "linear" ? "i" : "i squared";
    snap("Key " + key + ", table size " + m + ", home = key mod " + m + ". If a slot is taken, try home + " + jump + ", mod " + m + ".", {}, null);
    snap("Pack " + key + " into bags of " + m + ". " + q + " full bags use " + (q * m) + ". Leftover = " + r + ". Mod is the leftover, not a digit of " + key + ".", {}, null);
    var marks = {};
    marks[home] = "home";
    snap("Home slot = " + key + " mod " + m + " = " + home + ". Look at slot " + home + ".", Object.assign({}, marks), null, (function () { var t = {}; t[home] = "home"; return t; })());
    var tried = {};
    for (var i = 0; i < m; i++) {
      var step = mode === "linear" ? i : i * i;
      var slot = (home + step) % m;
      var mk = Object.assign({}, tried);
      var tg = {}; tg[slot] = "try";
      if (i > 0) {
        mk[slot] = "try";
        snap("Try i = " + i + ". Jump = " + step + ". Slot = (" + home + " + " + step + ") mod " + m + " = " + slot + ".", mk, null, tg);
      }
      if (table[slot] === "") {
        var mk2 = Object.assign({}, tried); mk2[slot] = "done";
        var pu = {}; pu[slot] = String(key);
        snap("Slot " + slot + " is empty. " + key + " goes in slot " + slot + ".", mk2, pu, tg);
        break;
      } else {
        tried[slot] = "bad";
        var tg2 = {}; tg2[slot] = "taken";
        snap("Slot " + slot + " holds " + table[slot] + ". Taken, so keep going.", Object.assign({}, tried), null, tg2);
      }
    }
    return { title: mode + " probing: where does " + key + " go?", steps: steps, answer: null };
  }

  function quickPartition(input) {
    var a = input.slice();
    var n = a.length, P = a[n - 1];
    var idx = a.map(function (_, k) { return String(k); });
    var steps = [];
    function snap(say, arr, i, j, pv, fin) {
      var cells = arr.map(function (v, k) {
        var s = "plain";
        if (k <= i) s = "small";
        else if (fin ? k > pv : (j === null ? k < n - 1 : k < j)) s = "big";
        if (k === j) s = "scan";
        if (k === pv) s = "pivot";
        var tag = "";
        if (k === i) tag += "i ";
        if (k === j) tag += "j";
        return { t: String(v), s: s, tag: tag.trim() };
      });
      steps.push({ say: say, rows: [{ label: "Array, pivot = last number (" + P + ")", idx: idx, cells: cells }] });
    }
    var i = -1;
    snap("Pivot is the last number, " + P + ". i marks the end of the small zone and starts at -1. j walks left to right.", a, -1, null, n - 1, false);
    for (var j = 0; j < n - 1; j++) {
      var v = a[j];
      if (v <= P) {
        i++;
        var t = a[i]; a[i] = a[j]; a[j] = t;
        snap(v + " is " + P + " or less. i moves to " + i + ". Swap arr[" + i + "] and arr[" + j + "]" + (i === j ? " (same spot)." : "."), a, i, j, n - 1, false);
      } else {
        snap(v + " is bigger than " + P + ". Leave it. Only j moves.", a, i, j, n - 1, false);
      }
    }
    snap("j reached the pivot. The first big number is at position " + (i + 1) + ".", a, i, null, n - 1, false);
    var b = a.slice();
    var t2 = b[i + 1]; b[i + 1] = b[n - 1]; b[n - 1] = t2;
    snap("Swap the pivot with arr[" + (i + 1) + "]. Pivot is now in its final spot.", b, i, null, i + 1, true);
    return { title: "Quick sort partition (pivot = last)", steps: steps, answer: b };
  }

  function mount(el, wt) {
    var s = 0;
    el.textContent = "";
    el.className = (el.className ? el.className + " " : "") + "wt";
    var title = document.createElement("div"); title.className = "wt-title"; title.textContent = wt.title;
    var rowsBox = document.createElement("div");
    var say = document.createElement("div"); say.className = "wt-say"; say.setAttribute("aria-live", "polite");
    var bar = document.createElement("div"); bar.className = "wt-bar";
    var back = document.createElement("button"); back.type = "button"; back.textContent = "Back";
    var next = document.createElement("button"); next.type = "button"; next.textContent = "Next";
    var count = document.createElement("span"); count.className = "wt-count";
    bar.appendChild(back); bar.appendChild(next); bar.appendChild(count);
    el.appendChild(title); el.appendChild(rowsBox); el.appendChild(say); el.appendChild(bar);
    function render() {
      var st = wt.steps[s];
      rowsBox.textContent = "";
      st.rows.forEach(function (row) {
        var lab = document.createElement("div"); lab.className = "wt-label"; lab.textContent = row.label;
        var grid = document.createElement("div"); grid.className = "wt-grid"; grid.style.gridTemplateColumns = "repeat(" + row.cells.length + ",minmax(0,1fr))";
        var ix = document.createElement("div"); ix.className = "wt-idx"; ix.style.gridTemplateColumns = grid.style.gridTemplateColumns;
        var tg = document.createElement("div"); tg.className = "wt-tag"; tg.style.gridTemplateColumns = grid.style.gridTemplateColumns;
        row.cells.forEach(function (c, k) {
          var d = document.createElement("div"); d.className = "wt-cell wt-" + c.s; d.textContent = c.t; grid.appendChild(d);
          var a = document.createElement("div"); a.textContent = row.idx ? row.idx[k] : ""; ix.appendChild(a);
          var b = document.createElement("div"); b.textContent = c.tag; tg.appendChild(b);
        });
        rowsBox.appendChild(lab); rowsBox.appendChild(grid); rowsBox.appendChild(ix); rowsBox.appendChild(tg);
      });
      say.textContent = st.say;
      count.textContent = "Step " + (s + 1) + " of " + wt.steps.length;
    }
    function go(d) { var n = s + d; if (n >= 0 && n < wt.steps.length) { s = n; render(); } }
    next.onclick = function () { go(1); };
    back.onclick = function () { go(-1); };
    el.tabIndex = 0;
    el.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
    render();
  }

  var api = { mount: mount, generators: { hashProbe: hashProbe, quickPartition: quickPartition } };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Walkthrough = api;
})(typeof window !== "undefined" ? window : this);
