// ====== EDIT FILE INI UNTUK MENGGANTI ISI MUSEUM ======
// Foto: taruh file di /public/images lalu ganti `src`.
// Video apresiasi: taruh di /public/video/apresiasi.mp4

export const config = {
  museumTitle: "Museum Kenangan",
  herName: "Harum Refa Rakhmawati",
  myName: "Aku",
  // Bulan ajakan main
  monthName: "Desember",
  // Video apresiasi kecantikan (jalur dari folder /public)
  appreciationVideo: "/video/apresiasi.mp4",
  // Musik latar (taruh lagu Taylor Swift pilihanmu di /public/audio/taylor.mp3)
  bgMusic: "/audio/taylor.mp3",
  // Nomor WhatsApp kamu (format internasional tanpa +, contoh 6281234567890).
  // Kosongkan "" jika tidak ingin tombol kirim jawaban via WhatsApp.
  whatsapp: "",
  // Email tujuan pengiriman rangkuman jawaban
  email: "alifiarzahta@gmail.com",
};

export interface FrameData {
  src: string;
  label: string;
  title: string;
  description: string;
}

export const frames: FrameData[] = [
  {
    src: "/images/frame-01.jpg",
    label: "No. 01",
    title: "Awal dari Segalanya",
    description:
      "Di bawah langit senja ini, menjadi awal pertemuanku denganmu yang perlahan membuatku menaruh rasa. Saat itu, kamu bercerita tentang hal-hal yang seharusnya tidak mudah dibagi kepada semua orang—dan kepercayaan itu menyentuh hatiku paling dalam. Sejak momen itu aku mulai menyukaimu; bukan sekadar karena parasmu yang cantik, melainkan karena aku benar-benar jatuh hati pada segala sesuatu yang ada di dalam hidupmu.",
  },
  {
    src: "/images/frame-02.jpg",
    label: "No. 02",
    title: "Goresan Pertama Untukmu",
    description:
      "Ini adalah karya gambar kecil pertamaku, yang berhasil kuselesaikan karena ada semangat di dalam ragaku setiap kali mencoba menggambarkan wanita seindah dirimu. Berkali-kali aku gagal lalu kucoba lagi, gagal lagi dan kulanjutkan lagi tanpa menyerah demi bisa menangkap senyummu di atas kertas kecil ini. Setiap goresannya lahir dari rasa yang tulus—tolong simpan baik-baik ya.",
  },
  {
    src: "/images/frame-03.jpg",
    label: "No. 03",
    title: "Langkah Besar yang Membanggakan",
    description:
      "Wah, selamat ya kamu resmi menjadi Ketua Himpunan Bisnis Digital! Aku melihat pencapaian ini dengan rasa bangga yang begitu tulus. Seseorang yang dulu pernah bilang ingin berkembang lebih jauh, ternyata benar-benar membuktikannya dengan kerja keras dan kesungguhan. Melihatmu melangkah sejauh ini membuatku semakin kagum padamu—I'm so proud of you.",
  },
  {
    src: "/images/frame-04.jpg",
    label: "No. 04",
    title: "Hati yang Penuh Kasih",
    description:
      "Saat melihat foto ini dan mendengar ceritamu tentang keinginanmu mengajari anak-anak kecil di pedalaman, hatiku benar-benar tersentuh. Aku sangat suka melihat betapa tulusnya kamu peduli kepada sesama manusia. Langkahmu begitu mulia, dan ketulusan hatimu itu membuatku semakin yakin betapa berharganya dirimu.",
  },
  {
    src: "/images/frame-05.jpg",
    label: "No. 05",
    title: "Canggung Pertama di Kafe Tegal",
    description:
      "Ini adalah pertemuan ketiga kita, dan di sini kita masih sama-sama canggung, haha. Sudah lama sekali aku tidak mengobrol berdua dengan seorang wanita—apalagi wanita sesempurna dirimu, jadi wajar kalau aku sempat salah tingkah. Momen ini juga menjadi kali pertamaku mengunjungi kafe di daerah Tegal, dan tempat itu langsung terasa hangat karena ada kamu di hadapanku.",
  },
  {
    src: "/images/frame-06.jpg",
    label: "No. 06",
    title: "Kamu di Puncak Sindoro",
    description:
      "Ini adalah kali pertamaku mendaki gunung di ketinggian 3.000 mdpl. Di atas puncak Sindoro ini, lagi-lagi kamu orang pertama yang langsung teringat dan ingin kuabadikan di sini—rasanya kurang lengkap saja kalau momen setinggi ini tidak ada jejakmu.",
  },
  {
    src: "/images/frame-07.jpg",
    label: "No. 07",
    title: "Hampir Delapan Bulan Mengenalmu",
    description:
      "Entah kenapa, hampir 8 bulan mengenalmu selalu terasa seru dan nggak pernah terasa selesai. Di foto ini kamu lucu banget—walaupun kadang suka marah-marah juga, haha. Di balik itu, cara kamu membimbing anggota himjur-mu benar-benar bagus; jiwa pemimpinmu kelihatan banget dan selalu bikin salut.",
  },
  {
    src: "/images/frame-08.jpg",
    label: "No. 08",
    title: "Hari-Hari Sebelum Jadi Ketua",
    description:
      "Aku masih ingat momen ini, waktu kamu lagi sibuk mengantarkan surat bersama temanmu, Amil. Ekspresimu di foto ini sungguh cute, haha. Ini adalah hari-hari sebelum kamu resmi menjadi Ketua Himpunan—senang sekali bisa ikut menyaksikan prosesmu sampai sejauh ini. Terus berkembang ya!",
  },
  {
    src: "/images/frame-09.jpg",
    label: "No. 09",
    title: "Momen Wawancara & Anti Kamera",
    description:
      "Foto ini juga lucu banget. Makasih ya sudah mau bantu aku menyelesaikan tugas wawancaraku waktu itu. Kamu bisa menjawab semua pertanyaanku dengan bagus—walaupun di sini kelihatan banget kalau kamu anti kamera, haha. Wajar sih, memang kamu wanita yang sangat berharga.",
  },
  {
    src: "/images/frame-10.jpg",
    label: "No. 10",
    title: "Bertumbuh Bersama",
    description:
      "Momen yang ingin selalu kuingat. Kita sama-sama punya event masing-masing dan mengambil peran penting di sana—kamu menjadi MC di event TEMU, sementara aku menjadi pemateri di event Youth Talk. Aku ingin selalu berkembang bersamamu; sesusah apa pun langkahnya nanti, kalau dijalani bersamamu, semuanya terasa jauh lebih ringan.",
  },
];

