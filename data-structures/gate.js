/* CLASS CODE GATE + NAME CHECK-IN for every Data Structures page.
   1. Students type the class code once; this browser then remembers it for all Data Structures pages.
      To change the codes, edit CODES below. (A light classroom lock, not real security:
      anyone who opens the page source can read the codes.)
   2. "Next" games (Term Clinic, Word Lab, Say It Another Way, Odd One Out) need a second code, NEXT_CODES,
      until the teacher hands it out. Typed once per browser. Data Architect is not locked by it.
   3. On every Data Structures game page the student must have a name. The first time they open a game
      each day, their name is sent to the class sheet as a "ds-join" check-in, so it appears in the
      Spin the Wheel line-up in the order they started. (Not on the games page itself or on the wheel.) */
(function () {
  var KEY = "ds-unlocked", CODES = ["2222", "3333"], NAME_KEY = "sd-player", CHECK_KEY = "ds-checkin";
  var NEXT_KEY = "ds-unlocked-next", NEXT_CODES = ["1111"];
  var path = location.pathname;
  var isNext = /(term-clinic|data-word-lab|say-it|odd-one-out)\.html$/.test(path);
  var isGame = !/spin-wheel\.html$/.test(path) && !/data-structures\/(index\.html)?$/.test(path);
  var store = {
    get: function (k) { try { return localStorage.getItem(k) || sessionStorage.getItem(k) || ""; } catch (e) { return ""; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { try { sessionStorage.setItem(k, v); } catch (e2) {} } }
  };
  var CARD = "background:#fff;color:#172033;border-radius:22px;padding:30px 26px;width:100%;max-width:380px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4)";
  var INPUT = "width:100%;border:2px solid #d6e2df;border-radius:12px;padding:14px;font:bold 22px Arial;text-align:center";
  var BTN = "margin-top:8px;width:100%;border:0;border-radius:12px;padding:14px;background:#1f6f6a;color:#fff;font:bold 17px Arial;cursor:pointer";

  var hide = null;
  function hidePage() {
    if (hide) return;
    hide = document.createElement("style");
    hide.textContent = "body > *:not(#ds-gate) { display: none !important; } body { background: #0f1c26 !important; }";
    (document.head || document.documentElement).appendChild(hide);
  }
  function showPage() {
    if (hide) { hide.remove(); hide = null; }
    var g = document.getElementById("ds-gate"); if (g) g.remove();
    window.dispatchEvent(new Event("resize"));
  }
  function overlay(html) {
    var old = document.getElementById("ds-gate"); if (old) old.remove();
    var g = document.createElement("div");
    g.id = "ds-gate";
    g.setAttribute("role", "dialog"); g.setAttribute("aria-modal", "true"); g.setAttribute("aria-labelledby", "ds-gate-t");
    g.style.cssText = "position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:#0f1c26;font-family:Arial,Helvetica,sans-serif";
    g.innerHTML = '<form style="' + CARD + '">' + html + '</form>';
    document.body.appendChild(g);
    return g.querySelector("form");
  }
  function shake(f) { if (f.animate) f.animate([{ transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "none" }], { duration: 300 }); }

  /* steps 1 and 2: a code prompt (class code, then the "next games" code) */
  function askCode(done, opts) {
    opts = opts || {};
    var root = path.indexOf("/data-structures/") >= 0 ? (opts.back || "../index.html") : "index.html";
    var f = overlay(
      '<div style="font-size:52px">🔒</div>' +
      '<h1 id="ds-gate-t" style="margin:6px 0 6px;font-size:24px">' + (opts.title || "Data Structures") + '</h1>' +
      '<p style="margin:0 0 16px;color:#5d6678;line-height:1.5">' + (opts.text || "Enter the class code from your teacher to open these games.") + '</p>' +
      '<input name="c" type="password" inputmode="numeric" autocomplete="off" maxlength="12" aria-label="Code" placeholder="Code" style="' + INPUT + ';letter-spacing:6px">' +
      '<p id="ds-gate-msg" role="alert" style="min-height:20px;margin:10px 0 0;color:#b0563f;font-weight:bold;font-size:14px"></p>' +
      '<button style="' + BTN + '">Unlock 🔓</button>' +
      '<p style="margin:16px 0 0;font-size:13px"><a href="' + root + '" style="color:#1f6f6a">' + (opts.backText || "← Back to Sensor Detective games") + '</a></p>');
    var msg = f.querySelector("#ds-gate-msg");
    f.c.focus();
    f.onsubmit = function (e) {
      e.preventDefault();
      if ((opts.codes || CODES).indexOf(f.c.value.trim()) >= 0) { store.set(opts.key || KEY, "yes"); done(); return; }
      msg.textContent = "That code isn't right. Try again.";
      f.c.value = ""; f.c.focus(); shake(f);
    };
  }
  function askNext(done) {
    askCode(done, { key: NEXT_KEY, codes: NEXT_CODES, title: "This game is locked", back: "index.html", backText: "← Back to the Data Structures games",
      text: "Finish <b>Data Architect</b> first. Your teacher will give you the code when it's time to play this game." });
  }
  /* step 2: name (game pages only) */
  function askName(done) {
    var f = overlay(
      '<div style="font-size:52px">👋</div>' +
      '<h1 id="ds-gate-t" style="margin:6px 0 6px;font-size:24px">What\'s your name?</h1>' +
      '<p style="margin:0 0 16px;color:#5d6678;line-height:1.5">Your name goes on the class leaderboard and on the 🎡 Spin the Wheel line-up.</p>' +
      '<input name="n" type="text" autocomplete="off" maxlength="24" aria-label="Your name" placeholder="First and last name" style="' + INPUT + '">' +
      '<p id="ds-gate-msg" role="alert" style="min-height:20px;margin:10px 0 0;color:#b0563f;font-weight:bold;font-size:14px"></p>' +
      '<button style="' + BTN + '">Start playing ▶</button>');
    var msg = f.querySelector("#ds-gate-msg");
    f.n.focus();
    f.onsubmit = function (e) {
      e.preventDefault();
      var n = f.n.value.trim().slice(0, 24);
      if (n.length < 2) { msg.textContent = "Please type your name."; shake(f); return; }
      store.set(NAME_KEY, n); done(n);
    };
  }
  /* step 3: send the check-in once per day per name */
  function checkIn(name) {
    var tag = new Date().toDateString() + "|" + name.toLowerCase();
    if (store.get(CHECK_KEY) === tag) return;
    function send() {
      if (!window.Scores || !Scores.enabled) return;
      store.set(CHECK_KEY, tag);
      Scores.submit("ds-join", 0, "started " + (document.title || "a game"), name);
    }
    if (window.Scores) return send();
    var s = document.createElement("script");
    s.src = "../scores.js"; s.onload = send;
    document.body.appendChild(s);
  }

  function afterCode() {
    if (!isGame) { showPage(); return; }
    if (isNext && store.get(NEXT_KEY) !== "yes") { askNext(afterCode); return; }
    var name = store.get(NAME_KEY).trim();
    if (name) { showPage(); checkIn(name); return; }
    askName(function (n) { showPage(); checkIn(n); });
  }
  function start() {
    if (store.get(KEY) === "yes") afterCode();
    else askCode(afterCode);
  }

  var unlocked = store.get(KEY) === "yes", named = !!store.get(NAME_KEY).trim();
  if (!unlocked || (isGame && !named) || (isNext && store.get(NEXT_KEY) !== "yes")) hidePage();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
