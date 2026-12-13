# senja-di-dermaga-mancing-ikan-langka

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/musevib/senja-di-dermaga-mancing-ikan-langka/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/musevib/senja-di-dermaga-mancing-ikan-langka/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Senja di Dermaga — Mancing Ikan Langka** adalah game mancing 3 menit di dermaga pasar ikan saat matahari terbenam. Lempar kail dengan bar timing untuk memilih kedalaman, sentak saat pelampung tenggelam, lalu baca perlawanan ikan: tarik saat ikan tenang, kendurkan saat ia melawan, dan jangan sampai senar putus. Ada 12 spesies dari Ikan Teri Lampu sampai Ikan Arwana Bulan Purnama, tiga spot mancing, tiga jenis umpan, album koleksi, dan toko untuk menjual tangkapan serta menaikkan perlengkapan. Ikan langka lebih sering muncul menjelang malam.

- Lemparan timing: zona Dangkal / Sedang / Dalam menentukan ikan yang bisa menggigit
- Duel tarik ikan: meter tegangan senar, tenaga ikan, pola melawan & lari per spesies
- 12 spesies asli dengan berat, poin, nilai koin, dan kartu tangkapan
- Album koleksi dengan siluet ikan yang belum tertangkap + catatan tangkapan
- Toko: jual keranjang, beli umpan, naikkan Senar Kuat dan Joran Lentur
- Siklus senja ke malam 3 menit, langit & air bergradasi senja, suara WebAudio, tanpa berkas eksternal

## Run it

```sh
node serve.ts
```

Lalu buka http://localhost:8080 di peramban desktop. Untuk membangun dossier penyerahan secara lokal:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Tangkapan layar dibuat dari permainan asli dengan `?shot=reel|catch|album|shop&seed=7`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=1tdvv684&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
