import { mountPlayerGuide } from '../help/PlayerGuide.js';
import { juniorHint } from '../help/guideContent.js';
import template from './screen.html?raw';
import './screen.css';
import { mountJuniorCityMap } from './FloodMap.js';

export function mountJuniorScreen(root) {
  root.innerHTML = template;
  mountPlayerGuide({ launcherHost: root.querySelector(".junior-tools"), dialogHost: root, mode: "junior" });
  const worlds = [
    {
      "id": "flood",
      "icon": "🌧️",
      "title": "Misi Banjir",
      "subtitle": "Lindungi penduduk apabila air naik.",
      "intro": "Hujan lebat sedang turun. Bantu penduduk, hospital dan taman dengan tiga pilihan mudah."
    },
    {
      "id": "frozen",
      "icon": "❄️",
      "title": "Misi Ribut Sejuk",
      "subtitle": "Bantu jiran kekal hangat.",
      "intro": "Ribut sejuk melanda bandar. Bantu pasukan bandar menjaga penduduk dan kemudahan penting.",
      "tasks": [
        [
          "🏠",
          "Cari tempat yang hangat",
          "Beberapa rumah terlalu sejuk. Ke mana pasukan bandar boleh bawa penduduk?",
          [
            [
              "Ke dewan komuniti yang hangat",
              "Syabas! Penduduk boleh berehat di tempat yang hangat bersama petugas.",
              true
            ],
            [
              "Ke taman terbuka",
              "Cuba lagi. Tempat terbuka masih terdedah kepada angin sejuk.",
              false
            ],
            [
              "Ke hentian bas terbuka",
              "Cuba lagi. Hentian bas tidak cukup hangat untuk penduduk menunggu lama.",
              false
            ]
          ]
        ],
        [
          "🏥",
          "Bantu klinik",
          "Ribut semakin kuat. Klinik terputus bekalan elektrik! Apa yang boleh bantu peralatan penting terus berfungsi?",
          [
            [
              "Tambah papan tanda",
              "Cuba lagi. Papan tanda tidak membekalkan elektrik.",
              false
            ],
            [
              "Hidupkan bekalan kuasa simpanan",
              "Tepat! Bekalan simpanan membantu peralatan penting terus berfungsi.",
              true
            ],
            [
              "Letak kerusi tambahan",
              "Cuba lagi. Kerusi berguna, tetapi klinik masih perlukan elektrik.",
              false
            ]
          ]
        ],
        [
          "🚚",
          "Sediakan laluan bantuan",
          "Ais menutup jalan ke dewan. Apa yang patut pasukan jalan buat dahulu?",
          [
            [
              "Hias pintu masuk",
              "Cuba lagi. Hiasan tidak menjadikan jalan lebih selamat.",
              false
            ],
            [
              "Tambah satu tempat letak kereta",
              "Cuba lagi. Kenderaan bantuan perlukan laluan yang boleh dilalui.",
              false
            ],
            [
              "Bersihkan laluan untuk kenderaan bantuan",
              "Syabas! Laluan yang dibersihkan membantu bekalan sampai ke dewan.",
              true
            ]
          ]
        ]
      ]
    },
    {
      "id": "heat",
      "icon": "☀️",
      "title": "Misi Gelombang Haba",
      "subtitle": "Cari teduh, air dan ruang sejuk.",
      "intro": "Hari ini sangat panas. Bantu pasukan bandar sediakan tempat sejuk, laluan teduh dan air minuman.",
      "tasks": [
        [
          "🏫",
          "Buka tempat rehat",
          "Di mana penduduk patut berehat apabila cuaca terlalu panas?",
          [
            [
              "Di dewan berhawa dingin",
              "Bagus! Ruang sejuk membantu penduduk berehat daripada panas.",
              true
            ],
            [
              "Di dataran tanpa teduh",
              "Cuba lagi. Dataran terbuka masih mendapat cahaya matahari.",
              false
            ],
            [
              "Di tempat letak kereta terbuka",
              "Cuba lagi. Cari ruang yang lebih sejuk dan terlindung.",
              false
            ]
          ]
        ],
        [
          "⚡",
          "Pulihkan bekalan dewan",
          "Bekalan elektrik di dewan rehat terputus. Apa yang boleh pasukan bandar lakukan?",
          [
            [
              "Hidupkan semua penghawa dingin bandar serentak",
              "Cuba lagi. Terlalu banyak peralatan digunakan serentak boleh membebankan bekalan.",
              false
            ],
            [
              "Kurangkan penggunaan elektrik yang tidak penting dan utamakan dewan",
              "Tepat! Pasukan bandar boleh memulihkan bekalan ke tempat orang sedang berlindung.",
              true
            ],
            [
              "Tutup dewan dan minta semua tunggu di bawah matahari",
              "Cuba lagi. Penduduk masih perlukan tempat rehat yang sejuk.",
              false
            ]
          ]
        ],
        [
          "💧",
          "Sediakan air minuman",
          "Apa yang patut pasukan bandar sediakan dekat pintu dewan?",
          [
            [
              "Sepanduk sahaja",
              "Cuba lagi. Sepanduk menarik, tetapi penduduk perlukan air minuman.",
              false
            ],
            [
              "Lampu hiasan",
              "Cuba lagi. Lampu tidak membantu penduduk yang dahaga.",
              false
            ],
            [
              "Stesen isi air minuman",
              "Syabas! Penduduk boleh mengisi botol dan minum semasa berehat.",
              true
            ]
          ]
        ]
      ]
    },
    {
      "id": "wildfire",
      "icon": "🌲",
      "title": "Misi Kebakaran Hutan",
      "subtitle": "Bantu pasukan bandar lindungi orang ramai.",
      "intro": "Asap dari hutan menghampiri sebuah kawasan perumahan. Bantu petugas menjaga penduduk dalam simulasi ini.",
      "tasks": [
        [
          "🏘️",
          "Bantu penduduk berpindah",
          "Petugas meminta penduduk berpindah. Laluan mana patut pasukan bandar tunjuk?",
          [
            [
              "Laluan yang ditetapkan petugas ke pusat pemindahan",
              "Betul! Penduduk ikut laluan yang telah disemak petugas.",
              true
            ],
            [
              "Laluan ke arah asap",
              "Cuba lagi. Cari laluan yang ditetapkan petugas, bukan ke arah asap.",
              false
            ],
            [
              "Laluan masuk ke dalam hutan",
              "Cuba lagi. Penduduk patut menjauhi kawasan kebakaran.",
              false
            ]
          ]
        ],
        [
          "🚒",
          "Bantu pasukan bomba",
          "Angin berubah dan bekalan air kepada bomba terganggu. Apa yang boleh dilakukan pasukan bandar?",
          [
            [
              "Minta orang ramai masuk ke hutan",
              "Cuba lagi. Orang ramai perlu kekal di tempat selamat.",
              false
            ],
            [
              "Hantar bekalan air bergerak untuk bomba",
              "Bagus! Bekalan air bergerak membantu petugas meneruskan kerja mereka.",
              true
            ],
            [
              "Matikan bekalan air yang masih berfungsi",
              "Cuba lagi. Petugas perlukan lebih banyak bekalan air, bukan kurang.",
              false
            ]
          ]
        ],
        [
          "🤝",
          "Bantu di pusat pemindahan",
          "Penduduk sudah sampai di tempat selamat. Apakah bantuan yang berguna sekarang?",
          [
            [
              "Suruh mereka pulang sebelum petugas beri kebenaran",
              "Cuba lagi. Mereka perlu tunggu arahan petugas sebelum pulang.",
              false
            ],
            [
              "Ajak mereka keluar melihat asap",
              "Cuba lagi. Tempat selamat lebih sesuai untuk menunggu arahan.",
              false
            ],
            [
              "Sediakan air dan ruang rehat sementara menunggu arahan",
              "Syabas! Penduduk boleh berehat dan menunggu maklumat daripada petugas.",
              true
            ]
          ]
        ]
      ]
    }
  ];
  worlds[0].tasks = [
    {icon:'🏘️',title:'Bantu penduduk',story:'Air sungai semakin naik. Ke mana pasukan penyelamat patut bawa penduduk?',answers:[
      ['Ke pusat pemindahan di tempat tinggi','Bagus! Petugas boleh membantu penduduk berpindah ke tempat yang lebih selamat.',true],
      ['Ke laluan bawah tanah','Cuba lagi. Air boleh masuk ke laluan bawah tanah. Cari tempat yang lebih tinggi.',false],
      ['Ke tepi sungai','Cuba lagi. Tepi sungai berbahaya apabila air sedang naik.',false]]},
    {icon:'🏥',title:'Lindungi hospital',story:'Air naik dan bekalan elektrik terputus. Pam hospital berhenti! Apa yang boleh membantu pam berfungsi semula?',answers:[
      ['Lampu hiasan','Cuba lagi. Lampu tidak membekalkan kuasa kepada pam.',false],
      ['Bekalan kuasa simpanan untuk pam','Bagus! Dengan kuasa simpanan, pam boleh berfungsi walaupun bekalan utama terputus.',true],
      ['Lebih banyak papan tanda','Cuba lagi. Papan tanda membantu menunjukkan arah, tetapi pam perlukan elektrik.',false]]},
    {icon:'🌳',title:'Beri ruang untuk air',story:'Bandar perlukan tempat untuk menampung lebihan air hujan. Yang mana direka untuk tugas itu?',answers:[
      ['Tempat letak kereta bawah tanah','Cuba lagi. Tempat letak kereta bukan tempat yang selamat untuk menakung air.',false],
      ['Laluan ambulans','Cuba lagi. Laluan itu perlu kekal terbuka untuk ambulans.',false],
      ['Kolam takungan di taman','Bagus! Kolam takungan menyimpan lebihan air buat sementara waktu.',true]]}
  ];
  for (const world of worlds) world.tasks = world.tasks.map(task =>
    Array.isArray(task) ? { icon:task[0], title:task[1], story:task[2], answers:task[3] } : task
  );
  const el = id => root.querySelector("#" + id);
  const title=el('title'), story=el('story'), progress=el('progress'), icon=el('icon'), options=el('options'), feedback=el('feedback'), next=el('next'), reset=el('reset'), back=el('back');
  let world=null, stage=-1, solved=false, soundOn=true;
  const sound=el('sound');
  let pumpAudio;
  const music = el('junior-theme-audio'), musicButton = el('junior-music');
  let musicOn = true, musicActive = true, musicStarted = false;
  music.volume = .7;
  function syncMusic() {
    if (musicOn && musicActive && musicStarted && !document.hidden) {
      if (music.paused) music.play().catch(()=>{});
    } else music.pause();
  }
  musicButton.addEventListener('click', () => {
    musicStarted = true;
    musicOn = !musicOn;
    musicButton.textContent = musicOn ? 'Muzik: Hidup' : 'Muzik: Senyap';
    musicButton.setAttribute('aria-pressed', String(musicOn));
    syncMusic();
  });
  document.addEventListener('visibilitychange', syncMusic);
  function playDisruptionSound(mission) {
    if (!soundOn || typeof Audio !== 'function') return;
    try {
      const src = mission.id==='heat'||mission.id==='wildfire' ? './audio/lowFrequency_explosion_000.mp3' : './audio/explosionCrunch_001.mp3';
      pumpAudio?.pause();
      pumpAudio = new Audio(src);
      pumpAudio.volume=.12;
      pumpAudio.currentTime=0;
      pumpAudio.play().catch(()=>{});
    } catch { /* A blocked sound must not block the mission. */ }
  }
  sound.addEventListener('click',()=>{
    soundOn=!soundOn;
    sound.textContent=soundOn?'Bunyi: Hidup':'Bunyi: Senyap';
    sound.setAttribute('aria-pressed',String(soundOn));
    if(!soundOn) pumpAudio?.pause();
  });
  const floodMap = mountJuniorCityMap(el('city-panel'),el('city-canvas'),el('city-note'));
  function makeButton(label, action, note) {
    const button=document.createElement('button'); button.type='button'; button.textContent=label;
    if (note) { const span=document.createElement('span'); span.className='option-note'; span.textContent=note; button.append(span); }
    button.addEventListener('click',action); options.append(button);
  }
  function show(mission, step, moveFocus=true) {
    const disruption = Boolean(mission && world?.id === mission.id && stage === 0 && step === 1 && solved);
    world=mission; stage=step; solved=false;
    el("junior-play-hint").textContent = juniorHint(mission, step, false, mission?.tasks.length);
    if (mission) { musicStarted = true; syncMusic(); }
    floodMap.show(mission?.id);
    if (mission) el('city-title').textContent='Peta bandar: '+mission.title;
    if (mission && step < 0) floodMap.reset();
    sound.hidden = !mission;
    if (disruption) { floodMap.disrupt(); playDisruptionSound(mission); }
    else if (step < 0) pumpAudio?.pause();
    options.replaceChildren(); options.dataset.layout=mission ? 'choices' : 'cards'; feedback.hidden=true;
    feedback.textContent=''; next.hidden=!mission; reset.hidden=!mission || step<0; back.hidden=!mission;
    if (!mission) {
      progress.textContent='4 misi · 3 cabaran setiap misi'; icon.textContent='🏙️'; title.textContent='Jom jadi Wira Bandar!';
      story.textContent='Pilih satu misi. Tiada had masa. Kalau tersilap, cuba lagi.';
      worlds.forEach(m => makeButton(m.icon+' '+m.title,()=>show(m,-1),m.subtitle));
    } else if (step<0) {
      progress.textContent='Misi latihan'; icon.textContent=mission.icon; title.textContent=mission.title;
      story.textContent=mission.intro+' Tiada had masa. Kalau tersilap, cuba lagi.'; next.textContent='Mula misi';
    } else if (step===mission.tasks.length) {
      progress.textContent='3 daripada 3 cabaran selesai'; icon.textContent='🏅'; title.textContent='Syabas, Wira Bandar!';
      story.textContent='Kamu sudah selesaikan '+mission.title.toLowerCase()+'!';
      next.textContent='Pemain seterusnya'; reset.hidden=true;
    } else {
      const m=mission.tasks[step];
      progress.textContent=mission.title+' · Cabaran '+(step+1)+' daripada '+mission.tasks.length;
      icon.textContent=m.icon; title.textContent=m.title; story.textContent=m.story; next.hidden=true;
      next.textContent=step===0?'Lihat apa yang berlaku':step===mission.tasks.length-1?'Lihat keputusan':'Cabaran seterusnya';
      m.answers.forEach(([label,message,isCorrect]) => {
        makeButton(label,()=>{
          if(solved)return;
          feedback.classList.toggle('hint',!isCorrect); feedback.hidden=false; feedback.textContent=message;
          if(isCorrect){solved=true; el("junior-play-hint").textContent = juniorHint(mission, step, true, mission.tasks.length); floodMap.apply(step); next.hidden=false; for(const choice of options.children) choice.setAttribute('aria-disabled','true'); next.focus();}
        });
      });
    }
    if (moveFocus) {
      const panel = el('city-panel');
      if (disruption && !panel.hidden) {
        title.focus({ preventScroll:true });
        panel.scrollIntoView({ block:'nearest' });
      } else title.focus();
    }
  }
  next.addEventListener('click',()=>{if(!world || (stage>=0&&stage<world.tasks.length&&!solved))return; if(stage===world.tasks.length)show(null,-1); else show(world,stage+1);});
  reset.addEventListener('click',()=>show(world,-1));
  back.addEventListener('click',()=>show(null,-1));
  show(null,-1,false);
  return {
    heading: el('junior-heading'),
    returnLink: root.querySelector('.return'),
    setActive(value) {
      floodMap.setActive(value);
      musicActive = value;
      if (value) musicStarted = true;
      syncMusic();
      if (!value) pumpAudio?.pause();
    }
  };
}