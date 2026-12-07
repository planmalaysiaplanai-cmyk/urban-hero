export const GUIDE_CONTENT = {
  strategy: {
    title: 'Misi strategi',
    intro: 'Lindungi penduduk dan kemudahan bandar dalam empat senario bencana.',
    steps: [
      'Pilih 01 Frost, 02 Flood, 03 Heat atau 04 Fire. Baca ringkasan misi, kemudian tekan “Generate response plan”.',
      'Pilih 3–4 langkah dalam bajet 80 kredit. Baca kos dan kebergantungan setiap langkah, kemudian tekan “Deploy selected measures”.',
      'Lihat kesannya pada bandar. Apabila gangguan baharu muncul, tekan “Authorize re-plan”, pilih tindakan kecemasan mengikut bajet yang dipaparkan, kemudian laksanakan.',
      'Semak laporan akhir. Tekan “Run simulation again” untuk cuba strategi lain. “Show Best Strategy” memberi cadangan apabila tersedia.'
    ],
    tip: 'Tetikus: seret dengan butang kanan untuk putar peta; roda untuk zum. Telefon: seret satu jari untuk putar; cubit dua jari untuk zum.'
  },
  junior: {
    title: 'Mod Junior · Umur 7+',
    intro: 'Empat misi, tiga cabaran setiap misi. Tiada had masa.',
    steps: [
      'Pilih misi, baca cerita ringkas dan tekan “Mula misi”.',
      'Baca soalan, kemudian sentuh atau klik satu jawapan. Jika tersilap, baca petunjuk dan cuba jawapan lain.',
      'Selepas jawapan betul, lihat perubahan pada peta dan tekan butang sambung di bawah maklum balas.',
      '“Mula semula” mengulang misi; “Pilih misi lain” kembali ke pilihan misi. Muzik dan bunyi mempunyai butang kawalan berasingan.'
    ],
    tip: 'Peta 3D menunjukkan kesan pilihan secara automatik. Jika peta tidak tersedia, kamu masih boleh menjawab dan menamatkan misi.'
  },
  lab: {
    title: 'VFX Lab / Free Play',
    intro: 'Cuba enam kuasa pada sasaran latihan dalam empat arena.',
    steps: [
      'Pilih arena dalam “Choose your arena”, kemudian tekan butang kuasa di bawah atau kekunci kuasa.',
      'Gerakkan tetikus untuk membidik tanah, kemudian klik kiri untuk melancar. Pada telefon, pilih butang kuasa lalu sentuh tanah sasaran. Tunggu cooldown sebelum melancar lagi.',
      'Seret butang kanan tetikus untuk putar kamera; roda untuk zum. Pada telefon, seret satu jari untuk putar; cubit dua jari untuk zum.',
      '“Reset targets” memulihkan arena. “Enable sound” menghidupkan bunyi. Pilih “Empty VFX Stage” untuk bereksperimen tanpa sasaran.'
    ],
    tip: 'Q / 1: Frost Lance · E / 2: Storm Lance · R / 3: Cinder Fall · F / 4: Nova Beam · V / 5: Voltaic Snare · X / 6: Glacial Crown. Esc: batal bidikan · C: padam efek · P: jeda/sambung · G: editor · H: petunjuk ringkas.'
  },
  quest: {
    title: 'Quest VR · VFX Lab',
    intro: 'Buka VFX Lab melalui HTTPS dalam Meta Quest Browser dengan controller. Tunggu game dimuatkan, kemudian pilih “VR” di sebelah “Cara Main” dan tekan “Masuk VR”.',
    steps: [
      'Tunjuk butang pada panel terapung dan tekan trigger untuk memilih kuasa atau arena.',
      'Tunjuk tanah dalam arena dan tekan trigger untuk melancarkan kuasa. Tunggu cooldown apabila kuasa belum sedia.',
      'Tekan grip untuk beralih ke kuasa seterusnya. Kedua-dua controller boleh memilih dan melancar; penunjuk bidikan utama mengutamakan controller kanan.',
      'Gunakan panel untuk reset arena, padam efek dan kawal bunyi. Pilih “Keluar VR” untuk kembali ke paparan biasa.'
    ],
    tip: 'VR tersedia untuk VFX Lab / Free Play. Hand tracking belum disokong. Jika tertera “VR tidak tersedia”, gunakan browser Quest dengan sokongan VR; permainan biasa masih boleh dimainkan.'
  }
};

export function juniorHint(mission, step, solved, total = 3) {
  if (!mission) return 'Cara main: pilih satu misi untuk bermula. Tiada had masa.';
  if (step < 0) return 'Baca cerita ini, kemudian tekan “Mula misi”.';
  if (step >= total) return 'Misi selesai! Tekan “Pemain seterusnya” untuk kembali ke pilihan misi.';
  return solved ? 'Bagus! Lihat perubahan pada peta, kemudian tekan butang sambung di bawah.' : 'Pilih satu jawapan. Kalau tersilap, baca petunjuk dan cuba lagi.';
}