export const letter = {
  title: "Surat untuk Harum",
  intro:
    "Kalau kamu sudah sampai di titik terakhir ini, artinya kamu sudah melewati semua kenangan yang kusimpan. Di awal surat ini aku ingin langsung mengatakannya dengan jujur: Harum, maukah kamu menjadi pacarku?",
  body:
    "Aku berani mengucapkan ini sekarang bukan karena perasaan sesaat, melainkan karena aku sudah berpikir ke depannya harus melangkah seperti apa. Aku juga sudah melihat diriku sendiri dengan jujur—apakah memang kamu yang aku butuhkan atau tidak—dan jawabannya iya. Kalau kamu menerima ini, aku tidak akan mengganggu batasanmu maupun ruangmu; kita tetap pada kebebasan hidup kita masing-masing, sambil saling mendukung untuk terus berkembang.",
  reasonsTitle: "Alasan kenapa aku menyukaimu",
  reasons: [
    "Caramu tersenyum selalu membuat hariku terasa lebih ringan.",
    "Kamu tulus dan hangat pada siapa pun, tanpa terasa dibuat-buat.",
    "Bersamamu, hal-hal sederhana terasa istimewa.",
    "Kamu membuatku ingin menjadi versi diriku yang lebih baik.",
    "Dan yang paling utama: karena kamu adalah kamu.",
  ],
  closing:
    "Dengan segala kesungguhan dan keberanian yang kupunya, aku menyatakan perasaanku kepadamu. Apa pun jawabanmu nanti, aku akan menghargainya sepenuhnya.",
};
