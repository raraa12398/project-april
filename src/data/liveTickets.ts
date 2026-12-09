import { LiveTicket } from '../types/game';

export const LIVE_OFFICE_TICKETS: LiveTicket[] = [
  {
    id: 'tkt_noc_port',
    senderName: 'Raka (Admin NOC)',
    senderNpcId: 'npc_r02_raka',
    room: 'r02_noc',
    roomLabel: 'R.02 Ruang NOC',
    title: 'Port Switch A24 Kedip Merah',
    message:
      'Kak, barusan log NOC nunjukin port A24 di switch utama flapping terus. Tolong dicek ya!',
    rewardRp: 45_000,
    questionPrompt: 'Langkah tercepat cek penyebab port switch flapping saat ke R.02?',
    options: [
      {
        id: 'check_cable_log',
        label: 'Cek log interface & pastikan konektor RJ45 tidak kendor',
        correct: true,
        reply: 'Mantap Kak! Benar, klip RJ45-nya agak longgar dan langsung stabil setelah dikencangkan.',
      },
      {
        id: 'reboot_all_pc',
        label: 'Matikan seluruh PC karyawan satu lantai sekaligus',
        correct: false,
        reply: 'Waduh jangan matikan semua PC dong Kak, coba cek konektor & log switch-nya dulu!',
      },
    ],
  },
  {
    id: 'tkt_rec_printer',
    senderName: 'Sari (Resepsionis)',
    senderNpcId: 'npc_r06_sari',
    room: 'r06_reception',
    roomLabel: 'R.06 Resepsionis',
    title: 'Printer Tamu Antrian Macet',
    message:
      'Permisi Kak IT! Printer meja resepsionis nyangkut di status "Offline / Spooling", tamu lagi ngantre nih.',
    rewardRp: 40_000,
    questionPrompt: 'Bagaimana mengatasi antrian print yang nyangkut di Windows?',
    options: [
      {
        id: 'restart_spooler',
        label: 'Bersihkan antrian dokumen & restart service Print Spooler',
        correct: true,
        reply: 'Yeay langsung ngeprint lagi! Makasih banyak Kak, tamu jadi nggak nunggu lama!',
      },
      {
        id: 'format_ssd',
        label: 'Format ulang SSD PC Resepsionis sekarang juga',
        correct: false,
        reply: 'Eh jangan diformat datanya Kak! Cukup beresin antrian print & Print Spooler saja.',
      },
    ],
  },
  {
    id: 'tkt_meet_hdmi',
    senderName: 'Budi (Manager Proyek)',
    senderNpcId: 'npc_r05_budi',
    room: 'r05_meeting',
    roomLabel: 'R.05 Ruang Rapat',
    title: 'Layar Presentasi Ruang Rapat Gelap',
    message:
      'Halo tim IT, 5 menit lagi client call tapi layar Smart TV ruang rapat belum nampilin slide laptop.',
    rewardRp: 55_000,
    questionPrompt: 'Apa yang perlu dicek pertama kali agar laptop muncul di Smart TV?',
    options: [
      {
        id: 'input_extend',
        label: 'Pastikan kabel HDMI rapat, pilih Source HDMI yang benar & Win+P',
        correct: true,
        reply: 'Sip! Presentasi langsung muncul bening di Smart TV. Terima kasih gerak cepatnya!',
      },
      {
        id: 'unplug_router',
        label: 'Cabut kabel router server room biar lebih terang',
        correct: false,
        reply: 'Lho itu malah bikin internet kantor mati Kak! Cek HDMI input & Win+P saja.',
      },
    ],
  },
  {
    id: 'tkt_pantry_wifi',
    senderName: 'Reza (UI/UX Designer)',
    senderNpcId: 'npc_r10_reza',
    room: 'r10_pantry',
    roomLabel: 'R.10 Pantry & Lounge',
    title: 'Sinyal Wi-Fi Pantry Putus-Nyambung',
    message:
      'Kak, lagi ngopi sambil sync Figma di Pantry tapi koneksinya drop terus tiap 10 detik.',
    rewardRp: 45_000,
    questionPrompt: 'Cara paling tepat menstabilkan Wi-Fi di area Pantry?',
    options: [
      {
        id: 'roam_band',
        label: 'Cek channel interferensi / sambungkan ke SSID 5 GHz kantor',
        correct: true,
        reply: 'Wih langsung kencang 5 GHz-nya! Sync Figma beres dalam hitungan detik, makasih Kak!',
      },
      {
        id: 'wrap_foil',
        label: 'Bungkus laptop pakai aluminium foil biar sinyalnya memantul',
        correct: false,
        reply: 'Haha aluminium foil malah ngeblok sinyal Wi-Fi Kak! Coba cek channel & SSID 5 GHz.',
      },
    ],
  },
  {
    id: 'tkt_div_b_ip',
    senderName: 'Putri (Finance)',
    senderNpcId: 'npc_r08_putri',
    room: 'r08_client_b',
    roomLabel: 'R.08 Divisi B',
    title: 'Muncul Peringatan IP Conflict',
    message:
      'Kak IT, di pojok kanan bawah layar PC Keuangan muncul pop-up IP Address Conflict saat input gaji!',
    rewardRp: 60_000,
    questionPrompt: 'Solusi cepat agar PC Keuangan mendapat IP unik yang tidak bentrok?',
    options: [
      {
        id: 'dhcp_renew',
        label: 'Ubah ke Obtain IP Automatically (DHCP) & ipconfig /renew',
        correct: true,
        reply: 'Alhamdulillah aman! Input payroll bisa lanjut lancar tanpa bentrok IP lagi.',
      },
      {
        id: 'same_static',
        label: 'Set IP statik yang sama persis dengan Gateway 192.168.10.1',
        correct: false,
        reply: 'Waduh kalau pakai IP Gateway nanti satu kantor nggak bisa internetan Kak!',
      },
    ],
  },
  {
    id: 'tkt_kitchen_tab',
    senderName: 'Tina (Koordinator Dapur)',
    senderNpcId: 'npc_r11_tina',
    room: 'r11_kitchen',
    roomLabel: 'R.11 Dapur Karyawan',
    title: 'Tablet Menu Dapur Tidak Sinkron',
    message:
      'Kak, tablet daftar makan siang di Dapur tulisannya "No Internet". Padahal Wi-Fi kantor nyala.',
    rewardRp: 50_000,
    questionPrompt: 'Jika Wi-Fi tersambung tapi muncul "No Internet", apa yang dicek?',
    options: [
      {
        id: 'dns_gw',
        label: 'Cek alamat Gateway & DNS di pengaturan jaringan tablet',
        correct: true,
        reply: 'Bener banget, tadi DNS-nya salah ketik! Sekarang tablet menu sudah online lagi, makasih Kak!',
      },
      {
        id: 'dim_screen',
        label: 'Redupkan kecerahan layar tablet sampai 10%',
        correct: false,
        reply: 'Hehe bukan kecerahan layarnya Kak, DNS dan Gateway-nya yang perlu dicek!',
      },
    ],
  },
];
