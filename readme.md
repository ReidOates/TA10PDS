# Tugas Akhir 10 (TA-10): Simulasi Penyebaran Wabah COVID-19 di China Menggunakan Model SIR & Metode Runge-Kutta Orde 4 (RK4)

Proyek ini merupakan implementasi **Tugas Akhir 10 (Praktikum Pemodelan dan Simulasi)** untuk memodelkan dinamika penyebaran wabah COVID-19 gelombang pertama di China menggunakan **Model SIR** (*Susceptible–Infected–Removed*) yang diselesaikan secara numerik dengan algoritma **Runge-Kutta Orde 4 (RK4) manual** (*from scratch*, tanpa `scipy.integrate`).

- **Mahasiswa:** [Nama Lengkap] (`[NIM]`)
- **Dosen Pengampu:** Mohammad Bayu Anggara, S.Kom., M.Kom.

---

## Struktur Direktori

```text
.
├── data/
│   ├── global_covid19.csv           # Dataset mentah dari Kaggle
│   └── covid19_china_clean.csv      # Dataset bersih khusus wilayah China (188 baris)
├── notebooks/
│   └── TA10_SIR_COVID19_China.ipynb # Notebook utama (preprocessing, RK4 manual, tuning, plot)
├── outputs/
│   ├── model_params.json            # Parameter optimal hasil fitting (beta, gamma, N, RMSE)
│   └── overlay_sir_china.png        # Grafik overlay simulasi RK4 vs data riil
├── requirements.txt
└── README.md
```

---

## Metodologi

1. **Dataset & Filtering:** Data diambil dari [Global COVID-19 Statistics & Trends (Kaggle)](https://www.kaggle.com/datasets/ranaghulamnabi/global-covid-19-statistics-and-trends), difilter untuk `Country/Region == 'China'`, diagregasi per tanggal, dan diambil 100 hari pertama (`2020-01-22` s/d `2020-04-30`) dengan kondisi awal $I_0 = 503$, $R_0 = 45$, serta puncak kasus aktif **58.739 jiwa** pada hari ke-26.
2. **Model Matematika (SIR):**
   $$\frac{dS}{dt} = -\frac{\beta S I}{N}, \quad \frac{dI}{dt} = \frac{\beta S I}{N} - \gamma I, \quad \frac{dR}{dt} = \gamma I$$
3. **Solver Numerik (RK4 Manual):** Implementasi `rk4_solver` dengan *step size* $h = 0.1$ hari tanpa menggunakan `scipy.integrate`.
4. **Parameter Tuning:** Perbandingan pendekatan manual (*trial & error*) dan optimasi otomatis (`scipy.optimize.curve_fit`) untuk meminimalkan *Root Mean Square Error* (RMSE).

---

## Ringkasan Hasil Simulasi

| Tahap Tuning | $\beta$ (/hari) | $\gamma$ (/hari) | $N_{\text{efektif}}$ (jiwa) | $R_0$ | RMSE Kasus Aktif ($I$) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Manual (*Trial & Error*)** | 0.3500 | 0.0800 | 85.000 | 4.38 | 10.704,00 |
| **Otomatis (`curve_fit`)** | **0.3445** | **0.0722** | **128.198** | **4.77** | **2.600,07** |

- **Laju Penularan ($\beta = 0.3445/\text{hari}$):** Rata-rata terjadi sekitar 1 penularan efektif setiap $\sim 2,9$ hari pada fase awal wabah.
- **Laju Kesembuhan ($\gamma = 0.0722/\text{hari}$):** Rata-rata durasi infeksi aktif adalah $1 / \gamma \approx 13,8$ hari.
- **Akurasi:** Kurva simulasi RK4 berhimpit sangat baik dengan data riil kasus aktif (`RMSE = 2.600,07` jiwa atau $\sim 4,4\%$ dari puncak).

---

## Cara Menjalankan

1. Install dependensi:
   ```bash
   pip install -r requirements.txt
   ```
2. Pastikan dataset Kaggle berada di folder `data/`.
3. Buka dan jalankan seluruh sel di `notebooks/TA10_SIR_COVID19_China.ipynb`.

---

## Dokumentasi Video
- **Link Video Penjelasan (YouTube):** [Link Video YouTube]
