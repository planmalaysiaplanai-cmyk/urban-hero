# Panduan pemain Bahasa Melayu

Butang **Cara Main** tersedia dalam menu misi strategi, VFX Lab dan bar alat Mod Junior (termasuk `/junior.html`). Panduan boleh ditutup dan dibuka semula; simulasi tidak dijeda. Pilihan panduan meliputi misi strategi, Junior, Lab dan Quest VR. Junior turut menunjukkan petunjuk mengikut langkah misi.

## Semakan tempatan

```sh
npm ci
npm test
npm run build
npm run dev -- --host 127.0.0.1
```

Buka alamat Vite yang dipaparkan. Uji `/`, `/?lab` dan `/junior.html`.

Ujian browser pilihan memerlukan Playwright dan Chromium tersedia dalam persekitaran ujian (tidak ditambah sebagai dependency permainan):

```sh
node scripts/check-player-guide.mjs
```

Jika pakej browser dipasang di luar repo, tetapkan `PLAYER_GUIDE_BROWSER_MODULE` kepada modul Playwright. `PLAYER_GUIDE_CHROMIUM_MODULE` boleh menunjuk modul `@sparticuz/chromium` untuk hos tanpa Chromium biasa. Bina `dist` dahulu. Skrip menjalankan pelayan sementara pada port 4174 dan menutupnya selepas ujian.

Liputan: boot WebGL sebenar, buka/tutup/buka semula, Enter/Esc dan pemulangan fokus, panduan bersarang dalam Junior, petunjuk selepas jawapan betul, kembali ke menu, pengasingan pintasan Lab, susun atur 360/390 px serta sentuhan Junior melalui emulasi browser. Kawalan Quest disahkan daripada kod `VRLab.js`; headset fizikal, controller dan pembaca skrin belum diuji. Panduan ini ialah panel paparan biasa sebelum masuk VR; ia tidak menambah panel di dalam sesi VR.
