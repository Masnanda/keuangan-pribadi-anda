# Manajemen Keuangan Pribadi

Aplikasi web manajemen keuangan pribadi berbasis browser untuk mencatat arus kas (*cash flow*) dengan saldo berjalan (*running balance*), memantau target pemasukan dan anggaran bulanan, mengelola portofolio investasi & aset (lengkap dengan chart lingkaran), serta mengevaluasi indikator kesehatan keuangan Seluruh data disimpan secara lokal di browser menggunakan `localStorage` dan mendukung ekspor/impor CSV serta JSON

## Fitur Utama

* **Catatan Arus Kas (Cash Flow):** Mencatat pemasukan dan pengeluaran dengan pengurutan kronologis, penghitungan saldo berjalan otomatis, filter tipe transaksi, pencarian deskripsi/kategori, serta fitur edit dan hapus transaksi
* **Anggaran vs. Realisasi:** Memantau target pemasukan dan pagu anggaran pengeluaran bulanan beserta selisih, persentase capaian/pemakaian, dan status
* **Portofolio Investasi & Aset:** Melacak nilai aset, nominal terbayar/cicilan, sisa tanggungan, progres pelunasan, serta visualisasi alokasi aset menggunakan *doughnut chart*
* **Kesehatan Keuangan:** Menampilkan ringkasan pengeluaran per kategori serta indikator *Expense Ratio*, *Saving Rate*, *Emergency Fund*, *Cash Flow Status*, dan *Net Worth*
* **Manajemen & Backup Data:** Mendukung ekspor CSV, *backup* JSON, salin JSON ke *clipboard*, impor JSON, pemuatan contoh data (`data/mock-data.json`), dan *reset* data arus kas & anggaran

## Struktur Folder
keuangan-pribadi/
├── assets/
│   ├── icon.png
│   └── favicon.ico
├── css/
│   ├── variables.css
│   ├── components.css
│   └── style.css
├── data/
│   └── mock-data.json
├── js/
│   ├── utils.js
│   ├── storage.js
│   ├── charts.js
│   └── app.js
├── views/
│   ├── budget.html
│   ├── cashflow.html
│   ├── health.html
│   ├── modals.html
│   └── portfolio.html
├── .gitignore
├── index.html
├── LICENSE
└── README.md