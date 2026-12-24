'use strict';
// Isi surat dan animasi amplop

/* ================= SURAT ================= */
/* Ayat di bawah adalah parafrase bebas, bukan kutipan terjemahan resmi. */
// [GANTI] isi surat: [kategori, pesan pembuka, ayat, referensi]
const LETTERS = [
  ['Menguatkan', 'Kalau tahun ini terasa berat, kamu tidak memikulnya sendirian.', 'Jangan takut, sebab Aku menyertaimu. Aku akan menguatkan, menolong, dan menopangmu.', 'Yesaya 41:10'],
  ['Menguatkan', 'Natal juga untuk yang sedang lelah. Boleh kok berhenti sebentar.', 'Datanglah kepada-Ku, kamu yang lelah dan berbeban berat. Aku akan memberimu kelegaan.', 'Matius 11:28'],
  ['Menguatkan', 'Titipkan khawatirmu malam ini, lalu tidurlah lebih tenang.', 'Jangan cemas tentang apa pun. Bawa semuanya dalam doa dengan syukur, dan damai dari Allah akan menjaga hati serta pikiranmu.', 'Filipi 4:6-7'],
  ['Menguatkan', 'Untuk hati yang merindukan seseorang di Natal ini.', 'Tuhan dekat dengan orang yang patah hati, dan menyelamatkan mereka yang remuk jiwanya.', 'Mazmur 34:19'],
  ['Kabar Baik', 'Kabar paling hangat malam ini: kamu dikasihi.', 'Allah begitu mengasihi dunia sampai Ia memberikan Anak-Nya yang tunggal, supaya setiap orang yang percaya kepada-Nya beroleh hidup kekal.', 'Yohanes 3:16'],
  ['Kabar Baik', 'Ada sukacita besar, dan undangannya sampai ke kamu.', 'Jangan takut. Aku membawa kabar sukacita besar untuk semua orang: hari ini telah lahir bagimu Juruselamat, Kristus Tuhan.', 'Lukas 2:10-11'],
  ['Kabar Baik', 'Natal berarti Tuhan tidak memilih untuk tinggal jauh.', 'Anak itu akan disebut Imanuel, yang artinya: Allah menyertai kita.', 'Matius 1:23'],
  ['Kabar Baik', 'Kamu tidak perlu jadi sempurna dulu untuk diterima.', 'Allah membuktikan kasih-Nya: Kristus mati bagi kita ketika kita masih berdosa.', 'Roma 5:8'],
  ['Teguran', 'Sebelum membalas pesan yang bikin kesal, tarik napas dulu.', 'Cepatlah mendengar, lambat berbicara, dan lambat marah, sebab amarah manusia tidak menghasilkan kebenaran di hadapan Allah.', 'Yakobus 1:19-20'],
  ['Teguran', 'Mungkin ada satu maaf yang masih kamu tahan. Natal waktu yang baik untuk memberikannya.', 'Buanglah kepahitan dan kemarahan. Bersikaplah ramah dan saling mengampuni, seperti Allah telah mengampunimu di dalam Kristus.', 'Efesus 4:31-32'],
  ['Teguran', 'Boleh bangga dengan pencapaianmu, asal tetap rendah hati.', 'Kesombongan mendahului kehancuran, dan tinggi hati mendahului kejatuhan.', 'Amsal 16:18'],
  ['Teguran', 'Lampu dan kado itu indah, tapi sudahkah ada ruang untuk sesama?', 'Orang yang berkata mengasihi Allah tetapi membenci saudaranya adalah pendusta.', '1 Yohanes 4:20']
];
let lastLetter = -1;
// [GANTI] paragraf per kategori. Nama kategori harus sama dengan di LETTERS
const BODY = {
  'Menguatkan': 'Mungkin tidak semua perjuanganmu dilihat orang: bangun pagi saat hati berat, tetap bertanggung jawab, dan tetap berbuat baik ketika kamu sendiri sedang lelah. Lelah bukan tanda imanmu lemah. Kamu manusia, dan Tuhan tidak menunggumu kuat dulu untuk mendekat.',
  'Kabar Baik': 'Para gembala hanyalah orang biasa yang sedang bekerja di malam hari, tetapi merekalah yang pertama mendengar kabar Natal. Tidak ada orang yang terlalu biasa, terlalu jauh, atau terlalu terlambat untuk diundang. Undangan itu juga untukmu.',
  'Teguran': 'Teguran ini bukan untuk membuatmu merasa kecil. Orang yang dikasihi justru diajak bertumbuh. Coba jujur sebentar: adakah sikap, ucapan, atau kebiasaan tahun ini yang perlu kamu akui dan perbaiki? Mulai dari satu hal saja, dan mulai minggu ini.'
};
// [GANTI] paragraf tambahan. Urutannya mengikuti LETTERS, jumlahnya harus sama
const EXTRA = [
  'Ada doa yang belum terjawab dan rencana yang tidak jadi. Itu boleh disedihkan. Tetapi jalanmu belum selesai.',
  'Di libur ini, beri dirimu izin untuk diam, tidur cukup, dan berdoa dengan kata-kata sederhana.',
  'Coba tulis hal yang paling membuatmu cemas, doakan satu per satu, lalu sebutkan tiga hal yang masih bisa kamu syukuri.',
  'Kursi yang kosong bisa terasa sangat sunyi. Rindumu tidak perlu disembunyikan. Ceritakan kenangannya kepada orang yang kamu percaya.',
  'Kasih itu tidak bergantung pada nilai, pekerjaan, atau pendapat orang tentangmu. Kamu boleh menerimanya apa adanya.',
  'Semoga sukacita itu tetap tinggal ketika lampu pohon sudah dipadamkan dan hari biasa datang lagi.',
  'Imanuel berarti kamu ditemani: di rumah yang ramai, di kamar yang sepi, maupun di perjalanan yang belum jelas ujungnya.',
  'Kamu tidak harus membereskan seluruh hidupmu malam ini. Datang saja dulu, dengan jujur.',
  'Sering kali orang tidak butuh jawaban cepat darimu. Mereka butuh didengar sampai selesai.',
  'Mengampuni bukan berarti membenarkan yang salah. Itu berarti luka tersebut tidak lagi mengatur sikapmu.',
  'Ingat siapa saja yang sudah menolongmu sampai di titik ini, lalu ucapkan terima kasih kepada salah satunya.',
  'Mungkin ada orang di dekatmu yang merayakan Natal sendirian. Sebuah pesan atau ajakan makan bisa sangat berarti.'
];

