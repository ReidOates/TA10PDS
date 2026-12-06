// UI binding, render Chart.js, dan RMSE real-time.
const OPTIMAL = { beta: 0.3445, gamma: 0.0722, N: 128198, h: 0.1 };
const I0 = 503, R0_INIT = 45, DAYS = DATA.active.length;

const state = { ...OPTIMAL };
const $ = (id) => document.getElementById(id);
const fmt = (x, d = 0) => x.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });

const start = new Date(DATA.startDate);
const labels = Array.from({ length: DAYS }, (_, i) => {
  const d = new Date(start); d.setDate(d.getDate() + i);
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
});

const C = { data: "#64748b", I: "#e11d48", S: "#0284c7", R: "#059669", grid: "#e2e8f0" };

const baseOpts = (yTitle) => ({
  responsive: true, maintainAspectRatio: false, animation: false,
  interaction: { mode: "index", intersect: false },
  plugins: {
    legend: { position: "top", align: "end", labels: { usePointStyle: true, boxWidth: 8, font: { family: "Inter" } } },
    tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${fmt(c.parsed.y)}` } },
  },
  scales: {
    x: { grid: { display: false }, ticks: { maxTicksLimit: 10, font: { family: "Inter" } }, title: { display: true, text: "Tanggal (t = 0 … 99 hari)" } },
    y: { grid: { color: C.grid }, ticks: { callback: (v) => fmt(v), font: { family: "Inter" } }, title: { display: true, text: yTitle } },
  },
});

// Scatter = line tanpa garis, agar tetap pakai sumbu kategori tanggal.
const fitChart = new Chart($("fitChart"), {
  type: "line",
  data: {
    labels,
    datasets: [
      { label: "Data Asli (Active)", data: DATA.active, showLine: false, backgroundColor: C.data, borderColor: C.data, pointRadius: 2.5 },
      { label: "Model RK4 I(t)", data: [], borderColor: C.I, borderWidth: 2.5, pointRadius: 0, tension: 0.2 },
    ],
  },
  options: baseOpts("Jumlah kasus aktif"),
});

const sirChart = new Chart($("sirChart"), {
  type: "line",
  data: {
    labels,
    datasets: [
      { label: "S (Rentan)", data: [], borderColor: C.S, borderWidth: 2, pointRadius: 0 },
      { label: "I (Terinfeksi)", data: [], borderColor: C.I, borderWidth: 2, pointRadius: 0 },
      { label: "R (Removed)", data: [], borderColor: C.R, borderWidth: 2, pointRadius: 0 },
    ],
  },
  options: baseOpts("Jumlah individu"),
});

function interpret(R0, beta, gamma, N, peakI, peakDay) {
  const durasi = 1 / gamma, herd = R0 > 1 ? (1 - 1 / R0) * 100 : 0;
  const lines = [
    `Satu individu terinfeksi menularkan rata-rata <b>${fmt(beta, 4)}</b> kontak efektif per hari dan terinfeksi selama ±<b>${fmt(durasi, 1)} hari</b> (1/γ).`,
    R0 > 1
      ? `R₀ = <b>${fmt(R0, 2)}</b> &gt; 1: wabah <b>menyebar</b>. Kasus aktif mencapai puncak <b>${fmt(peakI)}</b> jiwa pada hari ke-<b>${peakDay}</b>, lalu menurun saat S habis.`
      : `R₀ = <b>${fmt(R0, 2)}</b> ≤ 1: wabah <b>tidak berkembang</b>, kasus aktif langsung menurun.`,
    R0 > 1 ? `Ambang kekebalan kelompok (1 − 1/R₀) ≈ <b>${fmt(herd, 1)}%</b> dari populasi efektif N = ${fmt(N)}.` : `Tidak diperlukan ambang kekebalan kelompok untuk menghentikan penularan.`,
  ];
  return lines.map((l) => `<li>${l}</li>`).join("");
}

function update() {
  const { beta, gamma, N, h } = state;
  const sol = rk4Solver({ beta, gamma, N, I0, R0: R0_INIT, days: DAYS, h });
  const err = rmse(sol.I, DATA.active);
  const R0 = beta / gamma;
  const peakI = Math.max(...sol.I), peakDay = sol.I.indexOf(peakI);

  fitChart.data.datasets[1].data = sol.I;
  sirChart.data.datasets[0].data = sol.S;
  sirChart.data.datasets[1].data = sol.I;
  sirChart.data.datasets[2].data = sol.R;
  fitChart.update(); sirChart.update();

  $("kpiRmse").textContent = fmt(err, 2);
  $("kpiRmsePct").textContent = `${fmt((err / Math.max(...DATA.active)) * 100, 2)}% dari puncak data`;
  $("kpiR0").textContent = fmt(R0, 4);
  const spread = R0 > 1;
  $("kpiR0Status").textContent = spread ? "Menyebar (R₀ > 1)" : "Terkendali (R₀ ≤ 1)";
  $("kpiR0Status").className = `mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${spread ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`;
  $("kpiPeak").textContent = fmt(peakI);
  $("kpiPeakDay").textContent = `Hari ke-${peakDay} (${labels[peakDay]}) · data: ${fmt(Math.max(...DATA.active))}`;
  $("interpret").innerHTML = interpret(R0, beta, gamma, N, peakI, peakDay);

  $("betaVal").textContent = fmt(beta, 4);
  $("gammaVal").textContent = fmt(gamma, 4);
  $("nVal").textContent = fmt(N);
  document.querySelectorAll("[data-h]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.h === h)));
}

function syncInputs() {
  $("beta").value = state.beta; $("gamma").value = state.gamma; $("N").value = state.N;
}

[["beta", "beta"], ["gamma", "gamma"], ["N", "N"]].forEach(([id, key]) =>
  $(id).addEventListener("input", (e) => { state[key] = +e.target.value; update(); })
);
document.querySelectorAll("[data-h]").forEach((b) =>
  b.addEventListener("click", () => { state.h = +b.dataset.h; update(); })
);
$("reset").addEventListener("click", () => { Object.assign(state, OPTIMAL); syncInputs(); update(); });

syncInputs();
update();
