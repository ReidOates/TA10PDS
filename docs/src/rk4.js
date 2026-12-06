// Model SIR + Runge-Kutta orde 4 (manual, tanpa library ODE).

// Turunan SIR: dS/dt, dI/dt, dR/dt
function modelSIR(S, I, R, beta, gamma, N) {
  const infeksi = (beta * S * I) / N;
  const sembuh = gamma * I;
  return [-infeksi, infeksi - sembuh, sembuh];
}

// Integrasi RK4 dari t=0 s.d. days-1. Output disampling tiap 1 hari (sejajar data harian).
function rk4Solver({ beta, gamma, N, I0, R0, days, h }) {
  const stepsPerDay = Math.round(1 / h);
  let S = N - I0 - R0, I = I0, R = R0;
  const out = { S: [S], I: [I], R: [R] };

  for (let d = 1; d < days; d++) {
    for (let k = 0; k < stepsPerDay; k++) {
      const k1 = modelSIR(S, I, R, beta, gamma, N);
      const k2 = modelSIR(S + h / 2 * k1[0], I + h / 2 * k1[1], R + h / 2 * k1[2], beta, gamma, N);
      const k3 = modelSIR(S + h / 2 * k2[0], I + h / 2 * k2[1], R + h / 2 * k2[2], beta, gamma, N);
      const k4 = modelSIR(S + h * k3[0], I + h * k3[1], R + h * k3[2], beta, gamma, N);
      S += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      I += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      R += h / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
    }
    out.S.push(S); out.I.push(I); out.R.push(R);
  }
  return out;
}

function rmse(model, data) {
  let s = 0;
  for (let i = 0; i < data.length; i++) s += (model[i] - data[i]) ** 2;
  return Math.sqrt(s / data.length);
}

if (typeof module !== "undefined") module.exports = { modelSIR, rk4Solver, rmse };