function openMail() {
  const env = el('button', '', 'amplop');
  env.type = 'button'; env.setAttribute('aria-label', 'Buka surat');
  // Lapisan digambar berurutan dari belakang ke depan, semuanya warna solid
  env.innerHTML = '<svg viewBox="0 0 300 200" aria-hidden="true">'
    + '<rect width="300" height="200" rx="10" fill="#e2c48b"/>'
    + '<polygon class="tutup-buka" points="0,2 300,2 150,-112" fill="#cda35f"/>'
    + '<g class="kertas"><rect x="22" y="14" width="256" height="172" rx="6" fill="#fffdf6"/><path d="M42 42H258M42 64H258M42 86H258M42 108H220" stroke="#d8cbb0" stroke-width="3"/></g>'
    + '<path d="M0 0L150 116L300 0V190Q300 200 290 200H10Q0 200 0 190Z" fill="#d9b574"/>'
    + '<path d="M4 196L120 100M296 196L180 100" stroke="#c49c5c" stroke-width="2" fill="none"/>'
    + '<polygon class="tutup" points="0,0 300,0 150,122" fill="#cda35f"/>'
    + '<circle class="segel" cx="150" cy="118" r="24" fill="#c8323c"/></svg>';
  env.onclick = () => {
    env.disabled = true;
    const part = c => env.querySelector('.' + c);
    const move = (c, from, to, duration, delay) => part(c).animate([{ transform: from }, { transform: to }], { duration, delay, easing: 'ease-in-out', fill: 'forwards' });
    move('segel', 'scale(1)', 'scale(0)', 250, 0);
    move('tutup', 'scaleY(1)', 'scaleY(0)', 300, 200);
    move('tutup-buka', 'scaleY(0)', 'scaleY(1)', 300, 500);
    move('kertas', 'translateY(0px)', 'translateY(-108px)', 900, 800).onfinish = () => setTimeout(() => {
      const open = () => env.isConnected && !$('modal').classList.contains('hide');
      if (!open()) return;
      // kartu bergeser keluar lalu masuk lagi, tanpa efek transparan
      $('card').animate([{ transform: 'none' }, { transform: 'translateY(100vh)' }], { duration: 350, easing: 'ease-in' }).onfinish = () => {
        if (!open()) return;
        readMail();
        $('card').scrollTop = 0;
        $('card').animate([{ transform: 'translateY(100vh)' }, { transform: 'none' }], { duration: 550, easing: 'ease-out' });
      };
    }, 500);
  };
  openModal([el('h2', 'Ketuk surat untuk membuka'), env], [['Nanti dulu', closeModal, true]]);
}
function readMail() {
  lastLetter = randomIndex(LETTERS.length, lastLetter);
  const [cat, msg, verse, ref] = LETTERS[lastLetter];
  seen.mail = true; updateQuest();
  const q = el('blockquote', verse);
  q.append(el('cite', ref));
  const a = el('article');
  a.append(el('span', cat, 'badge'), el('h2', 'Untuk ' + playerName), el('p', msg), el('p', EXTRA[lastLetter]), el('p', BODY[cat]), q,
    // [GANTI] catatan ayat dan salam penutup surat
    el('small', 'Ayat diparafrasekan. Baca bunyi lengkapnya di Alkitabmu.'), el('p', 'Selamat Natal. Kiranya damai Tuhan menjaga hati dan rumahmu.'));
  openModal([a], [['Ambil surat lain', openMail, true], ['Simpan surat', closeModal]]);
}
