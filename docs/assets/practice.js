// Practice problems with typed answers and fresh numbers on demand.
// Markup written in the chapter file (formulas in it are typeset at build time as usual):
//   <div class="practice" id="pr1"><h3>…</h3>
//     <p>Take s = <b data-v="s"></b> and N = <b data-v="N"></b>.</p>
//     <ol><li>The sum of the first N terms: <span class="ans" data-k="sum"></span></li>…</ol></div>
// and in the chapter's script, one generator per problem:
//   Practice.add('pr1', function () { return { v: {s: '1/2', N: 4}, a: {sum: 2.78}, tol: 0.005, hint: '…', sol: '…', after: '…' }; });
// v fills the data-v slots, a holds the right answer for each data-k blank, tol is how far off an answer may be
// (one number, or one per blank; 0 means exact). hint, sol and after are HTML: a nudge, the worked solution, and
// a remark shown once every blank is right.
// An element with data-show="key" anywhere in the box displays whatever is typed in the blank with that key, so the
// answers can be laid out as a matrix or an equation: <span class="mx"><span data-show="p1"></span>…</span>. It shows
// "?" while the blank is empty and takes the blank's right/wrong color after Check.
(function (root) {
  'use strict';
  function el(name, cls, text) { var e = document.createElement(name); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  // "−1/12", "-0.0833", "1,000" → a number; anything else → NaN
  function parse(text) {
    var t = String(text).replace(/[−–]/g, '-').replace(/[\s,]/g, '').replace(/^\+/, '');
    var mt = /^(-?\d*\.?\d+)(?:\/(\d*\.?\d+))?$/.exec(t);
    if (!mt) return NaN;
    return mt[2] === undefined ? +mt[1] : +mt[1] / +mt[2];
  }
  function add(id, gen) {
    var box = document.getElementById(id); if (!box) return;
    var key = 'practice:' + location.pathname + '#' + id, cur = null, done = false;
    var blanks = Array.prototype.map.call(box.querySelectorAll('.ans'), function (span) {
      var inp = el('input'), mark = el('span', 'mk');
      inp.type = 'text'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('inputmode', 'text');
      inp.setAttribute('aria-label', 'Your answer'); span.appendChild(inp); span.appendChild(mark);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
      return { k: span.getAttribute('data-k'), inp: inp, mark: mark };
    });
    var shows = Array.prototype.slice.call(box.querySelectorAll('[data-show]'));
    function mirror() {
      shows.forEach(function (sp) {
        var b = null, i; for (i = 0; i < blanks.length; i++) if (blanks[i].k === sp.getAttribute('data-show')) b = blanks[i];
        if (!b) return;
        var raw = b.inp.value.trim();
        sp.textContent = raw ? raw.replace(/^-/, '−') : '?';
        sp.className = raw ? (b.inp.className === 'ok' ? 'ok' : b.inp.className === 'no' ? 'no' : '') : 'q';
      });
    }
    blanks.forEach(function (b) { b.inp.addEventListener('input', function () { b.inp.className = ''; b.mark.textContent = ''; b.mark.className = 'mk'; mirror(); }); });
    var row = el('div', 'prow'), bCheck = el('button', 'check', 'Check'), bHint = el('button', '', 'Hint'), bSol = el('button', '', 'Show solution'),
      bNew = el('button', '', 'New numbers'), stat = el('span', 'pstat'), fb = el('p', 'pfb'), sol = el('div', 'psol');
    [bCheck, bHint, bSol, bNew].forEach(function (b) { b.type = 'button'; row.appendChild(b); });
    row.appendChild(stat); fb.setAttribute('role', 'status'); fb.hidden = sol.hidden = true;
    box.appendChild(row); box.appendChild(fb); box.appendChild(sol);
    function solved() { try { return +localStorage.getItem(key) || 0; } catch (e) { return 0; } }
    function showStat() { var n = solved(); stat.textContent = n ? 'solved ' + n + (n === 1 ? ' set' : ' sets') + ' so far' : ''; }
    function say(html) { fb.innerHTML = html; fb.hidden = !html; }
    function tolOf(k) { var t = cur.tol; if (t && typeof t === 'object') t = t[k]; return t ? t : 1e-9; }
    function fresh() {
      var prev = cur && JSON.stringify(cur.v), tries = 0;
      do { cur = gen(); } while (JSON.stringify(cur.v) === prev && ++tries < 8);
      Array.prototype.forEach.call(box.querySelectorAll('[data-v]'), function (s) { s.textContent = cur.v[s.getAttribute('data-v')]; });
      blanks.forEach(function (b) { b.inp.value = ''; b.inp.className = ''; b.inp.disabled = false; b.mark.textContent = ''; b.mark.className = 'mk'; });
      done = false; bCheck.disabled = false; say(''); sol.hidden = true; sol.innerHTML = ''; bHint.hidden = !cur.hint; showStat(); mirror();
    }
    function check() {
      if (done) return;
      var right = 0, empty = 0, bad = 0;
      blanks.forEach(function (b) {
        var raw = b.inp.value.trim(), want = cur.a[b.k], tol = tolOf(b.k), got, note;
        b.inp.className = ''; b.mark.className = 'mk'; b.mark.textContent = '';
        if (!raw) { empty++; return; }
        got = parse(raw);
        if (isNaN(got)) { bad++; b.inp.className = 'no'; b.mark.className = 'mk no'; b.mark.textContent = '✗ not a number'; return; }
        if (Math.abs(got - want) <= tol) { right++; b.inp.className = 'ok'; b.mark.className = 'mk ok'; b.mark.textContent = '✓'; return; }
        note = Math.abs(got + want) <= tol && Math.abs(want) > tol ? 'check the sign' : Math.abs(got - want) <= 20 * tol && tol > 1e-6 ? 'close: check the rounding' : got > want ? 'too high' : 'too low';
        b.inp.className = 'no'; b.mark.className = 'mk no'; b.mark.textContent = '✗ ' + note;
      });
      mirror();
      if (right === blanks.length) {
        done = true; bCheck.disabled = true; blanks.forEach(function (b) { b.inp.disabled = true; });
        if (sol.hidden) { try { localStorage.setItem(key, String(solved() + 1)); } catch (e) {} }
        say('<b>All correct.</b> ' + (cur.after || '')); showStat();
      } else {
        say(bad ? 'Enter each answer as a number, such as −0.25 or −1/4.' : right + ' of ' + blanks.length + ' correct' + (empty ? ', ' + empty + ' still blank' : '') + '. Fix the marked ones and check again.');
      }
    }
    bCheck.addEventListener('click', check);
    bHint.addEventListener('click', function () { if (!done) say('<b>Hint.</b> ' + cur.hint); });
    bSol.addEventListener('click', function () { sol.innerHTML = '<b>Solution.</b> ' + cur.sol; sol.hidden = false; });
    bNew.addEventListener('click', function () { fresh(); if (blanks[0]) blanks[0].inp.focus(); });
    fresh();
  }
  var Practice = { add: add, parse: parse };
  if (typeof module !== 'undefined' && module.exports) module.exports = Practice; else root.Practice = Practice;
})(typeof window !== 'undefined' ? window : this);
