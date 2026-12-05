const G = D.g,
  M = D.members;
const $ = (h) => h,
  f = (n) => n.toLocaleString("en-ZA").replace(/\u00a0/g, " "),
  hr = (h) => String(h).padStart(2, "0") + ":00";
const bars = (a, key, val, max) =>
  a
    .map(
      (x, i) =>
        `<div class="row"><span class="n">${i + 1}</span><div class="nm">${x[key]}<div class="bar"><b style="--w:${(100 * x[val]) / max}%"></b></div></div><span class="v">${f(x[val])}</span></div>`,
    )
    .join("");
const cnt = (n) => `<span data-c="${n}">0</span>`;
let sel = M[0].name,
  mon = D.months.reduce((a, b) => (b.n > a.n ? b : a)).m;
const top5 = M.slice(0, 5);
function memberHTML(m) {
  const aw = D.awards.filter((a) => a[2] === m.name).map((a) => a[0]);
  const persona =
    m.stickers / m.msgs > 0.5
      ? "The Sticker Storyteller"
      : m.avgWords >= 5
        ? "The Thoughtful Typist"
        : m.doubles > 40
          ? "The Rapid-Fire Texter"
          : m.questions > 8
            ? "The Curious One"
            : "The Steady Voice";
  return `<div class="card pop"><div class="k">#${m.rank} of ${M.length} · ${m.share}% of the chat</div><h2 style="margin:6px 0 12px">${m.name}</h2><div class="grid">
 <div><div class="st">${f(m.msgs)}</div><div class="sub">messages</div></div><div><div class="st">${f(m.words)}</div><div class="sub">words typed</div></div>
 <div><div class="st">${m.emojis[0] ? m.emojis[0][0] : "—"}</div><div class="sub">favourite emoji</div></div><div><div class="st">${m.topWords[0] ? m.topWords[0][0] : "—"}</div><div class="sub">top word${m.topWords[0] ? " (" + m.topWords[0][1] + "×)" : ""}</div></div>
 <div><div class="st">${hr(m.topHour)}</div><div class="sub">most active hour</div></div><div><div class="st">${m.stickers}</div><div class="sub">stickers</div></div></div>
 <p class="sub" style="margin-top:12px"><b class="a">${persona}</b> · ${m.activeDays} active days · ${m.avgWords} words per text · first seen ${m.first}${aw.length ? " · 🏆 " + aw.join(", ") : ""}</p>
 ${m.longest ? `<details style="margin-top:10px"><summary>Longest message (${m.longest.len} characters)</summary><p class="sub" style="margin-top:6px;white-space:pre-wrap">${m.longest.text.replace(/</g, "&lt;")}</p></details>` : ""}
 <button class="btn" style="margin-top:12px" onclick="share('${m.name.replace(/'/g, "\\'")}')">Share card</button></div>`;
}
const slides = [
  () =>
    `<div class="k">JW Friends</div><h1>Wrapped<br><span class="a">2026</span></h1><p class="sub">${G.first} → ${G.last}. Every number here is counted straight from your chat export. Stories advance automatically. Tap the sides to skip, hold to pause.</p>`,
  () =>
    `<div class="k">Total messages</div><div class="big">${cnt(G.msgs)}</div><p class="sub">messages across <b class="a">${G.activeDays}</b> active days: about ${G.avgPerDay} on every day anyone spoke. ${f(G.texts)} were actual text, ${f(G.stickers)} were stickers.</p>`,
  () =>
    `<div class="k">The crew</div><div class="big">${cnt(G.members)}</div><p class="sub">people sent at least one message, averaging ${G.avgPerMember} each. ${G.joinedOrAdded} join/add events and ${G.left} exits were logged.</p>`,
  () =>
    `<div class="k">Busiest month</div><h1 class="a">${G.topMonth[0]}</h1><p class="sub">${f(G.topMonth[1])} messages. Tap a month to explore it.</p><div class="chart">${D.months.map((x) => `<div class="${x.m === mon ? "sel" : ""}" style="height:${(100 * x.n) / G.topMonth[1]}%" onclick="mon='${x.m}';rs()"></div>`).join("")}</div><div class="lbls">${D.months.map((x) => `<span>${x.m}</span>`).join("")}</div>${((x) => `<div class="card"><b>${x.m}</b>: ${f(x.n)} messages, ${x.stk} stickers. ${x.n ? `Most active: <span class="a">${x.top[0]}</span> (${x.top[1]}).` : "Nobody said a word."}</div>`)(D.months.find((x) => x.m === mon))}<p class="sub">Silence record: ${G.gap[0]} days with no messages (${G.gap[1]} → ${G.gap[2]}).</p>`,
  () =>
    `<div class="k">Busiest day</div><h1 class="a">${G.topDay[0]}</h1><div class="big" style="font-size:clamp(48px,14vw,100px)">${cnt(G.topDay[1])}</div><p class="sub">messages in a single day, ${Math.round((100 * G.topDay[1]) / G.msgs)}% of the whole chat. The longest conversation (${G.bigSession[0]} messages) started ${G.bigSession[1]}. Longest daily streak: ${G.streak[0]} days from ${G.streak[1]}.</p>`,
  () =>
    `<div class="k">Most active hour</div><h1 class="a">${hr(G.topHour[0])}</h1><p class="sub">${G.topHour[1]} messages landed in this hour. Busiest weekday: <b class="a">${G.topWeekday[0]}</b> (${G.topWeekday[1]}).</p><div class="chart" style="height:120px">${D.hours.map((n, i) => `<div class="${i === G.topHour[0] ? "sel" : ""}" title="${hr(i)}: ${n}" style="height:${(100 * n) / G.topHour[1]}%"></div>`).join("")}</div><div class="lbls"><span>00</span><span></span><span></span><span></span><span></span><span></span><span>06</span><span></span><span></span><span></span><span></span><span></span><span>12</span><span></span><span></span><span></span><span></span><span></span><span>18</span><span></span><span></span><span></span><span></span><span>23</span></div>`,
  () =>
    `<div class="k">Top 5 contributors</div><h2>Who kept the chat alive</h2>${bars(top5, "name", "msgs", top5[0].msgs)}<p class="sub">${top5.reduce((a, x) => a + x.share, 0).toFixed(1)}% of all messages came from these five.</p>`,
  () =>
    `<div class="k">Everyone</div><h2>Member statistics</h2><div style="max-height:52vh;overflow:auto;display:flex;flex-direction:column;gap:6px">${M.map((m) => `<details><summary>#${m.rank} ${m.name} · ${m.msgs}</summary><p class="sub" style="margin-top:6px">${m.share}% of chat · ${f(m.words)} words · ${m.avgWords} per text · ${m.stickers} stickers · ${m.media} media · busiest hour ${hr(m.topHour)} · peak day ${m.topDay[0]} (${m.topDay[1]})</p></details>`).join("")}</div>`,
  () =>
    `<div class="k">Stickers</div><div class="big">${cnt(G.stickers)}</div><p class="sub">stickers, which is ${Math.round((100 * G.stickers) / G.msgs)}% of everything sent. Also: ${G.images} image, ${G.videos} videos, ${G.voice} voice/audio, ${G.deleted} deleted messages.</p>${bars([...M].sort((a, b) => b.stickers - a.stickers).slice(0, 4), "name", "stickers", Math.max(...M.map((m) => m.stickers)))}`,
  () =>
    `<div class="k">Emoji rankings</div><h2>Most-used emojis</h2><div style="display:flex;gap:10px;flex-wrap:wrap">${D.emojis.map((e) => `<div class="card pop" style="text-align:center;min-width:70px"><div style="font-size:34px">${e[0]}</div><b class="a">${e[1]}</b></div>`).join("")}</div><p class="sub">Counted from text messages only. Emoji skin-tone modifiers show as separate symbols.</p>`,
  () =>
    `<div class="k">Jehovah tracker</div><div class="big">${cnt(D.jehovah.reduce((a, j) => a + j.n, 0))}</div><p class="sub">mention found (matches “Jehovah”, “Jehova”, “Jehovas” and similar). ${D.jehovah.map((j) => `<br><br><b class="a">${j.who}</b> · ${j.when}<br>“${j.text.replace(/</g, "&lt;")}”`).join("")}<br><br>First and most recent mention are the same message.</p>`,
  () =>
    `<div class="k">Group awards</div><h2>Backed by the numbers</h2>${D.awards.map((a) => `<div class="row"><span style="font-size:18px">🏆</span><div class="nm"><b>${a[0]}</b> <span class="a">${a[2]}</span><div class="sub" style="font-size:12px">${a[1]}: ${a[3]}</div></div></div>`).join("")}<p class="sub">Not given: Night Owl, Most Improved, Historian, Unexpected Legend (not enough data).</p>`,
  () =>
    `<div class="k">Interactions</div><h2>Who replies to whom</h2>${D.pairs.map((p, i) => `<div class="row"><span class="n">${i + 1}</span><div class="nm">${p[0]} <span class="a">→</span> ${p[1]}</div><span class="v">${p[2]}×</span></div>`).join("")}<p class="sub">Direct replies counted from quoted replies in the export (${D.replyTotal} total). Nothing here implies closeness beyond that.</p>`,
  () =>
    `<div class="k">Conversation personality</div><h2>How you talk</h2><div class="grid"><div class="card"><div class="st">${G.questions}</div><div class="sub">messages with a “?”</div></div><div class="card"><div class="st">${G.sessions}</div><div class="sub">conversations (30 min+ silence splits them)</div></div></div><p class="sub">Top words: ${D.words
      .slice(0, 8)
      .map((w) => `<b class="a">${w[0]}</b> ${w[1]}`)
      .join(
        " · ",
      )}</p><p class="sub">Repeated phrases: ${D.phrases.map((p) => `“${p[0]}” ${p[1]}×`).join(" · ")}</p>`,
  () =>
    `<div class="k">Unexpected discoveries</div><h2>Oh, really?</h2><div class="card">🗓️ ${G.sessions} conversations produced ${f(G.msgs)} messages: about ${G.avgSession} each.</div><div class="card">🤫 September was completely silent. The chat went ${G.gap[0]} days without a word.</div><div class="card">🌙 ${f(Math.round((100 * D.hours.slice(20, 24).reduce((a, b) => a + b)) / G.msgs))}% of messages were sent between 20:00 and midnight.</div><div class="card">🎉 One day, ${G.topDay[0]}, produced ${Math.round((100 * G.topDay[1]) / G.msgs)}% of everything ever sent.</div>`,
  () =>
    `<div class="k">Your Wrapped</div><h2>Pick a member</h2><div>${M.map((m) => `<button class="chip ${m.name === sel ? "sel" : ""}" onclick="sel='${m.name.replace(/'/g, "\\'")}';rs()">${m.name}</button>`).join("")}</div>${memberHTML(M.find((m) => m.name === sel))}`,
  () =>
    `<div class="k">That's a wrap</div><h1>JW Friends<br><span class="a">2026</span></h1><div class="grid"><div class="card"><div class="st">${f(G.msgs)}</div><div class="sub">messages</div></div><div class="card"><div class="st">${G.members}</div><div class="sub">members</div></div><div class="card"><div class="st">${f(G.stickers)}</div><div class="sub">stickers</div></div><div class="card"><div class="st">${G.activeDays}</div><div class="sub">active days</div></div></div><p class="sub">Top voice: <b class="a">${M[0].name}</b> with ${M[0].share}% of the chat.</p><button class="btn" onclick="share()">Share recap</button>`,
];
let i = 0;
const st = document.getElementById("stage"),
  pg = document.getElementById("prog");
