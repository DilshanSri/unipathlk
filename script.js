let DATA,
  PREV = null,
  YEAR,
  PY;
const $ = (id) => document.getElementById(id);
const STREAMS = {
  arts: "Arts",
  commerce: "Commerce",
  biological_science: "Biological Science",
  physical_science: "Physical Science",
  engineering_technology: "Engineering Technology",
  biosystems_technology: "Biosystems Technology",
};
for (const k in STREAMS) $("s").add(new Option(STREAMS[k], k));
$("d").insertBefore(new Option("Select", ""), $("d").firstChild);
$("d").value = "";
$("s").insertBefore(new Option("Select", ""), $("s").firstChild);
$("s").value = "";
const esc = (t) =>
  String(t).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
let res = null,
  tab = "deg";
$("f").onsubmit = (e) => {
  e.preventDefault();
  const d = $("d").value,
    s = $("s").value,
    raw = $("z").value.trim(),
    z = Number(raw);
  if (!d || !s || raw === "" || !(z >= -4 && z <= 4)) {
    $("err").textContent =
      "Select a district and stream, and enter a valid Z-score (-4 to 4).";
    $("out").hidden = true;
    return;
  }
  $("err").textContent = "";
  const i = DATA.districts.indexOf(d);
  const mine = DATA.courses
    .filter((c) => !c.s.length || c.s.includes(s))
    .map((c) => ({ ...c, cut: c.z[i], prev: PREV.get(c.c + "|" + c.u)?.[i] ?? null }));
  const ok = mine
    .filter((c) => c.cut !== null && z >= c.cut)
    .sort((a, b) => b.cut - a.cut);
  const near = mine
    .filter((c) => c.cut !== null && z < c.cut && c.cut - z <= 0.15)
    .sort((a, b) => a.cut - b.cut);
  res = { z, ok, near, nqc: mine.filter((c) => c.cut === null).length };
  const r = [
    ["District Rank", $("dr").value],
    ["Island Rank", $("ir").value],
  ]
    .filter((x) => x[1])
    .map((x) => x[0] + ": " + x[1]);
  $("who").textContent = [
    YEAR + " cut-offs",
    d,
    STREAMS[s],
    "Z " + z.toFixed(4),
    ...r,
  ].join(" · ");
  $("stats").innerHTML = [
    [ok.length, "Matching programmes"],
    [new Set(ok.map((c) => c.u)).size, "Universities / institutes"],
    [near.length, "Missed by 0.15 or less"],
    [res.nqc, "NQC for your district (no cut-off)"],
  ]
    .map((x) => `<div class="stat"><b>${x[0]}</b>${x[1]}</div>`)
    .join("");
  $("out").hidden = false;
  draw();
};
function card(c) {
  const diff = res.z - c.cut,
    near = diff < 0;
  return `<article class="card${near ? " near" : ""}"><h3>${esc(c.c)}</h3><small>${esc(c.u)}</small>
<div class="nums"><span>Cut-off <b>${c.cut.toFixed(4)}</b></span><span>${near ? "Short by" : "Above by"} <b>${Math.abs(diff).toFixed(4)}</b></span><span>${PY ? PY.slice(0, 5) + PY.slice(7) : "Previous"}: ${c.prev === null ? "—" : c.prev.toFixed(4)}</span></div>
${c.s.length ? "" : '<span class="tag w">Stream not confirmed, check handbook</span>'}${c.a ? '<span class="tag w">Aptitude test required</span>' : ""}${c.m ? '<span class="tag">All-island merit</span>' : ""}</article>`;
}
function draw() {
  if (!res) return;
  const q = $("q").value.trim().toLowerCase();
  const rows = (tab === "near" ? res.near : res.ok).filter((c) =>
    (c.c + " " + c.u).toLowerCase().includes(q),
  );
  if (!rows.length) {
    $("list").innerHTML = "<p>No programmes match this selection.</p>";
    return;
  }
  if (tab === "uni") {
    const g = {};
    rows.forEach((c) => (g[c.u] = g[c.u] || []).push(c));
    $("list").innerHTML = Object.keys(g)
      .sort()
      .map(
        (u) =>
          `<details${q ? " open" : ""}><summary>${esc(u)} (${g[u].length})</summary><div class="grid">${g[u].map(card).join("")}</div></details>`,
      )
      .join("");
  } else $("list").innerHTML = `<div class="grid">${rows.map(card).join("")}</div>`;
}
$("q").oninput = draw;
$("tabs").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "print") {
    document.querySelectorAll("details").forEach((x) => (x.open = true));
    print();
    return;
  }
  tab = b.dataset.t;
  document
    .querySelectorAll("[data-t]")
    .forEach((x) => x.setAttribute("aria-selected", x === b));
  draw();
};
// ---- Page load: year buttons, districts, site text ----
function start(j) {
  const names = Object.keys(j.years).sort();
  const show = (y) => {
    const prev = names[names.indexOf(y) - 1];
    YEAR = y;
    PY = prev;
    document
      .querySelectorAll("#ytabs button")
      .forEach((b) => b.setAttribute("aria-pressed", b.textContent === y));
    const has = (j.pdfs || []).includes(y);
    $("pdf").hidden = !has;
    $("pdf").href = "pdf/cutoffs-" + y.replace("/", "-") + ".pdf";
    $("pdf").textContent = "Download " + y + " cut-off PDF";
    DATA = { districts: j.districts, courses: j.years[y] };
    PREV = new Map((prev ? j.years[prev] : []).map((c) => [c.c + "|" + c.u, c.z]));
    const f = (x) => x.replaceAll("{year}", y);
    $("sname").textContent = j.site.name;
    document.title = j.site.name + " " + y;
    $("shead").textContent = f(j.site.heading);
    $("sintro").textContent = f(j.site.intro);
    $("snote").textContent = f(j.site.notice);
  };
  names
    .slice(-3)
    .reverse()
    .forEach((y) => $("y").add(new Option(y, y)));
  names.slice(-3).forEach((y) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = y;
    b.onclick = () => {
      $("y").value = y;
      $("y").onchange();
    };
    $("ytabs").append(b);
  });
  $("y").value = j.year;
  show(j.year);
  j.districts.forEach((d) => $("d").add(new Option(d, d)));
  $("y").onchange = () => {
    show($("y").value);
    if (!$("out").hidden) $("f").requestSubmit();
  };
}
start({
  site: SITE,
  districts: DISTRICTS,
  years: YEARS,
  year: SHOW_YEAR,
  pdfs: PDF_YEARS,
});