function toast(t) {
  const e = document.createElement("div");
  e.textContent = t;
  e.style.cssText =
    "position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:var(--lb);color:var(--k);padding:10px 16px;border-radius:99px;font-weight:700;z-index:9";
  document.body.append(e);
  setTimeout(() => e.remove(), 2000);
}
function share(n) {
  const m = n && M.find((x) => x.name === n);
  const t = m
    ? `JW Friends Wrapped 2026 · ${m.name}: #${m.rank} with ${m.msgs} messages (${m.share}%), ${m.stickers} stickers, most active at ${hr(m.topHour)}.`
    : `JW Friends Wrapped 2026: ${G.msgs} messages, ${G.members} members, ${G.stickers} stickers, ${G.activeDays} active days.`;
  try {
    navigator.clipboard.writeText(t).then(
      () => toast("Copied to clipboard"),
      () => toast(t),
    );
  } catch (e) {
    toast(t);
  }
}
const LONG = { 3: 12, 7: 14, 11: 12, 15: 16 },
  DUR = (j) => LONG[j] || 7;
function rs() {
  st.innerHTML = slides
    .map(
      (s, j) =>
        `<section class="sl ${j === i ? "on" : j < i ? "pv" : ""}">${j === i ? s() : ""}</section>`,
    )
    .join("");
  document.getElementById("ct").textContent = i + 1 + " / " + slides.length;
  pv.disabled = i === 0;
  nx.disabled = i === slides.length - 1;
  st.querySelectorAll("[data-c]").forEach((e) => {
    const T = +e.dataset.c,
      t0 = performance.now();
    (function s(t) {
      const p = Math.min(1, (t - t0) / 1200);
      e.textContent = f(Math.round(T * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(s);
    })(t0);
  });
}
function rp() {
  pg.innerHTML = slides
    .map(
      (_, j) =>
        `<i class="${j < i ? "d" : j === i ? "c" : ""}"><b style="--dur:${DUR(j)}s"></b></i>`,
    )
    .join("");
  pg.classList.remove("paused");
  const c = pg.querySelector(".c b");
  if (c) c.addEventListener("animationend", () => go(1));
}
function draw() {
  rs();
  rp();
}
function go(d) {
  const n = i + d;
  if (n >= 0 && n < slides.length) {
    i = n;
    draw();
  }
}
const pv = document.getElementById("pv"),
  nx = document.getElementById("nx");
pv.onclick = () => go(-1);
nx.onclick = () => go(1);
addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") go(1);
  if (e.key === "ArrowLeft") go(-1);
});
let hold = 0,
  held = false;
const pause = (v) => pg.classList.toggle("paused", v);
st.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button,summary,details,.chart div")) return;
  held = false;
  hold = setTimeout(() => {
    held = true;
    pause(true);
  }, 220);
});
addEventListener("pointerup", () => {
  clearTimeout(hold);
  if (held) pause(false);
});
st.addEventListener("click", (e) => {
  if (held || e.target.closest("button,summary,details,.chart div")) return;
  go(e.clientX < innerWidth * 0.3 ? -1 : 1);
});
let x0;
st.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), {
  passive: true,
});
st.addEventListener("touchend", (e) => {
  const d = e.changedTouches[0].clientX - x0;
  if (Math.abs(d) > 60) go(d < 0 ? 1 : -1);
});
draw();
