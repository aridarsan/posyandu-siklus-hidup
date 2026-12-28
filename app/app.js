
;
const pad2 = n => String(n).padStart(2,'0');
const isoD = d => `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
const BLN_FULL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
let NOW_ISO = isoD(new Date()), TODAY = new Date(NOW_ISO), YM_NOW = NOW_ISO.slice(0,7), YEAR = +NOW_ISO.slice(0,4);
const ymAdd = (ym,k) => { const [y,m]=ym.split('-').map(Number), t=y*12+m-1+k; return `${Math.floor(t/12)}-${pad2(t%12+1)}`; };
const ymLabel = ym => `${BLN_FULL[+ym.slice(5)-1]} ${ym.slice(0,4)}`;
let PERIODE = ymLabel(YM_NOW);
function setNow(iso){ NOW_ISO=iso; TODAY=new Date(iso); YM_NOW=iso.slice(0,7); YEAR=+iso.slice(0,4); PERIODE=ymLabel(YM_NOW); CUR=TODAY.getMonth(); LAST_FULL=CUR-1; }
/** Jalankan fn seolah-olah hari ini = iso dan riwayat hanya sebelum bulan itu (untuk ubah data lama). */
function atDate(iso,p,fn){ const T=TODAY, H=p.hist; TODAY=new Date(iso); p.hist=H.filter(h=>h.ym<iso.slice(0,7)); try { return fn(); } finally { TODAY=T; p.hist=H; } }

/* ---------- icons ---------- */
const IC = {
  cloud:'M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z',
  cloudoff:'M2 2l20 20M5.8 5.8A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.3-.2M21.5 16.5A4.5 4.5 0 0 0 17.5 10h-1.8A7 7 0 0 0 9.3 5.1',
  refresh:'M21 12a9 9 0 1 1-2.6-6.4L21 8M21 3v5h-5',
  edit:'M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4',
  trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  table:'M3 5h18v14H3zM3 10h18M3 15h18M9 5v14',
  bell:'M6 8a6 6 0 1 1 12 0c0 7 3 8.5 3 8.5H3S6 15 6 8M10.3 20.5a1.9 1.9 0 0 0 3.4 0',
  gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  book:'M2.5 4.5h6a3.5 3.5 0 0 1 3.5 3.5v12.5a2.5 2.5 0 0 0-2.5-2.5h-7zM21.5 4.5h-6A3.5 3.5 0 0 0 12 8v12.5a2.5 2.5 0 0 1 2.5-2.5h7z',
  help:'M3.5 18v-5.5a8.5 8.5 0 0 1 17 0V18M20.5 18.5a2 2 0 0 1-2 2h-1v-6h3zM3.5 18.5a2 2 0 0 0 2 2h1v-6h-3z',
  bolt:'M13.5 2 4 13.5h7.5L10.5 22 20 10.5h-7.5z',
  x:'M6 6l12 12M18 6 6 18',
  g_bumil:'M12 2.5a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4zM10 21.5v-6.2c-1.3-1-1.8-2.9-1-4.5l.9-1.8h3.6c.9 0 1.5.5 1.8 1.2 2 .7 2.8 2.8 1.8 4.6-.5.9-1.3 1.4-2.3 1.6V21.5',
  g_balita:'M12 21a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM9.5 12.5h.01M14.5 12.5h.01M10 16.2c1.2.9 2.8.9 4 0M12 6c0-1.6 1-2.6 2.5-2.6',
  g_usek:'M4 6.5 12 3l8 3.5-8 3.5zM7 8v5.5c1.5 1.5 3.2 2 5 2s3.5-.5 5-2V8M20 6.5V12',
  g_uspro:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21a7.5 7.5 0 0 1 15 0',
  g_lansia:'M10 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8.5 21.5l1.6-6.5-2.3-2.8 1.2-3.7h2.3l2 3.2 2.2 1M17 12.5v9M15.5 12.5c0-1.2 1.5-1.6 1.5 0',
  home:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  visit:'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-5h4v5',
  chart:'M4 20V11M10 20V5M16 20v-8M21 20H3',
  food:'M3 11h18a9 9 0 0 1-18 0zM8 7c0-1.5 1.5-1.5 1.5-3M13 7c0-1.5 1.5-1.5 1.5-3',
  users:'M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 20v-1a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  upload:'M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  download:'M12 3v12M7 10l5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  alert:'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  right:'M9 6l6 6-6 6', left:'M15 6l-6 6 6 6', pause:'M9 5v14M15 5v14', play:'M8 5l11 7-11 7z', share:'M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2', appdl:'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM12 7v7M9 11.5l3 3 3-3M10 18.5h4', back:'M15 6l-6 6 6 6', check:'M5 12l5 5L20 7', plus:'M12 5v14M5 12h14',
  eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  cal:'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  steth:'M5 3v6a5 5 0 0 0 10 0V3M10 14v2a5 5 0 0 0 10 0v-2M20 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6',
  logout:'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  phone:'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
};
const ic = (n,c='') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
/* Logo resmi SIPUSPA (jangan diubah warna/proporsinya): horizontal = kepala aplikasi, bertumpuk = layar muat, putih = di atas hijau */
const LOGO = {
  h: `<img class="lg-h" src="img/sipuspa/sipuspa-logo-horizontal.svg" alt="SIPUSPA">`,
  v: `<img class="lg-v" src="img/sipuspa/sipuspa-logo-bertumpuk.svg" alt="SIPUSPA">`,
  w: `<img class="lg-w" src="img/sipuspa/sipuspa-logo-keterangan-putih.svg" alt="SIPUSPA, Posyandu Panumbangan">`,
};

/* ---------- groups ---------- */
const GROUPS = {
  bumil:{label:'Ibu Hamil',short:'Bumil'},
  balita:{label:'Bayi & Balita',short:'Balita'},
  usek:{label:'Usia Sekolah & Remaja',short:'Remaja'},
  uspro:{label:'Usia Produktif',short:'Produktif'},
  lansia:{label:'Lansia',short:'Lansia'},
};

let W = [], MY_POS = '', BIDAN_POS = [], POSN = [];
const S = { role:'kader', tab:'balita', pos:'Semua', form:{}, logged:false };
/* data dari server (Google Sheet lewat Apps Script) */
const D = { user:null, puskesmas:'', kontak:'', counts:{}, targets:{}, rekapY:{}, pmtY:{}, rekap:null, pmt:null, rujukan:null, kunjungan:null, users:null };
const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function normH(h){ const o={...h, b:BLN[+h.ym.slice(5)-1]}; ['bb','tb','lila','lk','gd','lp','hb','td'].forEach(k=>{ if(o[k]==null||o[k]==='') delete o[k]; }); return o; }
function normW(x){ const o={...x}; o._raw=x; o.ukur=x.last?normH(x.last):null; delete o.last; o.hist=o.hist||[]; o.flags=(Array.isArray(x.flags)?x.flags:[]).map(f=>[['ok','warn','bad','info'].includes(f[0])?f[0]:'warn',esc(f[1])]); o.kn=x.kn||{}; o.kf=x.kf||{};
  o.done = x.periksaTerakhir===YM_NOW; if(!o.hamil) o.hamil=false; o.nama=esc(o.nama); o.alamat=esc([x.alamat,x.rtrw&&`RT/RW ${x.rtrw}`,x.desa].filter(Boolean).join(', ')); o.ortu=esc(o.ortu); if(o.ukur&&!o.flags.length&&x.last.ym!==x.periksaTerakhir) o.flags=flagsAwal(o); return o; }
/** Tanda risiko dari pengukuran awal hasil impor (belum pernah dinilai saat diimpor). */
function flagsAwal(p){ const h=p.ukur, H=p.hist, [s,d]=String(h.td||'').split('/').map(Number), v={};
  ['bb','tb','lila','lk','gd','lp','hb'].forEach(k=>{ if(h[k]!=null) v[k]=+h[k]; }); if(s&&d){ v.tds=s; v.tdd=d; }
  let t=h.tanggal||h.ym+'-15'; if(p.hamil&&p.hpht>t) t=p.hpht; if(t<p.lahir) t=p.lahir;
  try{ p.ukur=null; p.hist=[]; return atDate(t,p,()=>flagsFrom(compute(groupOf(p),v,p),v)); } catch(e){ console.warn('flagsAwal',e); return []; } finally{ p.ukur=h; p.hist=H; } }
function putW(x){ const o=normW(x), i=W.findIndex(p=>p.id===o.id); if(i>=0){ const old=W[i]; if(old._det){ o.hist=old.hist; o.kv=old.kv; o._det=true; } W[i]=o; } else W.push(o); return o; }
const findW = id => W.find(x=>x.id===id);
/* pemuatan data saat halaman dibuka */
const LOAD={};
function need(key,loader){ if(LOAD[key]==='ok') return true; if(LOAD[key]!=='busy'){ LOAD[key]='busy'; loader().then(()=>{ LOAD[key]='ok'; render(); }).catch(err=>{ delete LOAD[key]; apiFail(err); if(err.code!=='AUTH') $('#root .main') && ($('#root .main').innerHTML=`<div class="card"><h2>Gagal memuat data</h2><p class="sub">${esc(err.message)}</p><button class="btn mt12" data-act="reload">Coba lagi</button></div>`); }); } return false; }
const loadingHtml = (t='Memuat data…') => `<div class="card" style="text-align:center;padding:48px 16px"><div class="spin"></div><div class="muted mt12">${t}</div></div>`;
/** Data warga lengkap: dari memori bila ada, bila tidak ambil wargaDetail (dipakai dari daftar ringkas admin). */
async function fullW(id){
  const p=findW(id); if(p) return p;
  const d=await api('wargaDetail',{id}), w=putW(d.warga); w.hist=d.hist.map(normH); w.kv=d.kunjungan; w._det=true; LOAD['det:'+id]='ok'; return w;
}
function ensureDetail(id){ return need('det:'+id, async()=>{
  const pw=findW(id); if(pw?._pending){ pw.hist=pw.hist||[]; pw.kv=pw.kv||[]; return; } // didaftarkan offline, belum ada di server
  let d; try{ d=await api('wargaDetail',{id}); }
  catch(e){ const p=findW(id); if(e.code!=='NETWORK'||!p) throw e; // offline & riwayat belum pernah dibuka: pakai data terakhir saja
    if(!p.hist?.length) p.hist=p.ukur?[p.ukur]:[]; p.kv=p.kv||[]; p._partial=true; histTertunda(p); return; }
  const p=putW(d.warga); p.hist=d.hist.map(normH); p.kv=d.kunjungan; p._det=true; delete p._partial; histTertunda(p); }); }
async function loadRekap(){ D.rekap=await api('rekapTahun',{year:YEAR}); buildSER(); }

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const ageM = p => { const b=new Date(p.lahir); return (TODAY.getFullYear()-b.getFullYear())*12+(TODAY.getMonth()-b.getMonth())-(TODAY.getDate()<b.getDate()?1:0); };
const ageTxt = p => { const m=ageM(p); if(m<1) return `${hariSejak(p.lahir)} hari`; return m<24?`${m} bulan`:(m<72?`${Math.floor(m/12)} th ${m%12} bln`:`${Math.floor(m/12)} tahun`); };
const groupOf = p => p.hamil?'bumil':(ageM(p)<72?'balita':ageM(p)<216?'usek':ageM(p)<720?'uspro':'lansia');
const initials = n => n.split(' ').slice(0,2).map(s=>s[0]).join('');
const maskNik = n => n.slice(0,4)+' •••• •••• '+n.slice(12);
const fmt = n => n==null?'–':typeof n==='string'?n:n.toLocaleString('id-ID');
const pct = (a,b) => b? Math.round(a/b*100):0;
const last = p => p.hist.length?p.hist[p.hist.length-1]:(p.ukur||{});
function toast(msg,err){const t=$('#toast');t.classList.toggle('err',!!err);t.innerHTML=ic(err?'alert':'check')+msg;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),err?4800:2600)}
function interp(tbl,x){const ks=Object.keys(tbl).map(Number).sort((a,b)=>a-b);if(x<=ks[0])return tbl[ks[0]];if(x>=ks[ks.length-1])return tbl[ks[ks.length-1]];for(let i=0;i<ks.length-1;i++){if(x>=ks[i]&&x<=ks[i+1]){const t=(x-ks[i])/(ks[i+1]-ks[i]);return tbl[ks[i]]+t*(tbl[ks[i+1]]-tbl[ks[i]])}}}

const HC={L:{0:34.5,3:40.5,6:43.3,12:46.1,24:48.3,36:49.5,48:50.4,60:51.0},P:{0:33.9,3:39.5,6:42.2,12:45.0,24:47.2,36:48.5,48:49.4,60:50.1}};
const R = (tone,text,col) => ({tone,text,col});

/* ---------- Buku KIA 2024 (Kemenkes RI) ---------- */
const KIA = {
  // KBM = Kenaikan BB Minimal (g) dari bulan lalu, KMS 0–2 th per jenis kelamin; 2–5 th = 200 g
  KBM:{L:[null,800,900,800,600,500,400,400,300,300,300,300,200],P:[null,800,900,800,600,500,400,300,300,300,300,200,200]},
  kbm(s,m){ if(m<1) return null; if(m>12) return 200; return this.KBM[s][m]; },
  dev: [[1, 3, "29 hari – 3 bulan", ["Mengangkat kepala mandiri hingga setinggi 45 derajat", "Menggerakkan kepala dari kiri/kanan ke tengah", "Melihat dan menatap wajah anda", "Mengoceh spontan atau bereaksi dengan mengoceh", "Suka tertawa keras", "Bereaksi terkejut terhadap suara keras", "Membalas tersenyum ketika diajak bicara/tersenyum", "Mengenal ibu dengan penglihatan, penciuman, pendengaran, kontak"]], [3, 6, "3 – 6 bulan", ["Berbalik dari telungkup ke telentang", "Mengangkat kepala secara mandiri hingga tegak 90°", "Mempertahankan posisi kepala tetap tegak dan stabil", "Menggenggam mainan kecil atau mainan bertangkai", "Meraih benda yang ada dalam jangkauannya", "Mengamati tangannya sendiri", "Berusaha memperluas pandangan", "Mengarahkan matanya pada benda-benda kecil", "Mengeluarkan suara gembira bernada tinggi atau memekik", "Tersenyum ketika melihat mainan/gambar yang menarik saat bermain sendiri"]], [6, 9, "6 – 9 bulan", ["Duduk secara mandiri", "Belajar berdiri, kedua kakinya menyangga sebagian berat badan", "Merangkak meraih mainan atau mendekati seseorang", "Memindahkan benda dari satu tangan ke tangan lainnya", "Memungut 2 benda, kedua tangan pegang 2 benda pada saat bersamaan", "Memungut benda sebesar kacang dengan cara meraup", "Bersuara tanpa arti, mamama, bababa, dadada, tatatata", "Mencari mainan/benda yang dijatuhkan", "Bermain tepuk tangan/Cilukba", "Bergembira dengan melempar benda"]], [9, 12, "9 – 12 bulan", ["Mengangkat badannya ke posisi berdiri", "Belajar berdiri selama 30 detik atau berpegangan di kursi", "Dapat berjalan dengan dituntun", "Mengulurkan lengan/badan untuk meraih mainan yang diinginkan", "Menggenggam erat pensil", "Memasukkan benda ke mulut", "Mengulang menirukan bunyi yang didengar", "Menyebut 2-3 suku kata yang sama tanpa arti", "Mengeksplorasi sekitar, ingin tahu, ingin menyentuh apa saja", "Bereaksi terhadap suara yang perlahan atau bisikan", "Senang diajak bermain Cilukba", "Mengenal anggota keluarga, takut pada orang yang belum dikenal"]], [12, 18, "12 – 18 bulan", ["Berdiri sendiri tanpa berpegangan", "Membungkuk memungut mainan kemudian berdiri kembali", "Berjalan mundur lima langkah", "Memanggil ayah dengan kata ”papa”, memanggil ibu dengan kata ”mama”", "Menumpuk dua kubus", "Memasukkan kubus di kotak", "Menunjuk apa yang diinginkan tanpa menangis/merengek, anak bisa mengeluarkan suara yang menyenangkan atau menarik tangan ibu", "Memperlihatkan rasa cemburu/bersaing"]], [18, 24, "18 – 24 bulan", ["Berdiri sendiri tanpa berpegangan 30 detik", "Berjalan tanpa terhuyung-huyung", "Menumpuk 4 buah kubus", "Memungut benda kecil dengan ibu jari dan jari telunjuk", "Menggelindingkan bola ke arah sasaran", "Menyebut 3 – 6 kata yang mempunyai arti", "Membantu/menirukan pekerjaan rumah tangga", "Memegang cangkir sendiri, belajar makan-minum sendiri"]], [24, 36, "2 – 3 tahun", ["Jalan naik tangga sendiri", "Bermain dan menendang bola kecil", "Mencoret-coret pensil pada kertas", "Bicara dengan baik, menggunakan 2 kata", "Menunjuk 1 atau lebih bagian tubuhnya ketika diminta", "Melihat gambar dan dapat menyebut dengan benar nama 2 benda atau lebih", "Membantu memungut mainannya sendiri atau membantu mengangkat piring jika diminta", "Makan nasi sendiri tanpa banyak tumpah", "Melepas pakaiannya sendiri"]], [36, 48, "3 – 4 tahun", ["Berdiri 1 kaki 2 detik", "Melompat kedua kaki diangkat", "Mengayuh sepeda roda tiga", "Menggambar garis lurus", "Menumpuk 8 buah kubus", "Mengenal 2-4 warna", "Menyebut nama, umur, tempat", "Mengerti arti kata di atas, di bawah, di depan", "Mendengarkan cerita", "Mencuci dan mengeringkan tangan sendiri", "Bermain bersama teman, mengikuti aturan permainan", "Mengenakan sepatu sendiri", "Mengenakan celana panjang, kemeja, baju"]], [48, 60, "4 – 5 tahun", ["Berdiri 1 kaki 6 detik", "Melompat-lompat 1 kaki", "Menari", "Menggambar tanda silang", "Menggambar lingkaran", "Menggambar orang dengan 3 bagian tubuh", "Mengancing baju atau pakaian boneka", "Menyebut nama lengkap tanpa dibantu", "Senang menyebut kata-kata baru", "Senang bertanya tentang sesuatu", "Menjawab pertanyaan dengan kata-kata yang benar", "Bicara yang mudah dimengerti", "Membandingkan/membedakan sesuatu dari ukuran dan bentuknya", "Menyebut angka, menghitung jari"]], [60, 72, "5 – 6 tahun", ["Berjalan lurus", "Berdiri dengan 1 kaki selama 11 detik", "Menggambar dengan 6 bagian, menggambar orang lengkap", "Menangkap bola kecil dengan kedua tangan", "Menggambar segi empat", "Mengerti arti lawan kata", "Mengerti pembicaraan yang menggunakan 7 kata atau lebih", "Menjawab pertanyaan tentang benda terbuat dari apa dan kegunaannya", "Mengenal angka, bisa menghitung angka 5 -10", "Mengenal warna-warni", "Mengungkapkan simpati", "Mengikuti aturan permainan", "Berpakaian sendiri tanpa dibantu"]]],
  devBand(m){ return this.dev.find(b=>m>=b[0]&&m<b[1]); },
  bahayaBalita:[['b_demam','Demam / panas tinggi'],['b_diare','Diare'],['b_kejang','Kejang'],['b_muntah','Muntah-muntah'],['b_telinga','Bengkak nyeri di belakang telinga'],['b_darah','Perdarahan di hidung / kulit / BAB'],['b_sesak','Sesak napas'],['b_biru','Tampak biru (sianosis)'],['b_minum','Tidak bisa minum']],
  bahayaHamil:{
    1:[['h_demam','Demam tinggi'],['h_nyeri','Nyeri perut hebat'],['h_mual','Mual dan muntah hebat'],['h_darah','Perdarahan'],['h_kencing','Sakit saat kencing / keputihan / gatal']],
    2:[['h_pusing','Pusing / sakit kepala berat'],['h_kabur','Pandangan kabur'],['h_darah','Perdarahan'],['h_cairan','Cairan jalan lahir banyak / berbau'],['h_nyeri','Nyeri perut hebat'],['h_napas','Napas pendek, jantung berdebar'],['h_demam','Demam tinggi'],['h_muntahdarah','Muntah darah'],['h_kencing','Sakit saat kencing / keputihan / gatal']],
    3:[['h_pusing','Pusing / sakit kepala berat'],['h_darah','Perdarahan hebat'],['h_nyeri','Nyeri perut hebat di antara kontraksi'],['h_ketuban','Ketuban pecah tanpa kontraksi'],['h_gerak','Gerakan bayi tidak ada / < 10 kali dalam 12 jam']]},
  imun:[[0,'0 bln','Hepatitis B (HB0) < 24 jam'],[1,'1 bln','BCG · Polio tetes 1'],[2,'2 bln','DPT-HB-Hib 1 · Polio tetes 2 · PCV 1 · Rotavirus 1'],[3,'3 bln','DPT-HB-Hib 2 · Polio tetes 3 · PCV 2 · Rotavirus 2'],[4,'4 bln','DPT-HB-Hib 3 · Polio tetes 4 · Polio suntik (IPV) 1 · Rotavirus 3'],[9,'9 bln','Campak-Rubela (MR) · Polio suntik (IPV) 2'],[10,'10 bln','Japanese Encephalitis (hanya daerah endemis)'],[12,'12 bln','PCV 3'],[18,'18 bln','DPT-HB-Hib lanjutan · Campak-Rubela lanjutan']],
  gain(imt){ return imt<18.5?'12,5–18 kg':imt<25?'11,5–16 kg':imt<30?'7–11,5 kg':'5–9 kg'; },
};
KIA.kn=[[1,'KN1','6–48 jam',0.25,2],[2,'KN2','Hari 3–7',3,7],[3,'KN3','Hari 8–28',8,28]];
KIA.kf=[[1,'KF1','6 jam – 2 hari',0.25,2],[2,'KF2','Hari 3–7',3,7],[3,'KF3','Hari 8–28',8,28],[4,'KF4','Hari 29–42',29,42]];
KIA.bahayaNeo=[['n_demam','Demam / panas tinggi'],['n_dingin','Badan dingin'],['n_kuning','Kulit dan mata kuning'],['n_lemah','Lemah'],['n_kejang','Kejang'],['n_sesak','Sesak napas'],['n_menyusu','Tidak mau menyusu'],['n_muntah','Muntah-muntah'],['n_diare','Diare'],['n_rintih','Menangis / merintih terus-menerus'],['n_pusat','Tali pusat merah, berbau, bernanah'],['n_tinja','Tinja berwarna pucat']];
KIA.bahayaNifas=[['f_darah','Perdarahan lewat jalan lahir'],['f_cairan','Cairan berbau dari jalan lahir'],['f_demam','Demam lebih dari 2 hari'],['f_payudara','Payudara bengkak, merah, sakit'],['f_preek','Nyeri ulu hati, sakit kepala, pandangan kabur, kejang, bengkak'],['f_sedih','Sedih, murung, menangis tanpa sebab']];
KIA.lab=k=>([...KIA.bahayaBalita,...KIA.bahayaNeo,...KIA.bahayaNifas,...Object.values(KIA.bahayaHamil).flat()].find(x=>x[0]===k)||[0,k])[1];
const img = k => `img/kia/${k}.webp`;
const hariSejak = d => Math.floor((TODAY-new Date(d))/864e5);
const fmtD = d => d.toLocaleDateString('id-ID',{day:'numeric',month:'short'});
/* Antigen imunisasi bayi & baduta, Buku KIA 2024: [nama, umur pemberian (bulan)] — sama dengan ANTIGEN di Config.gs */
const ANTIGEN=[['HB0',0],['BCG',1],['Polio 1',1],['DPT-HB-Hib 1',2],['Polio 2',2],['PCV 1',2],['Rotavirus 1',2],['DPT-HB-Hib 2',3],['Polio 3',3],['PCV 2',3],['Rotavirus 2',3],['DPT-HB-Hib 3',4],['Polio 4',4],['IPV 1',4],['Rotavirus 3',4],['MR',9],['IPV 2',9],['JE',10],['PCV 3',12],['DPT-HB-Hib lanjutan',18],['MR lanjutan',18]];
const IDL=['HB0','BCG','Polio 1','Polio 2','Polio 3','Polio 4','DPT-HB-Hib 1','DPT-HB-Hib 2','DPT-HB-Hib 3','IPV 1','MR'];
const IMUN_OPSI=['JE']; // hanya daerah endemis: tidak dihitung "belum"
/** Riwayat imunisasi anak {antigen: tanggal | 'Buku KIA'}, tanpa catatan dari pemeriksaan yang sedang diubah. */
function imunHist(p){
  const H=Object.assign({},p.imun||{}), e=S.form&&S.form.pid===p.id?S.form.edit:null;
  if(e){ (e.data?.imun||[]).forEach(k=>{ if(H[k]===e.tanggal) delete H[k]; }); (e.data?.imunLalu||[]).forEach(k=>{ if(H[k]==='Buku KIA') delete H[k]; }); }
  return H;
}
const imunTgl = h => h==='Buku KIA'?'Buku KIA':fmtD(new Date(h));
const isNeo = p => !p.hamil && hariSejak(p.lahir)<=28;
const isNifas = p => !!p.nifas && hariSejak(p.nifas)<=42;
function visitState(list,lahir,done){ const day=hariSejak(lahir), add=n=>new Date(new Date(lahir).getTime()+n*864e5);
  return list.map(([n,k,lbl,a,b])=>({n,k,lbl,a,b,from:add(Math.ceil(a)),to:add(b),st:done&&done[n]?'done':day>b?'miss':day>=Math.floor(a)?'now':'next'})); }
function visitHtml(list,lahir,done,what){
  return `<div class="imun">${visitState(list,lahir,done).map(v=>`<div class="r ${v.st==='now'?'next':v.st==='next'?'fut':''}"><span class="age">${v.k}</span><span>${v.lbl} ${what}</span>${v.st==='done'?`<span class="chip ok">${ic('check')}${fmtD(new Date(done[v.n]))}</span>`:v.st==='now'?`<span class="chip pri">Sekarang · s.d. ${fmtD(v.to)}</span>`:v.st==='miss'?`<span class="chip warn">Terlewat</span>`:`<span class="chip">Mulai ${fmtD(v.from)}</span>`}</div>`).join('')}</div>`;
}
function nextVisit(list,lahir,done){ const v=visitState(list,lahir,done).find(x=>x.st==='now'||x.st==='next'); return v?`${v.k} ${v.st==='now'?`sekarang, s.d. ${fmtD(v.to)}`:`mulai ${fmtD(v.from)}`}`:'Kunjungan selesai'; }
const bahayaFor = (p,g) => g==='balita' ? (isNeo(p)?KIA.bahayaNeo:KIA.bahayaBalita) : isNifas(p) ? KIA.bahayaNifas : g==='bumil' ? KIA.bahayaHamil[triOf(mingguHamil(p))] : null;
const mingguHamil = p => Math.floor((TODAY-new Date(p.hpht))/(7*864e5));
const triOf = w => w<=12?1:w<=24?2:3;   // Buku KIA: TM I ≤ 12 mgg, TM II 12–24 mgg, TM III > 24 mgg
const nf = (x,d=1) => x.toFixed(d).replace('.',',');
function bhGrid(list,v,key='bh',ro=false){
  return `<div class="bh${ro?' ro':''}">${list.map(([k,l])=>`<label><img src="${img(k)}" alt="" loading="lazy">${ro?'':`<input type="checkbox" data-${key}="${k}" ${(v||[]).includes(k)?'checked':''} aria-label="${l}">`}<span>${l}</span></label>`).join('')}</div>`;
}
/* ---------- Standar Antropometri Anak — Permenkes No. 2 Tahun 2020 ---------- */
const PMK = {"wfa_L":{"0":[2.1,2.5,2.9,3.3,3.9,4.4,5.0],"1":[2.9,3.4,3.9,4.5,5.1,5.8,6.6],"2":[3.8,4.3,4.9,5.6,6.3,7.1,8.0],"3":[4.4,5.0,5.7,6.4,7.2,8.0,9.0],"4":[4.9,5.6,6.2,7.0,7.8,8.7,9.7],"5":[5.3,6.0,6.7,7.5,8.4,9.3,10.4],"6":[5.7,6.4,7.1,7.9,8.8,9.8,10.9],"7":[5.9,6.7,7.4,8.3,9.2,10.3,11.4],"8":[6.2,6.9,7.7,8.6,9.6,10.7,11.9],"9":[6.4,7.1,8.0,8.9,9.9,11.0,12.3],"10":[6.6,7.4,8.2,9.2,10.2,11.4,12.7],"11":[6.8,7.6,8.4,9.4,10.5,11.7,13.0],"12":[6.9,7.7,8.6,9.6,10.8,12.0,13.3],"13":[7.1,7.9,8.8,9.9,11.0,12.3,13.7],"14":[7.2,8.1,9.0,10.1,11.3,12.6,14.0],"15":[7.4,8.3,9.2,10.3,11.5,12.8,14.3],"16":[7.5,8.4,9.4,10.5,11.7,13.1,14.6],"17":[7.7,8.6,9.6,10.7,12.0,13.4,14.9],"18":[7.8,8.8,9.8,10.9,12.2,13.7,15.3],"19":[8.0,8.9,10.0,11.1,12.5,13.9,15.6],"20":[8.1,9.1,10.1,11.3,12.7,14.2,15.9],"21":[8.2,9.2,10.3,11.5,12.9,14.5,16.2],"22":[8.4,9.4,10.5,11.8,13.2,14.7,16.5],"23":[8.5,9.5,10.7,12.0,13.4,15.0,16.8],"24":[8.6,9.7,10.8,12.2,13.6,15.3,17.1],"25":[8.8,9.8,11.0,12.4,13.9,15.5,17.5],"26":[8.9,10.0,11.2,12.5,14.1,15.8,17.8],"27":[9.0,10.1,11.3,12.7,14.3,16.1,18.1],"28":[9.1,10.2,11.5,12.9,14.5,16.3,18.4],"29":[9.2,10.4,11.7,13.1,14.8,16.6,18.7],"30":[9.4,10.5,11.8,13.3,15.0,16.9,19.0],"31":[9.5,10.7,12.0,13.5,15.2,17.1,19.3],"32":[9.6,10.8,12.1,13.7,15.4,17.4,19.6],"33":[9.7,10.9,12.3,13.8,15.6,17.6,19.9],"34":[9.8,11.0,12.4,14.0,15.8,17.8,20.2],"35":[9.9,11.2,12.6,14.2,16.0,18.1,20.4],"36":[10.0,11.3,12.7,14.3,16.2,18.3,20.7],"37":[10.1,11.4,12.9,14.5,16.4,18.6,21.0],"38":[10.2,11.5,13.0,14.7,16.6,18.8,21.3],"39":[10.3,11.6,13.1,14.8,16.8,19.0,21.6],"40":[10.4,11.8,13.3,15.0,17.0,19.3,21.9],"41":[10.5,11.9,13.4,15.2,17.2,19.5,22.1],"42":[10.6,12.0,13.6,15.3,17.4,19.7,22.4],"43":[10.7,12.1,13.7,15.5,17.6,20.0,22.7],"44":[10.8,12.2,13.8,15.7,17.8,20.2,23.0],"45":[10.9,12.4,14.0,15.8,18.0,20.5,23.3],"46":[11.0,12.5,14.1,16.0,18.2,20.7,23.6],"47":[11.1,12.6,14.3,16.2,18.4,20.9,23.9],"48":[11.2,12.7,14.4,16.3,18.6,21.2,24.2],"49":[11.3,12.8,14.5,16.5,18.8,21.4,24.5],"50":[11.4,12.9,14.7,16.7,19.0,21.7,24.8],"51":[11.5,13.1,14.8,16.8,19.2,21.9,25.1],"52":[11.6,13.2,15.0,17.0,19.4,22.2,25.4],"53":[11.7,13.3,15.1,17.2,19.6,22.4,25.7],"54":[11.8,13.4,15.2,17.3,19.8,22.7,26.0],"55":[11.9,13.5,15.4,17.5,20.0,22.9,26.3],"56":[12.0,13.6,15.5,17.7,20.2,23.2,26.6],"57":[12.1,13.7,15.6,17.8,20.4,23.4,26.9],"58":[12.2,13.8,15.8,18.0,20.6,23.7,27.2],"59":[12.3,14.0,15.9,18.2,20.8,23.9,27.6],"60":[12.4,14.1,16.0,18.3,21.0,24.2,27.9]},"lfa_L":{"0":[44.2,46.1,48.0,49.9,51.8,53.7,55.6],"1":[48.9,50.8,52.8,54.7,56.7,58.6,60.6],"2":[52.4,54.4,56.4,58.4,60.4,62.4,64.4],"3":[55.3,57.3,59.4,61.4,63.5,65.5,67.6],"4":[57.6,59.7,61.8,63.9,66.0,68.0,70.1],"5":[59.6,61.7,63.8,65.9,68.0,70.1,72.2],"6":[61.2,63.3,65.5,67.6,69.8,71.9,74.0],"7":[62.7,64.8,67.0,69.2,71.3,73.5,75.7],"8":[64.0,66.2,68.4,70.6,72.8,75.0,77.2],"9":[65.2,67.5,69.7,72.0,74.2,76.5,78.7],"10":[66.4,68.7,71.0,73.3,75.6,77.9,80.1],"11":[67.6,69.9,72.2,74.5,76.9,79.2,81.5],"12":[68.6,71.0,73.4,75.7,78.1,80.5,82.9],"13":[69.6,72.1,74.5,76.9,79.3,81.8,84.2],"14":[70.6,73.1,75.6,78.0,80.5,83.0,85.5],"15":[71.6,74.1,76.6,79.1,81.7,84.2,86.7],"16":[72.5,75.0,77.6,80.2,82.8,85.4,88.0],"17":[73.3,76.0,78.6,81.2,83.9,86.5,89.2],"18":[74.2,76.9,79.6,82.3,85.0,87.7,90.4],"19":[75.0,77.7,80.5,83.2,86.0,88.8,91.5],"20":[75.8,78.6,81.4,84.2,87.0,89.8,92.6],"21":[76.5,79.4,82.3,85.1,88.0,90.9,93.8],"22":[77.2,80.2,83.1,86.0,89.0,91.9,94.9],"23":[78.0,81.0,83.9,86.9,89.9,92.9,95.9],"24":[78.7,81.7,84.8,87.8,90.9,93.9,97.0]},"hfa_L":{"24":[78.0,81.0,84.1,87.1,90.2,93.2,96.3],"25":[78.6,81.7,84.9,88.0,91.1,94.2,97.3],"26":[79.3,82.5,85.6,88.8,92.0,95.2,98.3],"27":[79.9,83.1,86.4,89.6,92.9,96.1,99.3],"28":[80.5,83.8,87.1,90.4,93.7,97.0,100.3],"29":[81.1,84.5,87.8,91.2,94.5,97.9,101.2],"30":[81.7,85.1,88.5,91.9,95.3,98.7,102.1],"31":[82.3,85.7,89.2,92.7,96.1,99.6,103.0],"32":[82.8,86.4,89.9,93.4,96.9,100.4,103.9],"33":[83.4,86.9,90.5,94.1,97.6,101.2,104.8],"34":[83.9,87.5,91.1,94.8,98.4,102.0,105.6],"35":[84.4,88.1,91.8,95.4,99.1,102.7,106.4],"36":[85.0,88.7,92.4,96.1,99.8,103.5,107.2],"37":[85.5,89.2,93.0,96.7,100.5,104.2,108.0],"38":[86.0,89.8,93.6,97.4,101.2,105.0,108.8],"39":[86.5,90.3,94.2,98.0,101.8,105.7,109.5],"40":[87.0,90.9,94.7,98.6,102.5,106.4,110.3],"41":[87.5,91.4,95.3,99.2,103.2,107.1,111.0],"42":[88.0,91.9,95.9,99.9,103.8,107.8,111.7],"43":[88.4,92.4,96.4,100.4,104.5,108.5,112.5],"44":[88.9,93.0,97.0,101.0,105.1,109.1,113.2],"45":[89.4,93.5,97.5,101.6,105.7,109.8,113.9],"46":[89.8,94.0,98.1,102.2,106.3,110.4,114.6],"47":[90.3,94.4,98.6,102.8,106.9,111.1,115.2],"48":[90.7,94.9,99.1,103.3,107.5,111.7,115.9],"49":[91.2,95.4,99.7,103.9,108.1,112.4,116.6],"50":[91.6,95.9,100.2,104.4,108.7,113.0,117.3],"51":[92.1,96.4,100.7,105.0,109.3,113.6,117.9],"52":[92.5,96.9,101.2,105.6,109.9,114.2,118.6],"53":[93.0,97.4,101.7,106.1,110.5,114.9,119.2],"54":[93.4,97.8,102.3,106.7,111.1,115.5,119.9],"55":[93.9,98.3,102.8,107.2,111.7,116.1,120.6],"56":[94.3,98.8,103.3,107.8,112.3,116.7,121.2],"57":[94.7,99.3,103.8,108.3,112.8,117.4,121.9],"58":[95.2,99.7,104.3,108.9,113.4,118.0,122.6],"59":[95.6,100.2,104.8,109.4,114.0,118.6,123.2],"60":[96.1,100.7,105.3,110.0,114.6,119.2,123.9]},"wfl_L":{"45.0":[1.9,2.0,2.2,2.4,2.7,3.0,3.3],"45.5":[1.9,2.1,2.3,2.5,2.8,3.1,3.4],"46.0":[2.0,2.2,2.4,2.6,2.9,3.1,3.5],"46.5":[2.1,2.3,2.5,2.7,3.0,3.2,3.6],"47.0":[2.1,2.3,2.5,2.8,3.0,3.3,3.7],"47.5":[2.2,2.4,2.6,2.9,3.1,3.4,3.8],"48.0":[2.3,2.5,2.7,2.9,3.2,3.6,3.9],"48.5":[2.3,2.6,2.8,3.0,3.3,3.7,4.0],"49.0":[2.4,2.6,2.9,3.1,3.4,3.8,4.2],"49.5":[2.5,2.7,3.0,3.2,3.5,3.9,4.3],"50.0":[2.6,2.8,3.0,3.3,3.6,4.0,4.4],"50.5":[2.7,2.9,3.1,3.4,3.8,4.1,4.5],"51.0":[2.7,3.0,3.2,3.5,3.9,4.2,4.7],"51.5":[2.8,3.1,3.3,3.6,4.0,4.4,4.8],"52.0":[2.9,3.2,3.5,3.8,4.1,4.5,5.0],"52.5":[3.0,3.3,3.6,3.9,4.2,4.6,5.1],"53.0":[3.1,3.4,3.7,4.0,4.4,4.8,5.3],"53.5":[3.2,3.5,3.8,4.1,4.5,4.9,5.4],"54.0":[3.3,3.6,3.9,4.3,4.7,5.1,5.6],"54.5":[3.4,3.7,4.0,4.4,4.8,5.3,5.8],"55.0":[3.6,3.8,4.2,4.5,5.0,5.4,6.0],"55.5":[3.7,4.0,4.3,4.7,5.1,5.6,6.1],"56.0":[3.8,4.1,4.4,4.8,5.3,5.8,6.3],"56.5":[3.9,4.2,4.6,5.0,5.4,5.9,6.5],"57.0":[4.0,4.3,4.7,5.1,5.6,6.1,6.7],"57.5":[4.1,4.5,4.9,5.3,5.7,6.3,6.9],"58.0":[4.3,4.6,5.0,5.4,5.9,6.4,7.1],"58.5":[4.4,4.7,5.1,5.6,6.1,6.6,7.2],"59.0":[4.5,4.8,5.3,5.7,6.2,6.8,7.4],"59.5":[4.6,5.0,5.4,5.9,6.4,7.0,7.6],"60.0":[4.7,5.1,5.5,6.0,6.5,7.1,7.8],"60.5":[4.8,5.2,5.6,6.1,6.7,7.3,8.0],"61.0":[4.9,5.3,5.8,6.3,6.8,7.4,8.1],"61.5":[5.0,5.4,5.9,6.4,7.0,7.6,8.3],"62.0":[5.1,5.6,6.0,6.5,7.1,7.7,8.5],"62.5":[5.2,5.7,6.1,6.7,7.2,7.9,8.6],"63.0":[5.3,5.8,6.2,6.8,7.4,8.0,8.8],"63.5":[5.4,5.9,6.4,6.9,7.5,8.2,8.9],"64.0":[5.5,6.0,6.5,7.0,7.6,8.3,9.1],"64.5":[5.6,6.1,6.6,7.1,7.8,8.5,9.3],"65.0":[5.7,6.2,6.7,7.3,7.9,8.6,9.4],"65.5":[5.8,6.3,6.8,7.4,8.0,8.7,9.6],"66.0":[5.9,6.4,6.9,7.5,8.2,8.9,9.7],"66.5":[6.0,6.5,7.0,7.6,8.3,9.0,9.9],"67.0":[6.1,6.6,7.1,7.7,8.4,9.2,10.0],"67.5":[6.2,6.7,7.2,7.9,8.5,9.3,10.2],"68.0":[6.3,6.8,7.3,8.0,8.7,9.4,10.3],"68.5":[6.4,6.9,7.5,8.1,8.8,9.6,10.5],"69.0":[6.5,7.0,7.6,8.2,8.9,9.7,10.6],"69.5":[6.6,7.1,7.7,8.3,9.0,9.8,10.8],"70.0":[6.6,7.2,7.8,8.4,9.2,10.0,10.9],"70.5":[6.7,7.3,7.9,8.5,9.3,10.1,11.1],"71.0":[6.8,7.4,8.0,8.6,9.4,10.2,11.2],"71.5":[6.9,7.5,8.1,8.8,9.5,10.4,11.3],"72.0":[7.0,7.6,8.2,8.9,9.6,10.5,11.5],"72.5":[7.1,7.6,8.3,9.0,9.8,10.6,11.6],"73.0":[7.2,7.7,8.4,9.1,9.9,10.8,11.8],"73.5":[7.2,7.8,8.5,9.2,10.0,10.9,11.9],"74.0":[7.3,7.9,8.6,9.3,10.1,11.0,12.1],"74.5":[7.4,8.0,8.7,9.4,10.2,11.2,12.2],"75.0":[7.5,8.1,8.8,9.5,10.3,11.3,12.3],"75.5":[7.6,8.2,8.8,9.6,10.4,11.4,12.5],"76.0":[7.6,8.3,8.9,9.7,10.6,11.5,12.6],"76.5":[7.7,8.3,9.0,9.8,10.7,11.6,12.7],"77.0":[7.8,8.4,9.1,9.9,10.8,11.7,12.8],"77.5":[7.9,8.5,9.2,10.0,10.9,11.9,13.0],"78.0":[7.9,8.6,9.3,10.1,11.0,12.0,13.1],"78.5":[8.0,8.7,9.4,10.2,11.1,12.1,13.2],"79.0":[8.1,8.7,9.5,10.3,11.2,12.2,13.3],"79.5":[8.2,8.8,9.5,10.4,11.3,12.3,13.4],"80.0":[8.2,8.9,9.6,10.4,11.4,12.4,13.6],"80.5":[8.3,9.0,9.7,10.5,11.5,12.5,13.7],"81.0":[8.4,9.1,9.8,10.6,11.6,12.6,13.8],"81.5":[8.5,9.1,9.9,10.7,11.7,12.7,13.9],"82.0":[8.5,9.2,10.0,10.8,11.8,12.8,14.0],"82.5":[8.6,9.3,10.1,10.9,11.9,13.0,14.2],"83.0":[8.7,9.4,10.2,11.0,12.0,13.1,14.3],"83.5":[8.8,9.5,10.3,11.2,12.1,13.2,14.4],"84.0":[8.9,9.6,10.4,11.3,12.2,13.3,14.6],"84.5":[9.0,9.7,10.5,11.4,12.4,13.5,14.7],"85.0":[9.1,9.8,10.6,11.5,12.5,13.6,14.9],"85.5":[9.2,9.9,10.7,11.6,12.6,13.7,15.0],"86.0":[9.3,10.0,10.8,11.7,12.8,13.9,15.2],"86.5":[9.4,10.1,11.0,11.9,12.9,14.0,15.3],"87.0":[9.5,10.2,11.1,12.0,13.0,14.2,15.5],"87.5":[9.6,10.4,11.2,12.1,13.2,14.3,15.6],"88.0":[9.7,10.5,11.3,12.2,13.3,14.5,15.8],"88.5":[9.8,10.6,11.4,12.4,13.4,14.6,15.9],"89.0":[9.9,10.7,11.5,12.5,13.5,14.7,16.1],"89.5":[10.0,10.8,11.6,12.6,13.7,14.9,16.2],"90.0":[10.1,10.9,11.8,12.7,13.8,15.0,16.4],"90.5":[10.2,11.0,11.9,12.8,13.9,15.1,16.5],"91.0":[10.3,11.1,12.0,13.0,14.1,15.3,16.7],"91.5":[10.4,11.2,12.1,13.1,14.2,15.4,16.8],"92.0":[10.5,11.3,12.2,13.2,14.3,15.6,17.0],"92.5":[10.6,11.4,12.3,13.3,14.4,15.7,17.1],"93.0":[10.7,11.5,12.4,13.4,14.6,15.8,17.3],"93.5":[10.7,11.6,12.5,13.5,14.7,16.0,17.4],"94.0":[10.8,11.7,12.6,13.7,14.8,16.1,17.6],"94.5":[10.9,11.8,12.7,13.8,14.9,16.3,17.7],"95.0":[11.0,11.9,12.8,13.9,15.1,16.4,17.9],"95.5":[11.1,12.0,12.9,14.0,15.2,16.5,18.0],"96.0":[11.2,12.1,13.1,14.1,15.3,16.7,18.2],"96.5":[11.3,12.2,13.2,14.3,15.5,16.8,18.4],"97.0":[11.4,12.3,13.3,14.4,15.6,17.0,18.5],"97.5":[11.5,12.4,13.4,14.5,15.7,17.1,18.7],"98.0":[11.6,12.5,13.5,14.6,15.9,17.3,18.9],"98.5":[11.7,12.6,13.6,14.8,16.0,17.5,19.1],"99.0":[11.8,12.7,13.7,14.9,16.2,17.6,19.2],"99.5":[11.9,12.8,13.9,15.0,16.3,17.8,19.4],"100.0":[12.0,12.9,14.0,15.2,16.5,18.0,19.6],"100.5":[12.1,13.0,14.1,15.3,16.6,18.1,19.8],"101.0":[12.2,13.2,14.2,15.4,16.8,18.3,20.0],"101.5":[12.3,13.3,14.4,15.6,16.9,18.5,20.2],"102.0":[12.4,13.4,14.5,15.7,17.1,18.7,20.4],"102.5":[12.5,13.5,14.6,15.9,17.3,18.8,20.6],"103.0":[12.6,13.6,14.8,16.0,17.4,19.0,20.8],"103.5":[12.7,13.7,14.9,16.2,17.6,19.2,21.0],"104.0":[12.8,13.9,15.0,16.3,17.8,19.4,21.2],"104.5":[12.9,14.0,15.2,16.5,17.9,19.6,21.5],"105.0":[13.0,14.1,15.3,16.6,18.1,19.8,21.7],"105.5":[13.2,14.2,15.4,16.8,18.3,20.0,21.9],"106.0":[13.3,14.4,15.6,16.9,18.5,20.2,22.1],"106.5":[13.4,14.5,15.7,17.1,18.6,20.4,22.4],"107.0":[13.5,14.6,15.9,17.3,18.8,20.6,22.6],"107.5":[13.6,14.7,16.0,17.4,19.0,20.8,22.8],"108.0":[13.7,14.9,16.2,17.6,19.2,21.0,23.1],"108.5":[13.8,15.0,16.3,17.8,19.4,21.2,23.3],"109.0":[14.0,15.1,16.5,17.9,19.6,21.4,23.6],"109.5":[14.1,15.3,16.6,18.1,19.8,21.7,23.8],"110.0":[14.2,15.4,16.8,18.3,20.0,21.9,24.1]},"wfh_L":{"65.0":[5.9,6.3,6.9,7.4,8.1,8.8,9.6],"65.5":[6.0,6.4,7.0,7.6,8.2,8.9,9.8],"66.0":[6.1,6.5,7.1,7.7,8.3,9.1,9.9],"66.5":[6.1,6.6,7.2,7.8,8.5,9.2,10.1],"67.0":[6.2,6.7,7.3,7.9,8.6,9.4,10.2],"67.5":[6.3,6.8,7.4,8.0,8.7,9.5,10.4],"68.0":[6.4,6.9,7.5,8.1,8.8,9.6,10.5],"68.5":[6.5,7.0,7.6,8.2,9.0,9.8,10.7],"69.0":[6.6,7.1,7.7,8.4,9.1,9.9,10.8],"69.5":[6.7,7.2,7.8,8.5,9.2,10.0,11.0],"70.0":[6.8,7.3,7.9,8.6,9.3,10.2,11.1],"70.5":[6.9,7.4,8.0,8.7,9.5,10.3,11.3],"71.0":[6.9,7.5,8.1,8.8,9.6,10.4,11.4],"71.5":[7.0,7.6,8.2,8.9,9.7,10.6,11.6],"72.0":[7.1,7.7,8.3,9.0,9.8,10.7,11.7],"72.5":[7.2,7.8,8.4,9.1,9.9,10.8,11.8],"73.0":[7.3,7.9,8.5,9.2,10.0,11.0,12.0],"73.5":[7.4,7.9,8.6,9.3,10.2,11.1,12.1],"74.0":[7.4,8.0,8.7,9.4,10.3,11.2,12.2],"74.5":[7.5,8.1,8.8,9.5,10.4,11.3,12.4],"75.0":[7.6,8.2,8.9,9.6,10.5,11.4,12.5],"75.5":[7.7,8.3,9.0,9.7,10.6,11.6,12.6],"76.0":[7.7,8.4,9.1,9.8,10.7,11.7,12.8],"76.5":[7.8,8.5,9.2,9.9,10.8,11.8,12.9],"77.0":[7.9,8.5,9.2,10.0,10.9,11.9,13.0],"77.5":[8.0,8.6,9.3,10.1,11.0,12.0,13.1],"78.0":[8.0,8.7,9.4,10.2,11.1,12.1,13.3],"78.5":[8.1,8.8,9.5,10.3,11.2,12.2,13.4],"79.0":[8.2,8.8,9.6,10.4,11.3,12.3,13.5],"79.5":[8.3,8.9,9.7,10.5,11.4,12.4,13.6],"80.0":[8.3,9.0,9.7,10.6,11.5,12.6,13.7],"80.5":[8.4,9.1,9.8,10.7,11.6,12.7,13.8],"81.0":[8.5,9.2,9.9,10.8,11.7,12.8,14.0],"81.5":[8.6,9.3,10.0,10.9,11.8,12.9,14.1],"82.0":[8.7,9.3,10.1,11.0,11.9,13.0,14.2],"82.5":[8.7,9.4,10.2,11.1,12.1,13.1,14.4],"83.0":[8.8,9.5,10.3,11.2,12.2,13.3,14.5],"83.5":[8.9,9.6,10.4,11.3,12.3,13.4,14.6],"84.0":[9.0,9.7,10.5,11.4,12.4,13.5,14.8],"84.5":[9.1,9.9,10.7,11.5,12.5,13.7,14.9],"85.0":[9.2,10.0,10.8,11.7,12.7,13.8,15.1],"85.5":[9.3,10.1,10.9,11.8,12.8,13.9,15.2],"86.0":[9.4,10.2,11.0,11.9,12.9,14.1,15.4],"86.5":[9.5,10.3,11.1,12.0,13.1,14.2,15.5],"87.0":[9.6,10.4,11.2,12.2,13.2,14.4,15.7],"87.5":[9.7,10.5,11.3,12.3,13.3,14.5,15.8],"88.0":[9.8,10.6,11.5,12.4,13.5,14.7,16.0],"88.5":[9.9,10.7,11.6,12.5,13.6,14.8,16.1],"89.0":[10.0,10.8,11.7,12.6,13.7,14.9,16.3],"89.5":[10.1,10.9,11.8,12.8,13.9,15.1,16.4],"90.0":[10.2,11.0,11.9,12.9,14.0,15.2,16.6],"90.5":[10.3,11.1,12.0,13.0,14.1,15.3,16.7],"91.0":[10.4,11.2,12.1,13.1,14.2,15.5,16.9],"91.5":[10.5,11.3,12.2,13.2,14.4,15.6,17.0],"92.0":[10.6,11.4,12.3,13.4,14.5,15.8,17.2],"92.5":[10.7,11.5,12.4,13.5,14.6,15.9,17.3],"93.0":[10.8,11.6,12.6,13.6,14.7,16.0,17.5],"93.5":[10.9,11.7,12.7,13.7,14.9,16.2,17.6],"94.0":[11.0,11.8,12.8,13.8,15.0,16.3,17.8],"94.5":[11.1,11.9,12.9,13.9,15.1,16.5,17.9],"95.0":[11.1,12.0,13.0,14.1,15.3,16.6,18.1],"95.5":[11.2,12.1,13.1,14.2,15.4,16.7,18.3],"96.0":[11.3,12.2,13.2,14.3,15.5,16.9,18.4],"96.5":[11.4,12.3,13.3,14.4,15.7,17.0,18.6],"97.0":[11.5,12.4,13.4,14.6,15.8,17.2,18.8],"97.5":[11.6,12.5,13.6,14.7,15.9,17.4,18.9],"98.0":[11.7,12.6,13.7,14.8,16.1,17.5,19.1],"98.5":[11.8,12.8,13.8,14.9,16.2,17.7,19.3],"99.0":[11.9,12.9,13.9,15.1,16.4,17.9,19.5],"99.5":[12.0,13.0,14.0,15.2,16.5,18.0,19.7],"100.0":[12.1,13.1,14.2,15.4,16.7,18.2,19.9],"100.5":[12.2,13.2,14.3,15.5,16.9,18.4,20.1],"101.0":[12.3,13.3,14.4,15.6,17.0,18.5,20.3],"101.5":[12.4,13.4,14.5,15.8,17.2,18.7,20.5],"102.0":[12.5,13.6,14.7,15.9,17.3,18.9,20.7],"102.5":[12.6,13.7,14.8,16.1,17.5,19.1,20.9],"103.0":[12.8,13.8,14.9,16.2,17.7,19.3,21.1],"103.5":[12.9,13.9,15.1,16.4,17.8,19.5,21.3],"104.0":[13.0,14.0,15.2,16.5,18.0,19.7,21.6],"104.5":[13.1,14.2,15.4,16.7,18.2,19.9,21.8],"105.0":[13.2,14.3,15.5,16.8,18.4,20.1,22.0],"105.5":[13.3,14.4,15.6,17.0,18.5,20.3,22.2],"106.0":[13.4,14.5,15.8,17.2,18.7,20.5,22.5],"106.5":[13.5,14.7,15.9,17.3,18.9,20.7,22.7],"107.0":[13.7,14.8,16.1,17.5,19.1,20.9,22.9],"107.5":[13.8,14.9,16.2,17.7,19.3,21.1,23.2],"108.0":[13.9,15.1,16.4,17.8,19.5,21.3,23.4],"108.5":[14.0,15.2,16.5,18.0,19.7,21.5,23.7],"109.0":[14.1,15.3,16.7,18.2,19.8,21.8,23.9],"109.5":[14.3,15.5,16.8,18.3,20.0,22.0,24.2],"110.0":[14.4,15.6,17.0,18.5,20.2,22.2,24.4],"110.5":[14.5,15.8,17.1,18.7,20.4,22.4,24.7],"111.0":[14.6,15.9,17.3,18.9,20.7,22.7,25.0],"111.5":[14.8,16.0,17.5,19.1,20.9,22.9,25.2],"112.0":[14.9,16.2,17.6,19.2,21.1,23.1,25.5],"112.5":[15.0,16.3,17.8,19.4,21.3,23.4,25.8],"113.0":[15.2,16.5,18.0,19.6,21.5,23.6,26.0],"113.5":[15.3,16.6,18.1,19.8,21.7,23.9,26.3],"114.0":[15.4,16.8,18.3,20.0,21.9,24.1,26.6],"114.5":[15.6,16.9,18.5,20.2,22.1,24.4,26.9],"115.0":[15.7,17.1,18.6,20.4,22.4,24.6,27.2],"115.5":[15.8,17.2,18.8,20.6,22.6,24.9,27.5],"116.0":[16.0,17.4,19.0,20.8,22.8,25.1,27.8],"116.5":[16.1,17.5,19.2,21.0,23.0,25.4,28.0],"117.0":[16.2,17.7,19.3,21.2,23.3,25.6,28.3],"117.5":[16.4,17.9,19.5,21.4,23.5,25.9,28.6],"118.0":[16.5,18.0,19.7,21.6,23.7,26.1,28.9],"118.5":[16.7,18.2,19.9,21.8,23.9,26.4,29.2],"119.0":[16.8,18.3,20.0,22.0,24.1,26.6,29.5],"119.5":[16.9,18.5,20.2,22.2,24.4,26.9,29.8],"120.0":[17.1,18.6,20.4,22.4,24.6,27.2,30.1]},"bfa_L":{"0":[10.2,11.1,12.2,13.4,14.8,16.3,18.1],"1":[11.3,12.4,13.6,14.9,16.3,17.8,19.4],"2":[12.5,13.7,15.0,16.3,17.8,19.4,21.1],"3":[13.1,14.3,15.5,16.9,18.4,20.0,21.8],"4":[13.4,14.5,15.8,17.2,18.7,20.3,22.1],"5":[13.5,14.7,15.9,17.3,18.8,20.5,22.3],"6":[13.6,14.7,16.0,17.3,18.8,20.5,22.3],"7":[13.7,14.8,16.0,17.3,18.8,20.5,22.3],"8":[13.6,14.7,15.9,17.3,18.7,20.4,22.2],"9":[13.6,14.7,15.8,17.2,18.6,20.3,22.1],"10":[13.5,14.6,15.7,17.0,18.5,20.1,22.0],"11":[13.4,14.5,15.6,16.9,18.4,20.0,21.8],"12":[13.4,14.4,15.5,16.8,18.2,19.8,21.6],"13":[13.3,14.3,15.4,16.7,18.1,19.7,21.5],"14":[13.2,14.2,15.3,16.6,18.0,19.5,21.3],"15":[13.1,14.1,15.2,16.4,17.8,19.4,21.2],"16":[13.1,14.0,15.1,16.3,17.7,19.3,21.0],"17":[13.0,13.9,15.0,16.2,17.6,19.1,20.9],"18":[12.9,13.9,14.9,16.1,17.5,19.0,20.8],"19":[12.9,13.8,14.9,16.1,17.4,18.9,20.7],"20":[12.8,13.7,14.8,16.0,17.3,18.8,20.6],"21":[12.8,13.7,14.7,15.9,17.2,18.7,20.5],"22":[12.7,13.6,14.7,15.8,17.2,18.7,20.4],"23":[12.7,13.6,14.6,15.8,17.1,18.6,20.3],"24":[12.9,13.8,14.8,16.0,17.3,18.9,20.6],"25":[12.8,13.8,14.8,16.0,17.3,18.8,20.5],"26":[12.8,13.7,14.8,15.9,17.3,18.8,20.5],"27":[12.7,13.7,14.7,15.9,17.2,18.7,20.4],"28":[12.7,13.6,14.7,15.9,17.2,18.7,20.4],"29":[12.7,13.6,14.7,15.8,17.1,18.6,20.3],"30":[12.6,13.6,14.6,15.8,17.1,18.6,20.2],"31":[12.6,13.5,14.6,15.8,17.1,18.5,20.2],"32":[12.5,13.5,14.6,15.7,17.0,18.5,20.1],"33":[12.5,13.5,14.5,15.7,17.0,18.5,20.1],"34":[12.5,13.4,14.5,15.7,17.0,18.4,20.0],"35":[12.4,13.4,14.5,15.6,16.9,18.4,20.0],"36":[12.4,13.4,14.4,15.6,16.9,18.4,20.0],"37":[12.4,13.3,14.4,15.6,16.9,18.3,19.9],"38":[12.3,13.3,14.4,15.5,16.8,18.3,19.9],"39":[12.3,13.3,14.3,15.5,16.8,18.3,19.9],"40":[12.3,13.2,14.3,15.5,16.8,18.2,19.9],"41":[12.2,13.2,14.3,15.5,16.8,18.2,19.9],"42":[12.2,13.2,14.3,15.4,16.8,18.2,19.8],"43":[12.2,13.2,14.2,15.4,16.7,18.2,19.8],"44":[12.2,13.1,14.2,15.4,16.7,18.2,19.8],"45":[12.2,13.1,14.2,15.4,16.7,18.2,19.8],"46":[12.1,13.1,14.2,15.4,16.7,18.2,19.8],"47":[12.1,13.1,14.2,15.3,16.7,18.2,19.9],"48":[12.1,13.1,14.1,15.3,16.7,18.2,19.9],"49":[12.1,13.0,14.1,15.3,16.7,18.2,19.9],"50":[12.1,13.0,14.1,15.3,16.7,18.2,19.9],"51":[12.1,13.0,14.1,15.3,16.6,18.2,19.9],"52":[12.0,13.0,14.1,15.3,16.6,18.2,19.9],"53":[12.0,13.0,14.1,15.3,16.6,18.2,20.0],"54":[12.0,13.0,14.0,15.3,16.6,18.2,20.0],"55":[12.0,13.0,14.0,15.2,16.6,18.2,20.0],"56":[12.0,12.9,14.0,15.2,16.6,18.2,20.1],"57":[12.0,12.9,14.0,15.2,16.6,18.2,20.1],"58":[12.0,12.9,14.0,15.2,16.6,18.3,20.2],"59":[12.0,12.9,14.0,15.2,16.6,18.3,20.2],"60":[12.0,12.9,14.0,15.2,16.6,18.3,20.3]},"wfa_P":{"0":[2.0,2.4,2.8,3.2,3.7,4.2,4.8],"1":[2.7,3.2,3.6,4.2,4.8,5.5,6.2],"2":[3.4,3.9,4.5,5.1,5.8,6.6,7.5],"3":[4.0,4.5,5.2,5.8,6.6,7.5,8.5],"4":[4.4,5.0,5.7,6.4,7.3,8.2,9.3],"5":[4.8,5.4,6.1,6.9,7.8,8.8,10.0],"6":[5.1,5.7,6.5,7.3,8.2,9.3,10.6],"7":[5.3,6.0,6.8,7.6,8.6,9.8,11.1],"8":[5.6,6.3,7.0,7.9,9.0,10.2,11.6],"9":[5.8,6.5,7.3,8.2,9.3,10.5,12.0],"10":[5.9,6.7,7.5,8.5,9.6,10.9,12.4],"11":[6.1,6.9,7.7,8.7,9.9,11.2,12.8],"12":[6.3,7.0,7.9,8.9,10.1,11.5,13.1],"13":[6.4,7.2,8.1,9.2,10.4,11.8,13.5],"14":[6.6,7.4,8.3,9.4,10.6,12.1,13.8],"15":[6.7,7.6,8.5,9.6,10.9,12.4,14.1],"16":[6.9,7.7,8.7,9.8,11.1,12.6,14.5],"17":[7.0,7.9,8.9,10.0,11.4,12.9,14.8],"18":[7.2,8.1,9.1,10.2,11.6,13.2,15.1],"19":[7.3,8.2,9.2,10.4,11.8,13.5,15.4],"20":[7.5,8.4,9.4,10.6,12.1,13.7,15.7],"21":[7.6,8.6,9.6,10.9,12.3,14.0,16.0],"22":[7.8,8.7,9.8,11.1,12.5,14.3,16.4],"23":[7.9,8.9,10.0,11.3,12.8,14.6,16.7],"24":[8.1,9.0,10.2,11.5,13.0,14.8,17.0],"25":[8.2,9.2,10.3,11.7,13.3,15.1,17.3],"26":[8.4,9.4,10.5,11.9,13.5,15.4,17.7],"27":[8.5,9.5,10.7,12.1,13.7,15.7,18.0],"28":[8.6,9.7,10.9,12.3,14.0,16.0,18.3],"29":[8.8,9.8,11.1,12.5,14.2,16.2,18.7],"30":[8.9,10.0,11.2,12.7,14.4,16.5,19.0],"31":[9.0,10.1,11.4,12.9,14.7,16.8,19.3],"32":[9.1,10.3,11.6,13.1,14.9,17.1,19.6],"33":[9.3,10.4,11.7,13.3,15.1,17.3,20.0],"34":[9.4,10.5,11.9,13.5,15.4,17.6,20.3],"35":[9.5,10.7,12.0,13.7,15.6,17.9,20.6],"36":[9.6,10.8,12.2,13.9,15.8,18.1,20.9],"37":[9.7,10.9,12.4,14.0,16.0,18.4,21.3],"38":[9.8,11.1,12.5,14.2,16.3,18.7,21.6],"39":[9.9,11.2,12.7,14.4,16.5,19.0,22.0],"40":[10.1,11.3,12.8,14.6,16.7,19.2,22.3],"41":[10.2,11.5,13.0,14.8,16.9,19.5,22.7],"42":[10.3,11.6,13.1,15.0,17.2,19.8,23.0],"43":[10.4,11.7,13.3,15.2,17.4,20.1,23.4],"44":[10.5,11.8,13.4,15.3,17.6,20.4,23.7],"45":[10.6,12.0,13.6,15.5,17.8,20.7,24.1],"46":[10.7,12.1,13.7,15.7,18.1,20.9,24.5],"47":[10.8,12.2,13.9,15.9,18.3,21.2,24.8],"48":[10.9,12.3,14.0,16.1,18.5,21.5,25.2],"49":[11.0,12.4,14.2,16.3,18.8,21.8,25.5],"50":[11.1,12.6,14.3,16.4,19.0,22.1,25.9],"51":[11.2,12.7,14.5,16.6,19.2,22.4,26.3],"52":[11.3,12.8,14.6,16.8,19.4,22.6,26.6],"53":[11.4,12.9,14.8,17.0,19.7,22.9,27.0],"54":[11.5,13.0,14.9,17.2,19.9,23.2,27.4],"55":[11.6,13.2,15.1,17.3,20.1,23.5,27.7],"56":[11.7,13.3,15.2,17.5,20.3,23.8,28.1],"57":[11.8,13.4,15.3,17.7,20.6,24.1,28.5],"58":[11.9,13.5,15.5,17.9,20.8,24.4,28.8],"59":[12.0,13.6,15.6,18.0,21.0,24.6,29.2],"60":[12.1,13.7,15.8,18.2,21.2,24.9,29.5]},"lfa_P":{"0":[43.6,45.4,47.3,49.1,51.0,52.9,54.7],"1":[47.8,49.8,51.7,53.7,55.6,57.6,59.5],"2":[51.0,53.0,55.0,57.1,59.1,61.1,63.2],"3":[53.5,55.6,57.7,59.8,61.9,64.0,66.1],"4":[55.6,57.8,59.9,62.1,64.3,66.4,68.6],"5":[57.4,59.6,61.8,64.0,66.2,68.5,70.7],"6":[58.9,61.2,63.5,65.7,68.0,70.3,72.5],"7":[60.3,62.7,65.0,67.3,69.6,71.9,74.2],"8":[61.7,64.0,66.4,68.7,71.1,73.5,75.8],"9":[62.9,65.3,67.7,70.1,72.6,75.0,77.4],"10":[64.1,66.5,69.0,71.5,73.9,76.4,78.9],"11":[65.2,67.7,70.3,72.8,75.3,77.8,80.3],"12":[66.3,68.9,71.4,74.0,76.6,79.2,81.7],"13":[67.3,70.0,72.6,75.2,77.8,80.5,83.1],"14":[68.3,71.0,73.7,76.4,79.1,81.7,84.4],"15":[69.3,72.0,74.8,77.5,80.2,83.0,85.7],"16":[70.2,73.0,75.8,78.6,81.4,84.2,87.0],"17":[71.1,74.0,76.8,79.7,82.5,85.4,88.2],"18":[72.0,74.9,77.8,80.7,83.6,86.5,89.4],"19":[72.8,75.8,78.8,81.7,84.7,87.6,90.6],"20":[73.7,76.7,79.7,82.7,85.7,88.7,91.7],"21":[74.5,77.5,80.6,83.7,86.7,89.8,92.9],"22":[75.2,78.4,81.5,84.6,87.7,90.8,94.0],"23":[76.0,79.2,82.3,85.5,88.7,91.9,95.0],"24":[76.7,80.0,83.2,86.4,89.6,92.9,96.1]},"hfa_P":{"24":[76.0,79.3,82.5,85.7,88.9,92.2,95.4],"25":[76.8,80.0,83.3,86.6,89.9,93.1,96.4],"26":[77.5,80.8,84.1,87.4,90.8,94.1,97.4],"27":[78.1,81.5,84.9,88.3,91.7,95.0,98.4],"28":[78.8,82.2,85.7,89.1,92.5,96.0,99.4],"29":[79.5,82.9,86.4,89.9,93.4,96.9,100.3],"30":[80.1,83.6,87.1,90.7,94.2,97.7,101.3],"31":[80.7,84.3,87.9,91.4,95.0,98.6,102.2],"32":[81.3,84.9,88.6,92.2,95.8,99.4,103.1],"33":[81.9,85.6,89.3,92.9,96.6,100.3,103.9],"34":[82.5,86.2,89.9,93.6,97.4,101.1,104.8],"35":[83.1,86.8,90.6,94.4,98.1,101.9,105.6],"36":[83.6,87.4,91.2,95.1,98.9,102.7,106.5],"37":[84.2,88.0,91.9,95.7,99.6,103.4,107.3],"38":[84.7,88.6,92.5,96.4,100.3,104.2,108.1],"39":[85.3,89.2,93.1,97.1,101.0,105.0,108.9],"40":[85.8,89.8,93.8,97.7,101.7,105.7,109.7],"41":[86.3,90.4,94.4,98.4,102.4,106.4,110.5],"42":[86.8,90.9,95.0,99.0,103.1,107.2,111.2],"43":[87.4,91.5,95.6,99.7,103.8,107.9,112.0],"44":[87.9,92.0,96.2,100.3,104.5,108.6,112.7],"45":[88.4,92.5,96.7,100.9,105.1,109.3,113.5],"46":[88.9,93.1,97.3,101.5,105.8,110.0,114.2],"47":[89.3,93.6,97.9,102.1,106.4,110.7,114.9],"48":[89.8,94.1,98.4,102.7,107.0,111.3,115.7],"49":[90.3,94.6,99.0,103.3,107.7,112.0,116.4],"50":[90.7,95.1,99.5,103.9,108.3,112.7,117.1],"51":[91.2,95.6,100.1,104.5,108.9,113.3,117.7],"52":[91.7,96.1,100.6,105.0,109.5,114.0,118.4],"53":[92.1,96.6,101.1,105.6,110.1,114.6,119.1],"54":[92.6,97.1,101.6,106.2,110.7,115.2,119.8],"55":[93.0,97.6,102.2,106.7,111.3,115.9,120.4],"56":[93.4,98.1,102.7,107.3,111.9,116.5,121.1],"57":[93.9,98.5,103.2,107.8,112.5,117.1,121.8],"58":[94.3,99.0,103.7,108.4,113.0,117.7,122.4],"59":[94.7,99.5,104.2,108.9,113.6,118.3,123.1],"60":[95.2,99.9,104.7,109.4,114.2,118.9,123.7]},"wfl_P":{"45.0":[1.9,2.1,2.3,2.5,2.7,3.0,3.3],"45.5":[2.0,2.1,2.3,2.5,2.8,3.1,3.4],"46.0":[2.0,2.2,2.4,2.6,2.9,3.2,3.5],"46.5":[2.1,2.3,2.5,2.7,3.0,3.3,3.6],"47.0":[2.2,2.4,2.6,2.8,3.1,3.4,3.7],"47.5":[2.2,2.4,2.6,2.9,3.2,3.5,3.8],"48.0":[2.3,2.5,2.7,3.0,3.3,3.6,4.0],"48.5":[2.4,2.6,2.8,3.1,3.4,3.7,4.1],"49.0":[2.4,2.6,2.9,3.2,3.5,3.8,4.2],"49.5":[2.5,2.7,3.0,3.3,3.6,3.9,4.3],"50.0":[2.6,2.8,3.1,3.4,3.7,4.0,4.5],"50.5":[2.7,2.9,3.2,3.5,3.8,4.2,4.6],"51.0":[2.8,3.0,3.3,3.6,3.9,4.3,4.8],"51.5":[2.8,3.1,3.4,3.7,4.0,4.4,4.9],"52.0":[2.9,3.2,3.5,3.8,4.2,4.6,5.1],"52.5":[3.0,3.3,3.6,3.9,4.3,4.7,5.2],"53.0":[3.1,3.4,3.7,4.0,4.4,4.9,5.4],"53.5":[3.2,3.5,3.8,4.2,4.6,5.0,5.5],"54.0":[3.3,3.6,3.9,4.3,4.7,5.2,5.7],"54.5":[3.4,3.7,4.0,4.4,4.8,5.3,5.9],"55.0":[3.5,3.8,4.2,4.5,5.0,5.5,6.1],"55.5":[3.6,3.9,4.3,4.7,5.1,5.7,6.3],"56.0":[3.7,4.0,4.4,4.8,5.3,5.8,6.4],"56.5":[3.8,4.1,4.5,5.0,5.4,6.0,6.6],"57.0":[3.9,4.3,4.6,5.1,5.6,6.1,6.8],"57.5":[4.0,4.4,4.8,5.2,5.7,6.3,7.0],"58.0":[4.1,4.5,4.9,5.4,5.9,6.5,7.1],"58.5":[4.2,4.6,5.0,5.5,6.0,6.6,7.3],"59.0":[4.3,4.7,5.1,5.6,6.2,6.8,7.5],"59.5":[4.4,4.8,5.3,5.7,6.3,6.9,7.7],"60.0":[4.5,4.9,5.4,5.9,6.4,7.1,7.8],"60.5":[4.6,5.0,5.5,6.0,6.6,7.3,8.0],"61.0":[4.7,5.1,5.6,6.1,6.7,7.4,8.2],"61.5":[4.8,5.2,5.7,6.3,6.9,7.6,8.4],"62.0":[4.9,5.3,5.8,6.4,7.0,7.7,8.5],"62.5":[5.0,5.4,5.9,6.5,7.1,7.8,8.7],"63.0":[5.1,5.5,6.0,6.6,7.3,8.0,8.8],"63.5":[5.2,5.6,6.2,6.7,7.4,8.1,9.0],"64.0":[5.3,5.7,6.3,6.9,7.5,8.3,9.1],"64.5":[5.4,5.8,6.4,7.0,7.6,8.4,9.3],"65.0":[5.5,5.9,6.5,7.1,7.8,8.6,9.5],"65.5":[5.5,6.0,6.6,7.2,7.9,8.7,9.6],"66.0":[5.6,6.1,6.7,7.3,8.0,8.8,9.8],"66.5":[5.7,6.2,6.8,7.4,8.1,9.0,9.9],"67.0":[5.8,6.3,6.9,7.5,8.3,9.1,10.0],"67.5":[5.9,6.4,7.0,7.6,8.4,9.2,10.2],"68.0":[6.0,6.5,7.1,7.7,8.5,9.4,10.3],"68.5":[6.1,6.6,7.2,7.9,8.6,9.5,10.5],"69.0":[6.1,6.7,7.3,8.0,8.7,9.6,10.6],"69.5":[6.2,6.8,7.4,8.1,8.8,9.7,10.7],"70.0":[6.3,6.9,7.5,8.2,9.0,9.9,10.9],"70.5":[6.4,6.9,7.6,8.3,9.1,10.0,11.0],"71.0":[6.5,7.0,7.7,8.4,9.2,10.1,11.1],"71.5":[6.5,7.1,7.7,8.5,9.3,10.2,11.3],"72.0":[6.6,7.2,7.8,8.6,9.4,10.3,11.4],"72.5":[6.7,7.3,7.9,8.7,9.5,10.5,11.5],"73.0":[6.8,7.4,8.0,8.8,9.6,10.6,11.7],"73.5":[6.9,7.4,8.1,8.9,9.7,10.7,11.8],"74.0":[6.9,7.5,8.2,9.0,9.8,10.8,11.9],"74.5":[7.0,7.6,8.3,9.1,9.9,10.9,12.0],"75.0":[7.1,7.7,8.4,9.1,10.0,11.0,12.2],"75.5":[7.1,7.8,8.5,9.2,10.1,11.1,12.3],"76.0":[7.2,7.8,8.5,9.3,10.2,11.2,12.4],"76.5":[7.3,7.9,8.6,9.4,10.3,11.4,12.5],"77.0":[7.4,8.0,8.7,9.5,10.4,11.5,12.6],"77.5":[7.4,8.1,8.8,9.6,10.5,11.6,12.8],"78.0":[7.5,8.2,8.9,9.7,10.6,11.7,12.9],"78.5":[7.6,8.2,9.0,9.8,10.7,11.8,13.0],"79.0":[7.7,8.3,9.1,9.9,10.8,11.9,13.1],"79.5":[7.7,8.4,9.1,10.0,10.9,12.0,13.3],"80.0":[7.8,8.5,9.2,10.1,11.0,12.1,13.4],"80.5":[7.9,8.6,9.3,10.2,11.2,12.3,13.5],"81.0":[8.0,8.7,9.4,10.3,11.3,12.4,13.7],"81.5":[8.1,8.8,9.5,10.4,11.4,12.5,13.8],"82.0":[8.1,8.8,9.6,10.5,11.5,12.6,13.9],"82.5":[8.2,8.9,9.7,10.6,11.6,12.8,14.1],"83.0":[8.3,9.0,9.8,10.7,11.8,12.9,14.2],"83.5":[8.4,9.1,9.9,10.9,11.9,13.1,14.4],"84.0":[8.5,9.2,10.1,11.0,12.0,13.2,14.5],"84.5":[8.6,9.3,10.2,11.1,12.1,13.3,14.7],"85.0":[8.7,9.4,10.3,11.2,12.3,13.5,14.9],"85.5":[8.8,9.5,10.4,11.3,12.4,13.6,15.0],"86.0":[8.9,9.7,10.5,11.5,12.6,13.8,15.2],"86.5":[9.0,9.8,10.6,11.6,12.7,13.9,15.4],"87.0":[9.1,9.9,10.7,11.7,12.8,14.1,15.5],"87.5":[9.2,10.0,10.9,11.8,13.0,14.2,15.7],"88.0":[9.3,10.1,11.0,12.0,13.1,14.4,15.9],"88.5":[9.4,10.2,11.1,12.1,13.2,14.5,16.0],"89.0":[9.5,10.3,11.2,12.2,13.4,14.7,16.2],"89.5":[9.6,10.4,11.3,12.3,13.5,14.8,16.4],"90.0":[9.7,10.5,11.4,12.5,13.7,15.0,16.5],"90.5":[9.8,10.6,11.5,12.6,13.8,15.1,16.7],"91.0":[9.9,10.7,11.7,12.7,13.9,15.3,16.9],"91.5":[10.0,10.8,11.8,12.8,14.1,15.5,17.0],"92.0":[10.1,10.9,11.9,13.0,14.2,15.6,17.2],"92.5":[10.1,11.0,12.0,13.1,14.3,15.8,17.4],"93.0":[10.2,11.1,12.1,13.2,14.5,15.9,17.5],"93.5":[10.3,11.2,12.2,13.3,14.6,16.1,17.7],"94.0":[10.4,11.3,12.3,13.5,14.7,16.2,17.9],"94.5":[10.5,11.4,12.4,13.6,14.9,16.4,18.0],"95.0":[10.6,11.5,12.6,13.7,15.0,16.5,18.2],"95.5":[10.7,11.6,12.7,13.8,15.2,16.7,18.4],"96.0":[10.8,11.7,12.8,14.0,15.3,16.8,18.6],"96.5":[10.9,11.8,12.9,14.1,15.4,17.0,18.7],"97.0":[11.0,12.0,13.0,14.2,15.6,17.1,18.9],"97.5":[11.1,12.1,13.1,14.4,15.7,17.3,19.1],"98.0":[11.2,12.2,13.3,14.5,15.9,17.5,19.3],"98.5":[11.3,12.3,13.4,14.6,16.0,17.6,19.5],"99.0":[11.4,12.4,13.5,14.8,16.2,17.8,19.6],"99.5":[11.5,12.5,13.6,14.9,16.3,18.0,19.8],"100.0":[11.6,12.6,13.7,15.0,16.5,18.1,20.0],"100.5":[11.7,12.7,13.9,15.2,16.6,18.3,20.2],"101.0":[11.8,12.8,14.0,15.3,16.8,18.5,20.4],"101.5":[11.9,13.0,14.1,15.5,17.0,18.7,20.6],"102.0":[12.0,13.1,14.3,15.6,17.1,18.9,20.8],"102.5":[12.1,13.2,14.4,15.8,17.3,19.0,21.0],"103.0":[12.3,13.3,14.5,15.9,17.5,19.2,21.3],"103.5":[12.4,13.5,14.7,16.1,17.6,19.4,21.5],"104.0":[12.5,13.6,14.8,16.2,17.8,19.6,21.7],"104.5":[12.6,13.7,15.0,16.4,18.0,19.8,21.9],"105.0":[12.7,13.8,15.1,16.5,18.2,20.0,22.2],"105.5":[12.8,14.0,15.3,16.7,18.4,20.2,22.4],"106.0":[13.0,14.1,15.4,16.9,18.5,20.5,22.6],"106.5":[13.1,14.3,15.6,17.1,18.7,20.7,22.9],"107.0":[13.2,14.4,15.7,17.2,18.9,20.9,23.1],"107.5":[13.3,14.5,15.9,17.4,19.1,21.1,23.4],"108.0":[13.5,14.7,16.0,17.6,19.3,21.3,23.6],"108.5":[13.6,14.8,16.2,17.8,19.5,21.6,23.9],"109.0":[13.7,15.0,16.4,18.0,19.7,21.8,24.2],"109.5":[13.9,15.1,16.5,18.1,20.0,22.0,24.4],"110.0":[14.0,15.3,16.7,18.3,20.2,22.3,24.7]},"wfh_P":{"65.0":[5.6,6.1,6.6,7.2,7.9,8.7,9.7],"65.5":[5.7,6.2,6.7,7.4,8.1,8.9,9.8],"66.0":[5.8,6.3,6.8,7.5,8.2,9.0,10.0],"66.5":[5.8,6.4,6.9,7.6,8.3,9.1,10.1],"67.0":[5.9,6.4,7.0,7.7,8.4,9.3,10.2],"67.5":[6.0,6.5,7.1,7.8,8.5,9.4,10.4],"68.0":[6.1,6.6,7.2,7.9,8.7,9.5,10.5],"68.5":[6.2,6.7,7.3,8.0,8.8,9.7,10.7],"69.0":[6.3,6.8,7.4,8.1,8.9,9.8,10.8],"69.5":[6.3,6.9,7.5,8.2,9.0,9.9,10.9],"70.0":[6.4,7.0,7.6,8.3,9.1,10.0,11.1],"70.5":[6.5,7.1,7.7,8.4,9.2,10.1,11.2],"71.0":[6.6,7.1,7.8,8.5,9.3,10.3,11.3],"71.5":[6.7,7.2,7.9,8.6,9.4,10.4,11.5],"72.0":[6.7,7.3,8.0,8.7,9.5,10.5,11.6],"72.5":[6.8,7.4,8.1,8.8,9.7,10.6,11.7],"73.0":[6.9,7.5,8.1,8.9,9.8,10.7,11.8],"73.5":[7.0,7.6,8.2,9.0,9.9,10.8,12.0],"74.0":[7.0,7.6,8.3,9.1,10.0,11.0,12.1],"74.5":[7.1,7.7,8.4,9.2,10.1,11.1,12.2],"75.0":[7.2,7.8,8.5,9.3,10.2,11.2,12.3],"75.5":[7.2,7.9,8.6,9.4,10.3,11.3,12.5],"76.0":[7.3,8.0,8.7,9.5,10.4,11.4,12.6],"76.5":[7.4,8.0,8.7,9.6,10.5,11.5,12.7],"77.0":[7.5,8.1,8.8,9.6,10.6,11.6,12.8],"77.5":[7.5,8.2,8.9,9.7,10.7,11.7,12.9],"78.0":[7.6,8.3,9.0,9.8,10.8,11.8,13.1],"78.5":[7.7,8.4,9.1,9.9,10.9,12.0,13.2],"79.0":[7.8,8.4,9.2,10.0,11.0,12.1,13.3],"79.5":[7.8,8.5,9.3,10.1,11.1,12.2,13.4],"80.0":[7.9,8.6,9.4,10.2,11.2,12.3,13.6],"80.5":[8.0,8.7,9.5,10.3,11.3,12.4,13.7],"81.0":[8.1,8.8,9.6,10.4,11.4,12.6,13.9],"81.5":[8.2,8.9,9.7,10.6,11.6,12.7,14.0],"82.0":[8.3,9.0,9.8,10.7,11.7,12.8,14.1],"82.5":[8.4,9.1,9.9,10.8,11.8,13.0,14.3],"83.0":[8.5,9.2,10.0,10.9,11.9,13.1,14.5],"83.5":[8.5,9.3,10.1,11.0,12.1,13.3,14.6],"84.0":[8.6,9.4,10.2,11.1,12.2,13.4,14.8],"84.5":[8.7,9.5,10.3,11.3,12.3,13.5,14.9],"85.0":[8.8,9.6,10.4,11.4,12.5,13.7,15.1],"85.5":[8.9,9.7,10.6,11.5,12.6,13.8,15.3],"86.0":[9.0,9.8,10.7,11.6,12.7,14.0,15.4],"86.5":[9.1,9.9,10.8,11.8,12.9,14.2,15.6],"87.0":[9.2,10.0,10.9,11.9,13.0,14.3,15.8],"87.5":[9.3,10.1,11.0,12.0,13.2,14.5,15.9],"88.0":[9.4,10.2,11.1,12.1,13.3,14.6,16.1],"88.5":[9.5,10.3,11.2,12.3,13.4,14.8,16.3],"89.0":[9.6,10.4,11.4,12.4,13.6,14.9,16.4],"89.5":[9.7,10.5,11.5,12.5,13.7,15.1,16.6],"90.0":[9.8,10.6,11.6,12.6,13.8,15.2,16.8],"90.5":[9.9,10.7,11.7,12.8,14.0,15.4,16.9],"91.0":[10.0,10.9,11.8,12.9,14.1,15.5,17.1],"91.5":[10.1,11.0,11.9,13.0,14.3,15.7,17.3],"92.0":[10.2,11.1,12.0,13.1,14.4,15.8,17.4],"92.5":[10.3,11.2,12.1,13.3,14.5,16.0,17.6],"93.0":[10.4,11.3,12.3,13.4,14.7,16.1,17.8],"93.5":[10.5,11.4,12.4,13.5,14.8,16.3,17.9],"94.0":[10.6,11.5,12.5,13.6,14.9,16.4,18.1],"94.5":[10.7,11.6,12.6,13.8,15.1,16.6,18.3],"95.0":[10.8,11.7,12.7,13.9,15.2,16.7,18.5],"95.5":[10.8,11.8,12.8,14.0,15.4,16.9,18.6],"96.0":[10.9,11.9,12.9,14.1,15.5,17.0,18.8],"96.5":[11.0,12.0,13.1,14.3,15.6,17.2,19.0],"97.0":[11.1,12.1,13.2,14.4,15.8,17.4,19.2],"97.5":[11.2,12.2,13.3,14.5,15.9,17.5,19.3],"98.0":[11.3,12.3,13.4,14.7,16.1,17.7,19.5],"98.5":[11.4,12.4,13.5,14.8,16.2,17.9,19.7],"99.0":[11.5,12.5,13.7,14.9,16.4,18.0,19.9],"99.5":[11.6,12.7,13.8,15.1,16.5,18.2,20.1],"100.0":[11.7,12.8,13.9,15.2,16.7,18.4,20.3],"100.5":[11.9,12.9,14.1,15.4,16.9,18.6,20.5],"101.0":[12.0,13.0,14.2,15.5,17.0,18.7,20.7],"101.5":[12.1,13.1,14.3,15.7,17.2,18.9,20.9],"102.0":[12.2,13.3,14.5,15.8,17.4,19.1,21.1],"102.5":[12.3,13.4,14.6,16.0,17.5,19.3,21.4],"103.0":[12.4,13.5,14.7,16.1,17.7,19.5,21.6],"103.5":[12.5,13.6,14.9,16.3,17.9,19.7,21.8],"104.0":[12.6,13.8,15.0,16.4,18.1,19.9,22.0],"104.5":[12.8,13.9,15.2,16.6,18.2,20.1,22.3],"105.0":[12.9,14.0,15.3,16.8,18.4,20.3,22.5],"105.5":[13.0,14.2,15.5,16.9,18.6,20.5,22.7],"106.0":[13.1,14.3,15.6,17.1,18.8,20.8,23.0],"106.5":[13.3,14.5,15.8,17.3,19.0,21.0,23.2],"107.0":[13.4,14.6,15.9,17.5,19.2,21.2,23.5],"107.5":[13.5,14.7,16.1,17.7,19.4,21.4,23.7],"108.0":[13.7,14.9,16.3,17.8,19.6,21.7,24.0],"108.5":[13.8,15.0,16.4,18.0,19.8,21.9,24.3],"109.0":[13.9,15.2,16.6,18.2,20.0,22.1,24.5],"109.5":[14.1,15.4,16.8,18.4,20.3,22.4,24.8],"110.0":[14.2,15.5,17.0,18.6,20.5,22.6,25.1],"110.5":[14.4,15.7,17.1,18.8,20.7,22.9,25.4],"111.0":[14.5,15.8,17.3,19.0,20.9,23.1,25.7],"111.5":[14.7,16.0,17.5,19.2,21.2,23.4,26.0],"112.0":[14.8,16.2,17.7,19.4,21.4,23.6,26.2],"112.5":[15.0,16.3,17.9,19.6,21.6,23.9,26.5],"113.0":[15.1,16.5,18.0,19.8,21.8,24.2,26.8],"113.5":[15.3,16.7,18.2,20.0,22.1,24.4,27.1],"114.0":[15.4,16.8,18.4,20.2,22.3,24.7,27.4],"114.5":[15.6,17.0,18.6,20.5,22.6,25.0,27.8],"115.0":[15.7,17.2,18.8,20.7,22.8,25.2,28.1],"115.5":[15.9,17.3,19.0,20.9,23.0,25.5,28.4],"116.0":[16.0,17.5,19.2,21.1,23.3,25.8,28.7],"116.5":[16.2,17.7,19.4,21.3,23.5,26.1,29.0],"117.0":[16.3,17.8,19.6,21.5,23.8,26.3,29.3],"117.5":[16.5,18.0,19.8,21.7,24.0,26.6,29.6],"118.0":[16.6,18.2,19.9,22.0,24.2,26.9,29.9],"118.5":[16.8,18.4,20.1,22.2,24.5,27.2,30.3],"119.0":[16.9,18.5,20.3,22.4,24.7,27.4,30.6],"119.5":[17.1,18.7,20.5,22.6,25.0,27.7,30.9],"120.0":[17.3,18.9,20.7,22.8,25.2,28.0,31.2]},"bfa_P":{"0":[10.1,11.1,12.2,13.3,14.6,16.1,17.7],"1":[10.8,12.0,13.2,14.6,16.0,17.5,19.1],"2":[11.8,13.0,14.3,15.8,17.3,19.0,20.7],"3":[12.4,13.6,14.9,16.4,17.9,19.7,21.5],"4":[12.7,13.9,15.2,16.7,18.3,20.0,22.0],"5":[12.9,14.1,15.4,16.8,18.4,20.2,22.2],"6":[13.0,14.1,15.5,16.9,18.5,20.3,22.3],"7":[13.0,14.2,15.5,16.9,18.5,20.3,22.3],"8":[13.0,14.1,15.4,16.8,18.4,20.2,22.2],"9":[12.9,14.1,15.3,16.7,18.3,20.1,22.1],"10":[12.9,14.0,15.2,16.6,18.2,19.9,21.9],"11":[12.8,13.9,15.1,16.5,18.0,19.8,21.8],"12":[12.7,13.8,15.0,16.4,17.9,19.6,21.6],"13":[12.6,13.7,14.9,16.2,17.7,19.5,21.4],"14":[12.6,13.6,14.8,16.1,17.6,19.3,21.3],"15":[12.5,13.5,14.7,16.0,17.5,19.2,21.1],"16":[12.4,13.5,14.6,15.9,17.4,19.1,21.0],"17":[12.4,13.4,14.5,15.8,17.3,18.9,20.9],"18":[12.3,13.3,14.4,15.7,17.2,18.8,20.8],"19":[12.3,13.3,14.4,15.7,17.1,18.8,20.7],"20":[12.2,13.2,14.3,15.6,17.0,18.7,20.6],"21":[12.2,13.2,14.3,15.5,17.0,18.6,20.5],"22":[12.2,13.1,14.2,15.5,16.9,18.5,20.4],"23":[12.2,13.1,14.2,15.4,16.9,18.5,20.4],"24":[12.4,13.3,14.4,15.7,17.1,18.7,20.6],"25":[12.4,13.3,14.4,15.7,17.1,18.7,20.6],"26":[12.3,13.3,14.4,15.6,17.0,18.7,20.6],"27":[12.3,13.3,14.4,15.6,17.0,18.6,20.5],"28":[12.3,13.3,14.3,15.6,17.0,18.6,20.5],"29":[12.3,13.2,14.3,15.6,17.0,18.6,20.4],"30":[12.3,13.2,14.3,15.5,16.9,18.5,20.4],"31":[12.2,13.2,14.3,15.5,16.9,18.5,20.4],"32":[12.2,13.2,14.3,15.5,16.9,18.5,20.4],"33":[12.2,13.1,14.2,15.5,16.9,18.5,20.3],"34":[12.2,13.1,14.2,15.4,16.8,18.5,20.3],"35":[12.1,13.1,14.2,15.4,16.8,18.4,20.3],"36":[12.1,13.1,14.2,15.4,16.8,18.4,20.3],"37":[12.1,13.1,14.1,15.4,16.8,18.4,20.3],"38":[12.1,13.0,14.1,15.4,16.8,18.4,20.3],"39":[12.0,13.0,14.1,15.3,16.8,18.4,20.3],"40":[12.0,13.0,14.1,15.3,16.8,18.4,20.3],"41":[12.0,13.0,14.1,15.3,16.8,18.4,20.4],"42":[12.0,12.9,14.0,15.3,16.8,18.4,20.4],"43":[11.9,12.9,14.0,15.3,16.8,18.4,20.4],"44":[11.9,12.9,14.0,15.3,16.8,18.5,20.4],"45":[11.9,12.9,14.0,15.3,16.8,18.5,20.5],"46":[11.9,12.9,14.0,15.3,16.8,18.5,20.5],"47":[11.8,12.8,14.0,15.3,16.8,18.5,20.5],"48":[11.8,12.8,14.0,15.3,16.8,18.5,20.6],"49":[11.8,12.8,13.9,15.3,16.8,18.5,20.6],"50":[11.8,12.8,13.9,15.3,16.8,18.6,20.7],"51":[11.8,12.8,13.9,15.3,16.8,18.6,20.7],"52":[11.7,12.8,13.9,15.2,16.8,18.6,20.7],"53":[11.7,12.7,13.9,15.3,16.8,18.6,20.8],"54":[11.7,12.7,13.9,15.3,16.8,18.7,20.8],"55":[11.7,12.7,13.9,15.3,16.8,18.7,20.9],"56":[11.7,12.7,13.9,15.3,16.8,18.7,20.9],"57":[11.7,12.7,13.9,15.3,16.9,18.7,21.0],"58":[11.7,12.7,13.9,15.3,16.9,18.8,21.0],"59":[11.6,12.7,13.9,15.3,16.9,18.8,21.0],"60":[11.6,12.7,13.9,15.3,16.9,18.8,21.1]},"bmi518_L":{"61":[12.1,13.0,14.1,15.3,16.6,18.3,20.2],"62":[12.1,13.0,14.1,15.3,16.6,18.3,20.2],"63":[12.1,13.0,14.1,15.3,16.7,18.3,20.2],"64":[12.1,13.0,14.1,15.3,16.7,18.3,20.3],"65":[12.1,13.0,14.1,15.3,16.7,18.3,20.3],"66":[12.1,13.0,14.1,15.3,16.7,18.4,20.4],"67":[12.1,13.0,14.1,15.3,16.7,18.4,20.4],"68":[12.1,13.0,14.1,15.3,16.7,18.4,20.5],"69":[12.1,13.0,14.1,15.3,16.7,18.4,20.5],"70":[12.1,13.0,14.1,15.3,16.7,18.5,20.6],"71":[12.1,13.0,14.1,15.3,16.7,18.5,20.6],"72":[12.1,13.0,14.1,15.3,16.8,18.5,20.7],"73":[12.1,13.0,14.1,15.3,16.8,18.6,20.8],"74":[12.2,13.1,14.1,15.3,16.8,18.6,20.8],"75":[12.2,13.1,14.1,15.3,16.8,18.6,20.9],"76":[12.2,13.1,14.1,15.4,16.8,18.7,21.0],"77":[12.2,13.1,14.1,15.4,16.9,18.7,21.0],"78":[12.2,13.1,14.1,15.4,16.9,18.7,21.1],"79":[12.2,13.1,14.1,15.4,16.9,18.8,21.2],"80":[12.2,13.1,14.2,15.4,16.9,18.8,21.3],"81":[12.2,13.1,14.2,15.4,17.0,18.9,21.3],"82":[12.2,13.1,14.2,15.4,17.0,18.9,21.4],"83":[12.2,13.1,14.2,15.5,17.0,19.0,21.5],"84":[12.3,13.1,14.2,15.5,17.0,19.0,21.6],"85":[12.3,13.2,14.2,15.5,17.1,19.1,21.7],"86":[12.3,13.2,14.2,15.5,17.1,19.1,21.8],"87":[12.3,13.2,14.3,15.5,17.1,19.2,21.9],"88":[12.3,13.2,14.3,15.6,17.2,19.2,22.0],"89":[12.3,13.2,14.3,15.6,17.2,19.3,22.0],"90":[12.3,13.2,14.3,15.6,17.2,19.3,22.1],"91":[12.3,13.2,14.3,15.6,17.3,19.4,22.2],"92":[12.3,13.2,14.3,15.6,17.3,19.4,22.4],"93":[12.4,13.3,14.3,15.7,17.3,19.5,22.5],"94":[12.4,13.3,14.4,15.7,17.4,19.6,22.6],"95":[12.4,13.3,14.4,15.7,17.4,19.6,22.7],"96":[12.4,13.3,14.4,15.7,17.4,19.7,22.8],"97":[12.4,13.3,14.4,15.8,17.5,19.7,22.9],"98":[12.4,13.3,14.4,15.8,17.5,19.8,23.0],"99":[12.4,13.3,14.4,15.8,17.5,19.9,23.1],"100":[12.4,13.4,14.5,15.8,17.6,19.9,23.3],"101":[12.5,13.4,14.5,15.9,17.6,20.0,23.4],"102":[12.5,13.4,14.5,15.9,17.7,20.1,23.5],"103":[12.5,13.4,14.5,15.9,17.7,20.1,23.6],"104":[12.5,13.4,14.5,15.9,17.7,20.2,23.8],"105":[12.5,13.4,14.6,16.0,17.8,20.3,23.9],"106":[12.5,13.5,14.6,16.0,17.8,20.3,24.0],"107":[12.5,13.5,14.6,16.0,17.9,20.4,24.2],"108":[12.6,13.5,14.6,16.0,17.9,20.5,24.3],"109":[12.6,13.5,14.6,16.1,18.0,20.5,24.4],"110":[12.6,13.5,14.7,16.1,18.0,20.6,24.6],"111":[12.6,13.5,14.7,16.1,18.0,20.7,24.7],"112":[12.6,13.6,14.7,16.2,18.1,20.8,24.9],"113":[12.6,13.6,14.7,16.2,18.1,20.8,25.0],"114":[12.7,13.6,14.8,16.2,18.2,20.9,25.1],"115":[12.7,13.6,14.8,16.3,18.2,21.0,25.3],"116":[12.7,13.6,14.8,16.3,18.3,21.1,25.5],"117":[12.7,13.7,14.8,16.3,18.3,21.2,25.6],"118":[12.7,13.7,14.9,16.4,18.4,21.2,25.8],"119":[12.8,13.7,14.9,16.4,18.4,21.3,25.9],"120":[12.8,13.7,14.9,16.4,18.5,21.4,26.1],"121":[12.8,13.8,15.0,16.5,18.5,21.5,26.2],"122":[12.8,13.8,15.0,16.5,18.6,21.6,26.4],"123":[12.8,13.8,15.0,16.6,18.6,21.7,26.6],"124":[12.9,13.8,15.0,16.6,18.7,21.7,26.7],"125":[12.9,13.9,15.1,16.6,18.8,21.8,26.9],"126":[12.9,13.9,15.1,16.7,18.8,21.9,27.0],"127":[12.9,13.9,15.1,16.7,18.9,22.0,27.2],"128":[13.0,13.9,15.2,16.8,18.9,22.1,27.4],"129":[13.0,14.0,15.2,16.8,19.0,22.2,27.5],"130":[13.0,14.0,15.2,16.9,19.0,22.3,27.7],"131":[13.0,14.0,15.3,16.9,19.1,22.4,27.9],"132":[13.1,14.1,15.3,16.9,19.2,22.5,28.0],"133":[13.1,14.1,15.3,17.0,19.2,22.5,28.2],"134":[13.1,14.1,15.4,17.0,19.3,22.6,28.4],"135":[13.1,14.1,15.4,17.1,19.3,22.7,28.5],"136":[13.2,14.2,15.5,17.1,19.4,22.8,28.7],"137":[13.2,14.2,15.5,17.2,19.5,22.9,28.8],"138":[13.2,14.2,15.5,17.2,19.5,23.0,29.0],"139":[13.2,14.3,15.6,17.3,19.6,23.1,29.2],"140":[13.3,14.3,15.6,17.3,19.7,23.2,29.3],"141":[13.3,14.3,15.7,17.4,19.7,23.3,29.5],"142":[13.3,14.4,15.7,17.4,19.8,23.4,29.6],"143":[13.4,14.4,15.7,17.5,19.9,23.5,29.8],"144":[13.4,14.5,15.8,17.5,19.9,23.6,30.0],"145":[13.4,14.5,15.8,17.6,20.0,23.7,30.1],"146":[13.5,14.5,15.9,17.6,20.1,23.8,30.3],"147":[13.5,14.6,15.9,17.7,20.2,23.9,30.4],"148":[13.5,14.6,16.0,17.8,20.2,24.0,30.6],"149":[13.6,14.6,16.0,17.8,20.3,24.1,30.7],"150":[13.6,14.7,16.1,17.9,20.4,24.2,30.9],"151":[13.6,14.7,16.1,17.9,20.4,24.3,31.0],"152":[13.7,14.8,16.2,18.0,20.5,24.4,31.1],"153":[13.7,14.8,16.2,18.0,20.6,24.5,31.3],"154":[13.7,14.8,16.3,18.1,20.7,24.6,31.4],"155":[13.8,14.9,16.3,18.2,20.8,24.7,31.6],"156":[13.8,14.9,16.4,18.2,20.8,24.8,31.7],"157":[13.8,15.0,16.4,18.3,20.9,24.9,31.8],"158":[13.9,15.0,16.5,18.4,21.0,25.0,31.9],"159":[13.9,15.1,16.5,18.4,21.1,25.1,32.1],"160":[14.0,15.1,16.6,18.5,21.1,25.2,32.2],"161":[14.0,15.2,16.6,18.6,21.2,25.2,32.3],"162":[14.0,15.2,16.7,18.6,21.3,25.3,32.4],"163":[14.1,15.2,16.7,18.7,21.4,25.4,32.6],"164":[14.1,15.3,16.8,18.7,21.5,25.5,32.7],"165":[14.1,15.3,16.8,18.8,21.5,25.6,32.8],"166":[14.2,15.4,16.9,18.9,21.6,25.7,32.9],"167":[14.2,15.4,17.0,18.9,21.7,25.8,33.0],"168":[14.3,15.5,17.0,19.0,21.8,25.9,33.1],"169":[14.3,15.5,17.1,19.1,21.8,26.0,33.2],"170":[14.3,15.6,17.1,19.1,21.9,26.1,33.3],"171":[14.4,15.6,17.2,19.2,22.0,26.2,33.4],"172":[14.4,15.7,17.2,19.3,22.1,26.3,33.5],"173":[14.5,15.7,17.3,19.3,22.2,26.4,33.5],"174":[14.5,15.7,17.3,19.4,22.2,26.5,33.6],"175":[14.5,15.8,17.4,19.5,22.3,26.5,33.7],"176":[14.6,15.8,17.4,19.5,22.4,26.6,33.8],"177":[14.6,15.9,17.5,19.6,22.5,26.7,33.9],"178":[14.6,15.9,17.5,19.6,22.5,26.8,33.9],"179":[14.7,16.0,17.6,19.7,22.6,26.9,34.0],"180":[14.7,16.0,17.6,19.8,22.7,27.0,34.1],"181":[14.7,16.1,17.7,19.8,22.8,27.1,34.1],"182":[14.8,16.1,17.8,19.9,22.8,27.1,34.2],"183":[14.8,16.1,17.8,20.0,22.9,27.2,34.3],"184":[14.8,16.2,17.9,20.0,23.0,27.3,34.3],"185":[14.9,16.2,17.9,20.1,23.0,27.4,34.4],"186":[14.9,16.3,18.0,20.1,23.1,27.4,34.5],"187":[15.0,16.3,18.0,20.2,23.2,27.5,34.5],"188":[15.0,16.3,18.1,20.3,23.3,27.6,34.6],"189":[15.0,16.4,18.1,20.3,23.3,27.7,34.6],"190":[15.0,16.4,18.2,20.4,23.4,27.7,34.7],"191":[15.1,16.5,18.2,20.4,23.5,27.8,34.7],"192":[15.1,16.5,18.2,20.5,23.5,27.9,34.8],"193":[15.1,16.5,18.3,20.6,23.6,27.9,34.8],"194":[15.2,16.6,18.3,20.6,23.7,28.0,34.8],"195":[15.2,16.6,18.4,20.7,23.7,28.1,34.9],"196":[15.2,16.7,18.4,20.7,23.8,28.1,34.9],"197":[15.3,16.7,18.5,20.8,23.8,28.2,35.0],"198":[15.3,16.7,18.5,20.8,23.9,28.3,35.0],"199":[15.3,16.8,18.6,20.9,24.0,28.3,35.0],"200":[15.3,16.8,18.6,20.9,24.0,28.4,35.1],"201":[15.4,16.8,18.7,21.0,24.1,28.5,35.1],"202":[15.4,16.9,18.7,21.0,24.2,28.5,35.1],"203":[15.4,16.9,18.7,21.1,24.2,28.6,35.2],"204":[15.4,16.9,18.8,21.1,24.3,28.6,35.2],"205":[15.5,17.0,18.8,21.2,24.3,28.7,35.2],"206":[15.5,17.0,18.9,21.2,24.4,28.7,35.2],"207":[15.5,17.0,18.9,21.3,24.4,28.8,35.3],"208":[15.5,17.1,18.9,21.3,24.5,28.9,35.3],"209":[15.6,17.1,19.0,21.4,24.5,28.9,35.3],"210":[15.6,17.1,19.0,21.4,24.6,29.0,35.3],"211":[15.6,17.1,19.1,21.5,24.7,29.0,35.4],"212":[15.6,17.2,19.1,21.5,24.7,29.1,35.4],"213":[15.6,17.2,19.1,21.6,24.8,29.1,35.4],"214":[15.7,17.2,19.2,21.6,24.8,29.2,35.4],"215":[15.7,17.3,19.2,21.7,24.9,29.2,35.4],"216":[15.7,17.3,19.2,21.7,24.9,29.2,35.4],"217":[15.7,17.3,19.3,21.8,25.0,29.3,35.4],"218":[15.7,17.3,19.3,21.8,25.0,29.3,35.5],"219":[15.7,17.4,19.3,21.8,25.1,29.4,35.5],"220":[15.8,17.4,19.4,21.9,25.1,29.4,35.5],"221":[15.8,17.4,19.4,21.9,25.1,29.5,35.5],"222":[15.8,17.4,19.4,22.0,25.2,29.5,35.5],"223":[15.8,17.5,19.5,22.0,25.2,29.5,35.5],"224":[15.8,17.5,19.5,22.0,25.3,29.6,35.5],"225":[15.8,17.5,19.5,22.1,25.3,29.6,35.5],"226":[15.8,17.5,19.6,22.1,25.4,29.6,35.5],"227":[15.8,17.5,19.6,22.2,25.4,29.7,35.5],"228":[15.9,17.6,19.6,22.2,25.4,29.7,35.5]},"bmi518_P":{"61":[11.8,12.7,13.9,15.2,16.9,18.9,21.3],"62":[11.8,12.7,13.9,15.2,16.9,18.9,21.4],"63":[11.8,12.7,13.9,15.2,16.9,18.9,21.5],"64":[11.8,12.7,13.9,15.2,16.9,18.9,21.5],"65":[11.7,12.7,13.9,15.2,16.9,19.0,21.6],"66":[11.7,12.7,13.9,15.2,16.9,19.0,21.7],"67":[11.7,12.7,13.9,15.2,16.9,19.0,21.7],"68":[11.7,12.7,13.9,15.3,17.0,19.1,21.8],"69":[11.7,12.7,13.9,15.3,17.0,19.1,21.9],"70":[11.7,12.7,13.9,15.3,17.0,19.1,22.0],"71":[11.7,12.7,13.9,15.3,17.0,19.2,22.1],"72":[11.7,12.7,13.9,15.3,17.0,19.2,22.1],"73":[11.7,12.7,13.9,15.3,17.0,19.3,22.2],"74":[11.7,12.7,13.9,15.3,17.0,19.3,22.3],"75":[11.7,12.7,13.9,15.3,17.1,19.3,22.4],"76":[11.7,12.7,13.9,15.3,17.1,19.4,22.5],"77":[11.7,12.7,13.9,15.3,17.1,19.4,22.6],"78":[11.7,12.7,13.9,15.3,17.1,19.5,22.7],"79":[11.7,12.7,13.9,15.3,17.2,19.5,22.8],"80":[11.7,12.7,13.9,15.3,17.2,19.6,22.9],"81":[11.7,12.7,13.9,15.4,17.2,19.6,23.0],"82":[11.7,12.7,13.9,15.4,17.2,19.7,23.1],"83":[11.7,12.7,13.9,15.4,17.3,19.7,23.2],"84":[11.8,12.7,13.9,15.4,17.3,19.8,23.3],"85":[11.8,12.7,13.9,15.4,17.3,19.8,23.4],"86":[11.8,12.8,14.0,15.4,17.4,19.9,23.5],"87":[11.8,12.8,14.0,15.5,17.4,20.0,23.6],"88":[11.8,12.8,14.0,15.5,17.4,20.0,23.7],"89":[11.8,12.8,14.0,15.5,17.5,20.1,23.9],"90":[11.8,12.8,14.0,15.5,17.5,20.1,24.0],"91":[11.8,12.8,14.0,15.5,17.5,20.2,24.1],"92":[11.8,12.8,14.0,15.6,17.6,20.3,24.2],"93":[11.8,12.8,14.1,15.6,17.6,20.3,24.4],"94":[11.9,12.9,14.1,15.6,17.6,20.4,24.5],"95":[11.9,12.9,14.1,15.7,17.7,20.5,24.6],"96":[11.9,12.9,14.1,15.7,17.7,20.6,24.8],"97":[11.9,12.9,14.1,15.7,17.8,20.6,24.9],"98":[11.9,12.9,14.2,15.7,17.8,20.7,25.1],"99":[11.9,12.9,14.2,15.8,17.9,20.8,25.2],"100":[11.9,13.0,14.2,15.8,17.9,20.9,25.3],"101":[12.0,13.0,14.2,15.8,18.0,20.9,25.5],"102":[12.0,13.0,14.3,15.9,18.0,21.0,25.6],"103":[12.0,13.0,14.3,15.9,18.1,21.1,25.8],"104":[12.0,13.0,14.3,15.9,18.1,21.2,25.9],"105":[12.0,13.1,14.3,16.0,18.2,21.3,26.1],"106":[12.1,13.1,14.4,16.0,18.2,21.3,26.2],"107":[12.1,13.1,14.4,16.1,18.3,21.4,26.4],"108":[12.1,13.1,14.4,16.1,18.3,21.5,26.5],"109":[12.1,13.2,14.5,16.1,18.4,21.6,26.7],"110":[12.1,13.2,14.5,16.2,18.4,21.7,26.8],"111":[12.2,13.2,14.5,16.2,18.5,21.8,27.0],"112":[12.2,13.2,14.6,16.3,18.6,21.9,27.2],"113":[12.2,13.3,14.6,16.3,18.6,21.9,27.3],"114":[12.2,13.3,14.6,16.3,18.7,22.0,27.5],"115":[12.3,13.3,14.7,16.4,18.7,22.1,27.6],"116":[12.3,13.4,14.7,16.4,18.8,22.2,27.8],"117":[12.3,13.4,14.7,16.5,18.8,22.3,27.9],"118":[12.3,13.4,14.8,16.5,18.9,22.4,28.1],"119":[12.4,13.4,14.8,16.6,19.0,22.5,28.2],"120":[12.4,13.5,14.8,16.6,19.0,22.6,28.4],"121":[12.4,13.5,14.9,16.7,19.1,22.7,28.5],"122":[12.4,13.5,14.9,16.7,19.2,22.8,28.7],"123":[12.5,13.6,15.0,16.8,19.2,22.8,28.8],"124":[12.5,13.6,15.0,16.8,19.3,22.9,29.0],"125":[12.5,13.6,15.0,16.9,19.4,23.0,29.1],"126":[12.5,13.7,15.1,16.9,19.4,23.1,29.3],"127":[12.6,13.7,15.1,17.0,19.5,23.2,29.4],"128":[12.6,13.7,15.2,17.0,19.6,23.3,29.6],"129":[12.6,13.8,15.2,17.1,19.6,23.4,29.7],"130":[12.7,13.8,15.3,17.1,19.7,23.5,29.9],"131":[12.7,13.8,15.3,17.2,19.8,23.6,30.0],"132":[12.7,13.9,15.3,17.2,19.9,23.7,30.2],"133":[12.8,13.9,15.4,17.3,19.9,23.8,30.3],"134":[12.8,14.0,15.4,17.4,20.0,23.9,30.5],"135":[12.8,14.0,15.5,17.4,20.1,24.0,30.6],"136":[12.9,14.0,15.5,17.5,20.2,24.1,30.8],"137":[12.9,14.1,15.6,17.5,20.2,24.2,30.9],"138":[12.9,14.1,15.6,17.6,20.3,24.3,31.1],"139":[13.0,14.2,15.7,17.7,20.4,24.4,31.2],"140":[13.0,14.2,15.7,17.7,20.5,24.5,31.4],"141":[13.0,14.3,15.8,17.8,20.6,24.7,31.5],"142":[13.1,14.3,15.8,17.9,20.6,24.8,31.6],"143":[13.1,14.3,15.9,17.9,20.7,24.9,31.8],"144":[13.2,14.4,16.0,18.0,20.8,25.0,31.9],"145":[13.2,14.4,16.0,18.1,20.9,25.1,32.0],"146":[13.2,14.5,16.1,18.1,21.0,25.2,32.2],"147":[13.3,14.5,16.1,18.2,21.1,25.3,32.3],"148":[13.3,14.6,16.2,18.3,21.1,25.4,32.4],"149":[13.3,14.6,16.2,18.3,21.2,25.5,32.6],"150":[13.4,14.7,16.3,18.4,21.3,25.6,32.7],"151":[13.4,14.7,16.3,18.5,21.4,25.7,32.8],"152":[13.5,14.8,16.4,18.5,21.5,25.8,33.0],"153":[13.5,14.8,16.4,18.6,21.6,25.9,33.1],"154":[13.5,14.8,16.5,18.7,21.6,26.0,33.2],"155":[13.6,14.9,16.6,18.7,21.7,26.1,33.3],"156":[13.6,14.9,16.6,18.8,21.8,26.2,33.4],"157":[13.6,15.0,16.7,18.9,21.9,26.3,33.6],"158":[13.7,15.0,16.7,18.9,22.0,26.4,33.7],"159":[13.7,15.1,16.8,19.0,22.0,26.5,33.8],"160":[13.8,15.1,16.8,19.1,22.1,26.6,33.9],"161":[13.8,15.2,16.9,19.1,22.2,26.7,34.0],"162":[13.8,15.2,16.9,19.2,22.3,26.8,34.1],"163":[13.9,15.2,17.0,19.3,22.4,26.9,34.2],"164":[13.9,15.3,17.0,19.3,22.4,27.0,34.3],"165":[13.9,15.3,17.1,19.4,22.5,27.1,34.4],"166":[14.0,15.4,17.1,19.4,22.6,27.1,34.5],"167":[14.0,15.4,17.2,19.5,22.7,27.2,34.6],"168":[14.0,15.4,17.2,19.6,22.7,27.3,34.7],"169":[14.1,15.5,17.3,19.6,22.8,27.4,34.7],"170":[14.1,15.5,17.3,19.7,22.9,27.5,34.8],"171":[14.1,15.6,17.4,19.7,22.9,27.6,34.9],"172":[14.1,15.6,17.4,19.8,23.0,27.7,35.0],"173":[14.2,15.6,17.5,19.9,23.1,27.7,35.1],"174":[14.2,15.7,17.5,19.9,23.1,27.8,35.1],"175":[14.2,15.7,17.6,20.0,23.2,27.9,35.2],"176":[14.3,15.7,17.6,20.0,23.3,28.0,35.3],"177":[14.3,15.8,17.6,20.1,23.3,28.0,35.4],"178":[14.3,15.8,17.7,20.1,23.4,28.1,35.4],"179":[14.3,15.8,17.7,20.2,23.5,28.2,35.5],"180":[14.4,15.9,17.8,20.2,23.5,28.2,35.5],"181":[14.4,15.9,17.8,20.3,23.6,28.3,35.6],"182":[14.4,15.9,17.8,20.3,23.6,28.4,35.7],"183":[14.4,16.0,17.9,20.4,23.7,28.4,35.7],"184":[14.5,16.0,17.9,20.4,23.7,28.5,35.8],"185":[14.5,16.0,17.9,20.4,23.8,28.5,35.8],"186":[14.5,16.0,18.0,20.5,23.8,28.6,35.8],"187":[14.5,16.1,18.0,20.5,23.9,28.6,35.9],"188":[14.5,16.1,18.0,20.6,23.9,28.7,35.9],"189":[14.5,16.1,18.1,20.6,24.0,28.7,36.0],"190":[14.6,16.1,18.1,20.6,24.0,28.8,36.0],"191":[14.6,16.2,18.1,20.7,24.1,28.8,36.0],"192":[14.6,16.2,18.2,20.7,24.1,28.9,36.1],"193":[14.6,16.2,18.2,20.7,24.1,28.9,36.1],"194":[14.6,16.2,18.2,20.8,24.2,29.0,36.1],"195":[14.6,16.2,18.2,20.8,24.2,29.0,36.1],"196":[14.6,16.2,18.3,20.8,24.3,29.0,36.2],"197":[14.6,16.3,18.3,20.9,24.3,29.1,36.2],"198":[14.7,16.3,18.3,20.9,24.3,29.1,36.2],"199":[14.7,16.3,18.3,20.9,24.4,29.1,36.2],"200":[14.7,16.3,18.3,20.9,24.4,29.2,36.2],"201":[14.7,16.3,18.4,21.0,24.4,29.2,36.3],"202":[14.7,16.3,18.4,21.0,24.4,29.2,36.3],"203":[14.7,16.3,18.4,21.0,24.5,29.3,36.3],"204":[14.7,16.4,18.4,21.0,24.5,29.3,36.3],"205":[14.7,16.4,18.4,21.1,24.5,29.3,36.3],"206":[14.7,16.4,18.4,21.1,24.6,29.3,36.3],"207":[14.7,16.4,18.5,21.1,24.6,29.4,36.3],"208":[14.7,16.4,18.5,21.1,24.6,29.4,36.3],"209":[14.7,16.4,18.5,21.1,24.6,29.4,36.3],"210":[14.7,16.4,18.5,21.2,24.6,29.4,36.3],"211":[14.7,16.4,18.5,21.2,24.7,29.4,36.3],"212":[14.7,16.4,18.5,21.2,24.7,29.5,36.3],"213":[14.7,16.4,18.5,21.2,24.7,29.5,36.3],"214":[14.7,16.4,18.5,21.2,24.7,29.5,36.3],"215":[14.7,16.4,18.6,21.2,24.8,29.5,36.3],"216":[14.7,16.4,18.6,21.3,24.8,29.5,36.3],"217":[14.7,16.5,18.6,21.3,24.8,29.5,36.3],"218":[14.7,16.5,18.6,21.3,24.8,29.6,36.3],"219":[14.7,16.5,18.6,21.3,24.8,29.6,36.3],"220":[14.7,16.5,18.6,21.3,24.8,29.6,36.3],"221":[14.7,16.5,18.6,21.3,24.9,29.6,36.2],"222":[14.7,16.5,18.6,21.3,24.9,29.6,36.2],"223":[14.7,16.5,18.6,21.4,24.9,29.6,36.2],"224":[14.7,16.5,18.6,21.4,24.9,29.6,36.2],"225":[14.7,16.5,18.7,21.4,24.9,29.6,36.2],"226":[14.7,16.5,18.7,21.4,24.9,29.6,36.2],"227":[14.7,16.5,18.7,21.4,25.0,29.7,36.2],"228":[14.7,16.5,18.7,21.4,25.0,29.7,36.2]},"winc3":{"0":[2083.0,1784.0],"1":[1733.0,1542.0],"2":[1284.0,1197.0],"3":[940.0,913.0],"4":[707.0,694.0],"5":[550.0,528.0],"6":[436.0,400.0],"7":[346.0,301.0],"8":[271.0,230.0],"9":[210.0,181.0],"10":[159.0,147.0],"11":[119.0,122.0],"12":[88.0,102.0],"13":[65.0,88.0],"14":[49.0,78.0],"15":[38.0,70.0],"16":[32.0,62.0],"17":[28.0,53.0],"18":[26.0,43.0],"19":[24.0,32.0],"20":[19.0,20.0],"21":[10.0,8.0]},"linc2":{"0":[6.6,6.1],"1":[5.4,4.8],"2":[4.0,3.7],"3":[3.0,2.8],"4":[2.3,2.2],"5":[1.8,1.8],"6":[1.6,1.6],"7":[1.5,1.5],"8":[1.4,1.4],"9":[1.3,1.3],"10":[1.2,1.3],"11":[1.1,1.2],"12":[1.0,1.1],"13":[0.9,1.0],"14":[0.8,0.9],"15":[0.8,0.9],"16":[0.7,0.8],"17":[0.7,0.7],"18":[0.6,0.7],"19":[0.5,0.6],"20":[0.5,0.6],"21":[0.4,0.5],"22":[0.4,0.5]},"linc3":{"0":[9.3,8.6],"1":[7.5,6.9],"2":[5.7,5.4],"3":[4.4,4.2],"4":[3.6,3.5],"5":[3.1,3.1],"6":[2.8,2.9],"7":[2.6,2.7],"8":[2.4,2.6],"9":[2.3,2.4],"10":[2.2,2.3],"11":[2.1,2.2],"12":[2.0,2.0],"13":[1.8,1.9],"14":[1.7,1.9],"15":[1.6,1.8],"16":[1.5,1.7],"17":[1.5,1.6],"18":[1.4,1.5],"19":[1.4,1.5],"20":[1.3,1.4],"21":[1.2,1.3]}}
;
const PT={}; for(const [n,t] of Object.entries(PMK)) PT[n]=Object.entries(t).map(([k,v])=>[Number(k),v]).sort((a,b)=>a[0]-b[0]);
function rowAt(n,key){ const a=PT[n]; if(!a||key<a[0][0]||key>a[a.length-1][0]) return null;
  for(let i=0;i<a.length;i++){ if(a[i][0]===key) return a[i][1]; if(a[i][0]>key){ const [k0,r0]=a[i-1],[k1,r1]=a[i],t=(key-k0)/(k1-k0); return r0.map((v,j)=>v+t*(r1[j]-v)); } } }
/* z-score dibaca dari garis -3SD … +3SD tabel (interpolasi linear antar garis SD) */
function zTab(r,x){ if(!r) return null; if(x<r[0]) return -3-(r[0]-x)/(r[1]-r[0]); if(x>r[6]) return 3+(x-r[6])/(r[6]-r[5]);
  for(let i=0;i<6;i++) if(x<=r[i+1]) return (i-3)+(x-r[i])/(r[i+1]-r[i]); }
const zf = z => (z>=0?'+':'')+z.toFixed(2).replace('.',',');
const BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const histAt = (p,back) => p.hist.find(h=>h.ym===ymAdd(isoD(TODAY).slice(0,7),-back));
/* Kategori & ambang batas (BAB II huruf B) */
const K = {
  bbu: z => z<-3?R('bad','Berat badan sangat kurang','Bermasalah'):z<-2?R('bad','Berat badan kurang','Bermasalah'):z<=1?R('ok','Berat badan normal','Gizi Baik'):R('warn','Risiko berat badan lebih','Bermasalah'),
  tbu: z => z<-3?R('bad','Sangat pendek','Sangat Pendek/Pendek'):z<-2?R('bad','Pendek (stunted)','Sangat Pendek/Pendek'):z<=3?R('ok','Normal','Normal'):R('warn','Tinggi','Tinggi melebihi normal'),
  bbtb: z => z<-3?R('bad','Gizi buruk','Bermasalah'):z<-2?R('bad','Gizi kurang','Bermasalah'):z<=1?R('ok','Gizi baik','Gizi Baik'):z<=2?R('warn','Berisiko gizi lebih','Bermasalah'):z<=3?R('bad','Gizi lebih','Bermasalah'):R('bad','Obesitas','Bermasalah'),
  imt518: z => z<-3?R('bad','Gizi buruk','Sangat Kurus'):z<-2?R('bad','Gizi kurang','Kurus'):z<=1?R('ok','Gizi baik','Normal'):z<=2?R('warn','Gizi lebih','Gemuk'):R('bad','Obesitas','Obesitas'),
};
const withZ = (r,z,extra='') => (r.text+=` · z ${zf(z)}${extra}`, r);
function anthro(p,m,bb,tbIn,cara){
  const s=p.jk, o={};
  let tb=tbIn; if(tb){ const c=cara||(m<24?'Telentang':'Berdiri'); if(m<24&&c==='Berdiri') tb+=0.7; if(m>=24&&c==='Telentang') tb-=0.7; o.tb=tb; o.kor=tb!==tbIn; }
  if(m<=60){
    if(bb) o.zbbu=zTab(rowAt('wfa_'+s,m),bb);
    if(tb) o.ztbu=zTab(rowAt((m<24?'lfa_':'hfa_')+s,m),tb);
    if(bb&&tb){ const t=Math.round(tb*10)/10; o.zbbtb=zTab(rowAt((m<24?'wfl_':'wfh_')+s,t),bb); o.imt=bb/((tb/100)**2); o.zimt=zTab(rowAt('bfa_'+s,m),o.imt); }
  } else if(bb&&tb){ o.imt=bb/((tb/100)**2); o.zimt=zTab(rowAt('bmi518_'+s,Math.min(m,228)),o.imt); }
  return o;
}
const RES_TL = [];
function tdClass(s,d){ if(!s||!d) return null; if(s>=140||d>=90) return R('bad',`Tinggi (${s}/${d})`,'Tinggi >140/90'); if(s<90||d<60) return R('warn',`Rendah (${s}/${d})`,'Rendah <90/60'); return R('ok',`Normal (${s}/${d})`,'Normal'); }
function gdClass(g){ if(!g) return null; if(g>=200) return R('bad',`Tinggi · ${g} mg/dL`,'Tinggi >200'); if(g<70) return R('warn',`Rendah · ${g} mg/dL`,'Rendah <70'); return R('ok',`Normal · ${g} mg/dL`,'Normal <200'); }
function imtAdult(bb,tb){ if(!bb||!tb) return null; const v=bb/((tb/100)**2), t=v.toFixed(1).replace('.',',');
  if(v<17) return R('bad',`Sangat kurus · IMT ${t}`,'Sangat Kurus'); if(v<18.5) return R('warn',`Kurus · IMT ${t}`,'Kurus');
  if(v<=25) return R('ok',`Normal · IMT ${t}`,'Normal'); if(v<=27) return R('warn',`Gemuk · IMT ${t}`,'Gemuk'); return R('bad',`Obesitas · IMT ${t}`,'Obesitas'); }

function compute(g,v,p){
  const out={}, m=ageM(p), L=last(p);
  if(g==='balita'){
    const A=anthro(p,m,v.bb,v.tb,v.cara), s=p.jk, tl=out._tl=[];
    if(A.kor) out._note=`PB/TB dikoreksi ${m<24?'+':'−'}0,7 cm → ${A.tb.toFixed(1).replace('.',',')} cm (cara ukur ${v.cara})`;
    if(m>60) out._note=(out._note?out._note+' · ':'')+'Umur > 60 bulan: dinilai dengan IMT/U anak 5–18 tahun (Tabel 15–16)';
    if(v.bb){
      const P=histAt(p,1);
      if(m<1){ const d=p.bbLahir?Math.round((v.bb-p.bbLahir)*1000):null; out.naik=R('info',`Bayi < 1 bulan${d!=null?` · ${d>=0?'+':''}${d} g dari BB lahir ${nf(p.bbLahir)} kg`:''} · N/T mulai umur 1 bulan`,'—'); }
      else if(!P||P.bb==null) { out.naik=R('info','Tidak ditimbang bulan lalu (B)','—'); tl.push('Tidak ditimbang bulan lalu → konfirmasi ke petugas kesehatan (BAB IV no. 2b)'); }
      else if(m<=60&&m>=1){ const z0=zTab(rowAt('wfa_'+s,m-1),P.bb), dz=A.zbbu-z0, d=Math.round((v.bb-P.bb)*1000);
        const kbm=KIA.kbm(s,m), naik = d>=kbm || (d>0 && dz>=-0.05);
        out.naik = naik?R('ok',`Naik (N) · +${d} g ${d>=kbm?`(KBM ${kbm} g)`:'· mengikuti garis'}`,'Naik (N)'):R('bad',`Tidak naik (T) · ${d>=0?'+':''}${d} g, di bawah KBM ${kbm} g`,'Tidak Naik / BGM');
        if(!naik) tl.push(`BB tidak naik (T): kenaikan ${d} g < KBM ${kbm} g → rujuk ke petugas kesehatan (KMS, Buku KIA); konfirmasi weight increment & status gizi (Permenkes BAB IV no. 2b)`); }
      else { const d=Math.round((v.bb-P.bb)*1000); out.naik=d>0?R('ok',`Naik (N) · +${d} g`,'Naik (N)'):R('bad',`Tidak naik (T) · ${d} g`,'Tidak Naik / BGM'); }
      if(A.zbbu!=null){ out.bbu=withZ(K.bbu(A.zbbu),A.zbbu); if(A.zbbu<-2||A.zbbu>1) tl.push('BB/U < −2 SD atau > +1 SD → konfirmasi petugas: nilai BB/U, PB/U, BB/PB, IMT/U (BAB IV no. 1)'); }
      const P3=histAt(p,3);
      if(m<=24 && m>=3 && P3 && P3.bb!=null && PMK.winc3[m-3]){ const need=PMK.winc3[m-3][s==='L'?0:1], g3=Math.round((v.bb-P3.bb)*1000);
        out.winc = g3>=need?R('ok',`+${g3} g dalam 3 bulan (standar ≥ ${need} g)`,'—'):R('bad',`+${g3} g dalam 3 bulan (standar ≥ ${need} g)`,'—');
        if(g3<need) tl.push(`Kenaikan BB ${m-3}–${m} bulan di bawah standar weight increment (Tabel 17) → risiko gagal tumbuh, evaluasi Proses Asuhan Gizi / rujuk`); }
    }
    if(A.ztbu!=null){ out.tbu=withZ(K.tbu(A.ztbu),A.ztbu); if(A.ztbu<-2) tl.push('PB/U atau TB/U < −2 SD → perawakan pendek: tatalaksana stunting & rujuk (BAB IV)'); if(A.ztbu>3) tl.push('PB/U atau TB/U > +3 SD → rujuk untuk deteksi dini penyebab'); }
    if(v.tb){ const P3=histAt(p,3); if(m<=24&&m>=3&&P3&&P3.tb!=null&&PMK.linc3[m-3]){ const need=PMK.linc3[m-3][s==='L'?0:1], g=(A.tb-P3.tb);
        out.linc = g>=need?R('ok',`+${g.toFixed(1).replace('.',',')} cm dalam 3 bulan (standar ≥ ${String(need).replace('.',',')} cm)`,'—'):R('bad',`+${g.toFixed(1).replace('.',',')} cm dalam 3 bulan (standar ≥ ${String(need).replace('.',',')} cm)`,'—');
        if(g<need) tl.push('Pertambahan PB di bawah standar length increment (Tabel 21) → risiko perlambatan pertumbuhan linear'); } }
    if(A.zbbtb!=null){ out.bbtb=withZ(K.bbtb(A.zbbtb),A.zbbtb); if(A.zbbtb<-2) tl.push('BB/PB atau BB/TB < −2 SD → intervensi pencegahan & tatalaksana gizi buruk/kurang atau rujuk'); }
    else if(v.bb&&v.tb&&m<=60) out.bbtb=R('info','PB/TB di luar rentang tabel','—');
    if(A.zimt!=null){ out.imtu = m<=60 ? withZ(K.bbtb(A.zimt),A.zimt,` · IMT ${A.imt.toFixed(1).replace('.',',')}`) : withZ(K.imt518(A.zimt),A.zimt,` · IMT ${A.imt.toFixed(1).replace('.',',')}`);
      if(A.zimt>1) tl.push('IMT/U > +1 SD → risiko kenaikan lemak tubuh dini: intervensi pencegahan gizi lebih atau rujuk'); }
    if(v.lk){ const zz=(v.lk/interp(HC[p.jk],m)-1)/0.032; out.lk = zz<-2?R('bad','Kurang dari normal','Kurang dari normal'):zz>2?R('bad','Melebihi normal','Melebihi normal'):R('ok','Normal','Normal'); out.lk.text+=' · acuan WHO (perkiraan)'; }
    if(v.lila && m>=6){ out.lila = v.lila<11.5?R('bad','Gizi buruk (< 11,5 cm)','Gizi Buruk'):v.lila<12.5?R('bad','Gizi kurang (11,5–12,4 cm)','Gizi Kurang'):R('ok','Gizi baik (≥ 12,5 cm)','Normal'); if(v.lila<12.5) tl.push('LiLA di bawah 12,5 cm (Lembar Pencatatan LiLA, Buku KIA) → rujuk ke petugas kesehatan'); }
    if(v.lila && m<6){ out.lila = v.lila<10?R('bad','Berisiko hambatan pertumbuhan (< 10 cm)','—'):v.lila<11?R('warn','Antara 10–10,9 cm · pantau ketat','—'):R('ok','Pertumbuhan baik (≥ 11 cm)','—'); if(v.lila<10) tl.push('LiLA bayi < 10 cm: berisiko hambatan pertumbuhan (Buku KIA) → rujuk ke petugas kesehatan'); }
    if(v.devT){ const b=KIA.devBand(m); if(b){ const n=b[3].length-(v.dev||[]).length; out.dev = n? R('bad',`Tidak lengkap · ${n} dari ${b[3].length} belum bisa`,'Tdk lengkap') : R('ok',`Lengkap · sesuai umur ${b[2]}`,'Lengkap'); if(n) tl.push('Anak belum bisa melakukan salah satu penanda perkembangan → segera bawa ke Puskesmas untuk SDIDTK (Buku KIA)'); } }
    if(v.bh&&v.bh.length){ out.bahaya=R('bad',`${v.bh.length} tanda bahaya · segera ke Puskesmas`,'Rujuk'); tl.unshift(`Tanda bahaya: ${v.bh.map(k=>KIA.lab(k).toLowerCase()).join(', ')} → segera bawa ke bidan / dokter / Puskesmas, jangan menunggu bulan depan (Buku KIA)`); }
  }
  if(g==='bumil'){
    const tl=out._tl=[], tri=triOf(mingguHamil(p)), bbPra=v.bbpra||p.bbPra, tbI=v.tbibu||p.tbIbu, bbNow=v.bb||L.bb;
    if(v.bh&&v.bh.length){ out.bahaya=R('bad',`${v.bh.length} tanda bahaya · segera ke Puskesmas`,'Rujuk'); tl.push(`Tanda bahaya kehamilan: ${v.bh.map(k=>KIA.lab(k).toLowerCase()).join(', ')} → segera bawa ibu ke Puskesmas / Rumah Sakit (Buku KIA)`); }
    if(bbPra&&tbI&&bbNow){ const imt=bbPra/((tbI/100)**2), gn=bbNow-bbPra; out.gain=R('info',`+${nf(gn)} kg, target ${KIA.gain(imt)} · IMT pra-hamil ${nf(imt)}`,'—'); }
    if(v.lila&&v.lila<23.5) tl.push('LiLA < 23,5 cm → risiko KEK: PMT ibu hamil & rujuk ke bidan (Buku KIA)');
    if(v.tds>=140||v.tdd>=90) tl.push('Tekanan darah ≥ 140/90 mmHg → hipertensi dalam kehamilan, rujuk ke bidan / Puskesmas (Buku KIA)');
    if(v.bb){ out.bb = L.bb!=null && v.bb>L.bb ? R('ok',`Naik +${(v.bb-L.bb).toFixed(1).replace('.',',')} kg`,'Hijau') : L.bb!=null ? R('bad','Tidak naik dari bulan lalu','Merah') : R('info','Penimbangan pertama','—'); }
    if(v.lila){ out.lila = v.lila<23.5?R('bad',`KEK · ${String(v.lila).replace('.',',')} cm`,'Merah / KEK <23,5'):R('ok','Normal (≥ 23,5 cm)','Hijau >23,5'); }
    const t=tdClass(v.tds,v.tdd); if(t) out.td = t.tone==='bad'?R('bad',t.text,'Merah >140/90'):R(t.tone==='warn'?'warn':'ok',t.text,'Hijau <140/90');
  }
  if(g==='usek'){
    if(v.bb&&v.tb){ const bmi=v.bb/((v.tb/100)**2), zz=zTab(rowAt('bmi518_'+p.jk,Math.min(Math.max(m,61),228)),bmi);
      out.imt = withZ(K.imt518(zz),zz,` · IMT ${bmi.toFixed(1).replace('.',',')}`); }
    const t=tdClass(v.tds,v.tdd); if(t) out.td=t; const gd=gdClass(v.gd); if(gd) out.gd=gd;
    if(v.hb && p.jk==='P'){ out.hb = v.hb<12?R('bad',`Anemia · Hb ${String(v.hb).replace('.',',')}`,'Anemia'):R('ok','Tidak anemia','Tidak Anemia'); }
  }
  if(g==='uspro'||g==='lansia'){
    const im=imtAdult(v.bb,v.tb); if(im) out.imt=im;
    if(v.lp){ const lim=p.jk==='L'?90:80; out.lp = v.lp>lim?R('bad',`Obesitas sentral (> ${lim} cm)`,p.jk==='L'?'Laki-laki >90':'Perempuan >80'):R('ok','Normal','—'); }
    const t=tdClass(v.tds,v.tdd); if(t) out.td=t; const gd=gdClass(v.gd); if(gd) out.gd=gd;
    if(v.jiwa1||v.jiwa2){ out.jiwa = (v.jiwa1==='Ya'||v.jiwa2==='Ya')?R('bad','Salah satu Ya — perlu rujukan','Salah Satu Ya'):R('ok','Tidak ada gejala','Tidak Semua'); }
    if(m>=480){ const y=Math.floor(m/12); let s=(p.jk==='L'?1:0)+(y>=60?2:y>=50?1:0);
      const py=v.rokok!=null&&v.rokok!==''?Number(v.rokok):null; if(py!=null) s+= py>30?2:py>=20?1:0;
      ['sesak','dahak','batuk','spiro'].forEach(k=>{ if(v[k]==='Ya') s+=1; });
      if(py!=null||['sesak','dahak','batuk','spiro'].some(k=>v[k])) out.puma = s>=6?R('bad',`Skor ${s} · risiko PPOK`,'> 6'):R('ok',`Skor ${s} · normal`,'< 6'); }
  }
  if(g==='lansia'){
    if(v.aks!=null&&v.aks!==''){ const a=Number(v.aks); out.aks = a>=20?R('ok','Mandiri (A · M)','Kategori A · M'):a>=12?R('warn','Ketergantungan ringan (B · R)','Kategori B · R'):a>=9?R('warn','Ketergantungan sedang (B · S)','Kategori B · S'):a>=5?R('bad','Ketergantungan berat (C · B)','Kategori C · B'):R('bad','Ketergantungan total (C · T)','Kategori C · T'); }
    const sk=['kognitif','gerak','malnutrisi','dengar','lihat','depresi'].filter(k=>v[k]==='Ya');
    if(['kognitif','gerak','malnutrisi','dengar','lihat','depresi'].some(k=>v[k])) out.skilas = sk.length?R('warn',`${sk.length} masalah: ${sk.join(', ')}`,'Ya'):R('ok','Tidak ada masalah','Tidak');
  }
  if(v.tbc==='Ya') out.tbc=R('bad','Bergejala TBC — rujuk ke Puskesmas','Ya');
  if(v.bh&&v.bh.length&&!out.bahaya){ out.bahaya=R('bad',`${v.bh.length} tanda bahaya · segera ke Puskesmas`,'Rujuk'); (out._tl=out._tl||[]).unshift(`Tanda bahaya ${isNifas(p)?'masa nifas':''}: ${v.bh.map(k=>KIA.lab(k).toLowerCase()).join(', ')} → segera bawa ke Puskesmas / Rumah Sakit (Buku KIA)`); }
  if(isNifas(p)&&v.ttdn==='Tidak') (out._tl=out._tl||[]).push('Ibu nifas belum minum Tablet Tambah Darah → ingatkan untuk mencegah anemia (Buku KIA)');
  return out;
}
const RES_LABEL={bahaya:'Tanda bahaya',dev:'Perkembangan',gain:'Kenaikan BB hamil',imtu:'IMT/U',winc:'Kenaikan BB 3 bln',linc:'Pertambahan PB 3 bln',naik:'Naik / Tidak naik',bbu:'BB/U',tbu:'TB/U',bbtb:'BB/TB',lk:'Lingkar kepala',lila:'LiLA',bb:'Berat badan',td:'Tekanan darah',gd:'Gula darah',imt:'IMT',hb:'Anemia',lp:'Lingkar perut',jiwa:'Skrining jiwa',puma:'PUMA / PPOK',aks:'AKS',skilas:'SKILAS',tbc:'TBC'};

/* ---------- form schema ---------- */
const YN=['Tidak','Ya'];
/* disimpan di data warga, bukan per pemeriksaan */
const GAKIN_F={k:'gakin',t:'seg',label:'Keluarga miskin (gakin)',opts:['Ya','Tidak'],hint:'Ya = gakin · Tidak = non gakin'}, WARGA_ISI=['gakin','bukuKia'];
function fields(g,p){
  const m=ageM(p), dd=hariSejak(p.lahir), tail=[{sec:'Tindak lanjut'},{k:'edu',t:'seg',label:'Mendapat edukasi',opts:['Ya','Tidak']},{k:'rujuk',t:'seg',label:'Dirujuk ke Puskesmas',opts:YN,bad:'Ya'}];
  const td={k:'td',t:'td',label:'Tekanan darah',res:'td'}, gd={k:'gd',t:'num',label:'Gula darah sewaktu',unit:'mg/dL',min:30,max:600,step:1,res:'gd'};
  const tbc={k:'tbc',t:'seg',label:'Bergejala TBC (memenuhi 2 gejala)',opts:YN,bad:'Ya',res:'tbc',hint:'Batuk ≥ 2 minggu, demam, BB turun, keringat malam, benjolan di leher'};
  if(g==='balita') return [
    {sec:'Penimbangan & pengukuran'},
    {k:'bb',t:'num',label:'Berat badan',unit:'kg',min:1,max:35,step:0.1,res:['naik','bbu','winc'],hint:L(p,'bb','kg')},
    {k:'tb',t:'num',label:m<24?'Panjang badan':'Tinggi badan',unit:'cm',min:40,max:130,step:0.1,res:['tbu','bbtb','imtu','linc'],hint:L(p,'tb','cm')},
    {k:'cara',t:'seg',label:'Cara ukur',opts:['Telentang','Berdiri'],hint:m<24?'Standar umur 0–24 bulan: telentang. Bila berdiri, sistem menambah 0,7 cm.':'Standar umur > 24 bulan: berdiri. Bila telentang, sistem mengurangi 0,7 cm.'},
    {k:'lk',t:'num',label:'Lingkar kepala',unit:'cm',min:30,max:60,step:0.1,res:'lk'},
    {k:'lila',t:'num',label:'Lingkar lengan atas',unit:'cm',min:6,max:25,step:0.1,res:'lila',hint:m<6?'Umur < 6 bulan: < 10 cm berisiko hambatan pertumbuhan, ≥ 11 cm baik (Buku KIA)':'Umur ≥ 6 bulan: < 11,5 gizi buruk · 11,5–12,4 gizi kurang · ≥ 12,5 gizi baik (Buku KIA)'},
    ...(dd<=28?[{sec:`Kunjungan neonatal · hari ke-${dd} (Buku KIA)`},{k:'kn',t:'seg',label:'Kunjungan neonatal yang dicatat',opts:['KN1','KN2','KN3'],hint:`KN1 6–48 jam · KN2 hari 3–7 · KN3 hari 8–28. Jadwal berikutnya: ${nextVisit(KIA.kn,p.lahir,p.kn)}. Pemeriksaan oleh bidan/nakes; kader mengingatkan dan mencatat.`}]:[]),
    {sec:dd<=28?'Tanda bahaya bayi 0–28 hari (Buku KIA)':'Tanda bahaya (Buku KIA)'},
    {k:'bh',t:'danger',list:dd<=28?KIA.bahayaNeo:KIA.bahayaBalita,res:'bahaya',hint:'Centang bila ditemukan. Satu tanda saja sudah cukup untuk segera dirujuk.'},
    ...(KIA.devBand(m)?[{sec:`Ceklis perkembangan · ${KIA.devBand(m)[2]}`},{k:'dev',t:'dev',band:KIA.devBand(m),res:'dev'}]:[]),
    {sec:'Pemantauan'},
    tbc,
    {k:'sakit',t:'seg',label:'Sedang sakit',opts:YN,bad:'Ya'},
    {sec:'Pelayanan yang didapat bulan ini'},
    {k:'lay',t:'check',opts:[m<6?'ASI eksklusif':'MP-ASI sesuai',...(m>=6?['Vitamin A']:[]),...(m>=12?['Obat cacing']:[])]},
    {k:'pmtb',t:'seg',label:'Mendapat PMT',opts:['Ya','Tidak'],hint:'Pemberian Makanan Tambahan (PMT pangan lokal)'},
    {t:'info',html:kiaLayInfo(m)},
    {sec:'Imunisasi (Buku KIA)'},
    {k:'imun',t:'imun'},
    {k:'kib',t:'seg',label:'Ikut Kelas Ibu Balita',opts:['Ya','Tidak']},
    {k:'mbg',t:'seg',label:'Menerima Makan Bergizi Gratis (MBG)',opts:['Ya','Tidak']},
    {sec:'Data keluarga (cukup diisi sekali)'},
    GAKIN_F, {k:'bukuKia',t:'seg',label:'Punya Buku KIA',opts:['Ya','Tidak']},
    ...tail];
  if(g==='bumil') return [
    {sec:`Tanda bahaya trimester ${triOf(mingguHamil(p))} (Buku KIA)`},
    {k:'bh',t:'danger',list:KIA.bahayaHamil[triOf(mingguHamil(p))],res:'bahaya',hint:'Centang bila ibu mengalaminya. Satu tanda saja: segera bawa ke Puskesmas / Rumah Sakit.'},
    {sec:'Pemeriksaan'},
    ...(!p.bbPra?[{k:'bbpra',t:'num',label:'BB sebelum hamil',unit:'kg',min:30,max:150,step:0.1,res:'gain',hint:'Untuk target kenaikan BB menurut IMT pra-hamil (Buku KIA)'}]:[]),
    ...(!p.tbIbu?[{k:'tbibu',t:'num',label:'Tinggi badan ibu',unit:'cm',min:120,max:200,step:0.1}]:[]),
    {k:'bb',t:'num',label:'Berat badan',unit:'kg',min:30,max:150,step:0.1,res:['bb','gain'],hint:L(p,'bb','kg')},
    {k:'lila',t:'num',label:'Lingkar lengan atas',unit:'cm',min:15,max:45,step:0.1,res:'lila',hint:L(p,'lila','cm')},
    td, tbc,
    {sec:'Pelayanan'},
    {k:'ttd',t:'seg',label:'Mendapat Tablet Tambah Darah',opts:['Ya','Tidak']},
    {k:'pmt',t:'seg',label:'Mendapat PMT',opts:['Ya','Tidak'],hint:'PMT untuk ibu hamil KEK (LiLA < 23,5 cm)'},
    {k:'pmtk',t:'seg',label:'Konsumsi PMT',opts:['Setiap hari','Tidak']},
    {k:'kelas',t:'seg',label:'Ikut Kelas Ibu Hamil',opts:['Ya','Tidak']},
    {sec:'Data keluarga (cukup diisi sekali)'},
    GAKIN_F,
    ...tail];
  if(g==='usek') return [
    {sec:'Pengukuran'},
    {k:'bb',t:'num',label:'Berat badan',unit:'kg',min:10,max:150,step:0.1},
    {k:'tb',t:'num',label:'Tinggi badan',unit:'cm',min:90,max:200,step:0.1,res:'imt'},
    td, gd,
    ...(p.jk==='P'&&m>=120?[{k:'hb',t:'num',label:'Hemoglobin (remaja putri)',unit:'g/dL',min:4,max:20,step:0.1,res:'hb'}]:[]),
    tbc, ...tail];
  const base=[
    ...(isNifas(p)?[{sec:`Masa nifas · hari ke-${hariSejak(p.nifas)} (Buku KIA)`},
      {k:'kf',t:'seg',label:'Kunjungan nifas yang dicatat',opts:['KF1','KF2','KF3','KF4'],hint:`KF1 6 jam–2 hari · KF2 hari 3–7 · KF3 hari 8–28 · KF4 hari 29–42. Berikutnya: ${nextVisit(KIA.kf,p.nifas,p.kf)}.`},
      {k:'bh',t:'danger',list:KIA.bahayaNifas,res:'bahaya',hint:'Centang bila ibu mengalaminya. Kematian ibu tertinggi terjadi setelah melahirkan — satu tanda saja: segera ke Puskesmas.'},
      {k:'ttdn',t:'seg',label:'Minum Tablet Tambah Darah',opts:['Ya','Tidak']}]:[]),
    {sec:'Pengukuran'},
    {k:'bb',t:'num',label:'Berat badan',unit:'kg',min:25,max:200,step:0.1,hint:L(p,'bb','kg')},
    {k:'tb',t:'num',label:'Tinggi badan',unit:'cm',min:120,max:210,step:0.1,res:'imt',hint:L(p,'tb','cm')},
    {k:'lp',t:'num',label:'Lingkar perut',unit:'cm',min:40,max:180,step:0.5,res:'lp'},
    td, gd, tbc,
    {sec:'Skrining kesehatan jiwa'},
    {k:'jiwa1',t:'seg',label:'2 minggu terakhir sering merasa sedih, murung, atau putus asa?',opts:YN,bad:'Ya'},
    {k:'jiwa2',t:'seg',label:'2 minggu terakhir kehilangan minat atau rasa senang?',opts:YN,bad:'Ya',res:'jiwa'},
    ...(m>=480?[{sec:'Skrining PUMA / PPOK (≥ 40 tahun)'},
      {k:'rokok',t:'num',label:'Lama merokok × bungkus per hari',unit:'bks-th',min:0,max:120,step:1,hint:'Isi 0 bila tidak merokok. Jenis kelamin dan usia dihitung otomatis.'},
      {k:'sesak',t:'seg',label:'Napas pendek saat berjalan cepat / mendaki?',opts:YN},
      {k:'dahak',t:'seg',label:'Punya dahak dari paru atau sulit mengeluarkan dahak?',opts:YN},
      {k:'batuk',t:'seg',label:'Biasanya batuk saat tidak sedang flu?',opts:YN},
      {k:'spiro',t:'seg',label:'Pernah diperiksa spirometri / peakflow?',opts:YN,res:'puma'}]:[])];
  if(g==='uspro') return [...base,...tail];
  return [...base,
    {sec:'Tingkat ketergantungan (AKS)'},
    {k:'aks',t:'num',label:'Skor Barthel / AKS',unit:'0–20',min:0,max:20,step:1,res:'aks',hint:'Jumlah skor 10 aktivitas sehari-hari'},
    {sec:'Skrining Lansia Sederhana (SKILAS) — "Ya" berarti ada masalah'},
    ...[['kognitif','Penurunan kognitif'],['gerak','Keterbatasan mobilisasi / gerak'],['malnutrisi','Malnutrisi'],['dengar','Gangguan pendengaran'],['lihat','Gangguan penglihatan'],['depresi','Gejala depresi']].map(([k,l],i,a)=>({k,t:'seg',label:l,opts:YN,bad:'Ya',res:i===a.length-1?'skilas':null})),
    ...tail];
}
function L(p,k,u){ const h=[...p.hist].reverse().find(x=>x[k]!=null); return h?`Terakhir (${h.b} ${h.ym.slice(0,4)}): ${String(h[k]).replace('.',',')} ${u}`:''; }

/* ---------- shell ---------- */
const NAV = {
  kader:[['beranda','home','Beranda'],['data','search','Warga'],['kunjungan','visit','Kunjungan'],['rekap','chart','Rekap'],['pmt','food','PMT']],
  bidan:[['beranda','home','Beranda'],['kia','g_bumil','Sasaran KIA'],['rujukan','alert','Rujukan'],['data','search','Warga'],['rekap','chart','Rekap']],
  admin:[['beranda','home','Beranda'],['rekap','chart','Rekap'],['warga','upload','Data Warga'],['pengguna','users','Pengguna']],
  // petugas: hak bidan desa + input pemeriksaan & kunjungan rumah di Posyandu yang ditugaskan
  petugas:[['beranda','home','Beranda'],['kia','g_bumil','Sasaran KIA'],['rujukan','alert','Rujukan'],['data','search','Warga'],['kunjungan','visit','Kunjungan'],['rekap','chart','Rekap']],
};
const PERAN_LBL={kader:'Kader',bidan:'Bidan desa',petugas:'Petugas',admin:'Admin'};
const navOn = (base,r) => base===r||(['warga','periksa'].includes(base)&&r==='data')||(base==='kv'&&r==='kunjungan');
function shell(route,inner){
  const nav=NAV[S.peran]||NAV[S.role], un=esc(D.user?.nama||''), who=[un||PERAN_LBL[S.peran||S.role], S.role==='kader'?`Kader · Posyandu ${MY_POS}`:S.role==='bidan'?`${PERAN_LBL[S.peran]} · ${BIDAN_POS.length} Posyandu`:`Admin · ${esc(D.puskesmas)}`, initials(un||'U')];
  const base=route.split('/')[0];
  const att=W.filter(p=>p.flags.some(f=>f[0]==='bad')).length, rk=S.role==='admin'&&need('rekap',loadRekap), belum=POSN.filter(p=>statusOf(p)==='none').length;
  const cta=S.role==='kader'?`<a href="#cari" class="btn tb-cta">${ic('plus')}Isi pemeriksaan</a>`:S.role==='bidan'?`<a href="#kia" class="btn tb-cta">${ic('plus')}Catat KN / KF / ANC</a>`:`<a href="#rekap" class="btn tb-cta">${ic('download')}Unduh rekap</a>`;
  const promo=S.role==='kader'
    ?['Tindak lanjut minggu ini',`${att} warga punya tanda masalah dan ${W.filter(p=>!p.done).length} sasaran belum datang. Rencanakan kunjungan rumah.`,'#kunjungan','Lihat kunjungan']
    :S.role==='bidan'?['Rujukan dari kader',`${rujukOpen().length} rujukan belum ditindaklanjuti dan ${W.filter(p=>isNeo(p)||isNifas(p)).length} sasaran sedang masa KN/KF.`,'#rujukan','Lihat rujukan']
    :[`Rekap ${PERIODE.split(' ')[0]}`,rk?`${belum} Posyandu belum input sama sekali bulan ini. Ingatkan kader sebelum rekap ditutup.`:'Memuat kelengkapan input Posyandu…','#beranda','Lihat kelengkapan'];
  return `<div class="app">
   <aside class="side">
     <div class="brand">${LOGO.h}</div>
     <nav class="nav">${nav.map(([r,i,l])=>`<a href="#${r}" class="${navOn(base,r)?'on':''}">${ic(i)}${l}${r==='kunjungan'?`<span class="cnt2">${W.filter(p=>!p.done).length}</span>`:r==='rujukan'&&rujukOpen().length?`<span class="cnt2">${rujukOpen().length}</span>`:''}</a>`).join('')}</nav>
     <div class="sdiv"></div>
     <nav class="nav"><a href="#defop" class="${base==='defop'?'on':''}">${ic('table')}Definisi operasional</a><a role="button" tabindex="0" data-act="kiaguide">${ic('book')}Pedoman Buku KIA</a><a role="button" tabindex="0" data-act="help">${ic('help')}Bantuan</a>${pwaBtn('','a')}</nav>
     <div class="promo" id="promo"><button class="x" data-act="closepromo" aria-label="Tutup">${ic('x')}</button><div class="pi">${ic('bolt')}</div><div class="pt">${promo[0]}</div><p>${promo[1]}</p><a href="${promo[2]}" class="btn p">${promo[3]}</a></div>
     <a role="button" tabindex="0" data-act="logout" class="out">${ic('logout')}Keluar</a>
   </aside>
   <div class="canvas">
     <header class="topbar"><a href="${S.role==='admin'?'#warga':'#cari'}" class="tsearch">${ic('search')}<span>Cari NIK atau nama warga…</span></a><div class="grow"></div>
       ${syncPill()}<button class="ibtn" data-act="notif" aria-label="Notifikasi">${ic('bell')}${notifs().length?'<i class="nd"></i>':''}</button><button class="ibtn" data-act="settings" aria-label="Pengaturan">${ic('gear')}</button>
       <div class="upill" data-act="settings" role="button" tabindex="0"><div class="av">${D.user?.foto?`<img src="${esc(D.user.foto)}" alt="" referrerpolicy="no-referrer">`:who[2]}</div><div><div class="n">${who[0]}</div><div class="s">${who[1]}</div></div></div>${cta}</header>
     <div class="mtop"><div class="mbrand">${LOGO.h}<div class="muted">${who[1]} · ${PERIODE}</div></div><div class="row" style="gap:8px">${syncPill()}<a href="#defop" class="ibx" aria-label="Definisi operasional" title="Definisi operasional">${ic('table')}</a><button class="av" data-act="settings" aria-label="Akun">${who[2]}</button></div></div>
     <main class="main">${inner}</main>
   </div>
   <nav class="bnav">${nav.map(([r,i,l])=>`<a href="#${r}" class="${navOn(base,r)?'on':''}" ${navOn(base,r)?'aria-current="page"':''}>${ic(i)}<span>${r==='kia'?'KIA':l.split(' ')[0]}</span></a>`).join('')}</nav>
  </div>`;
}
function gauge(p,label){
  const cx=110, cy=104, R=84, sw=28, n=5, gap=3, cols=['#B4E35C','#7BC62D','#45A03A','#0E7A47','#0B4A2E'];
  const pt=a=>[cx+R*Math.cos(a*Math.PI/180), cy+R*Math.sin(a*Math.PI/180)].map(v=>v.toFixed(2)).join(' ');
  const arc=(a0,a1)=>`M${pt(a0)} A${R} ${R} 0 0 1 ${pt(a1)}`;
  const fe=180+Math.max(0,Math.min(100,p))*1.8; let g='';
  for(let i=0;i<n;i++){ const a0=180+i*180/n+gap/2, a1=180+(i+1)*180/n-gap/2;
    g+=`<path d="${arc(a0,a1)}" stroke="#E6F0DF" stroke-width="${sw}" fill="none"/>`;
    if(fe>a0) g+=`<path class="gseg" d="${arc(a0,Math.min(a1,fe))}" stroke="${cols[i]}" stroke-width="${sw}" fill="none"/>`; }
  return `<svg class="gauge" viewBox="0 0 220 128" role="img" aria-label="${label}: ${p}%">${g}<text x="${cx}" y="${cy-6}" text-anchor="middle" font-size="30" font-weight="600" letter-spacing="-1" fill="var(--ink)">${p}%</text><text x="${cx}" y="${cy+14}" text-anchor="middle" font-size="11" fill="var(--muted)">${label}</text></svg>`;
}

/* ---------- pages ---------- */
const WS = () => W;
/* Slider informasi di halaman masuk. Tambah/ubah isi cukup di daftar ini. */
const loginSlides = () => {
  const bh=(l,ks)=>`<div class="sl-bh">${ks.map(k=>`<figure><img src="img/kia/${k}.webp" alt="" width="96" height="96"><figcaption>${l[k]||KIA.lab(k)}</figcaption></figure>`).join('')}</div>`;
  return [
    {t:'Satu catatan per warga, rekap bulanan jadi otomatis',
     p:`Kader mengisi hasil penimbangan dan pemeriksaan. Status gizi, tensi, dan skrining dihitung sistem, lalu tersusun menjadi rekap Posyandu.`,
     v:'<img class="ill" src="img/kia/kelas.webp" alt="Ilustrasi keluarga mengikuti kelas ibu balita">',kia:1},
    {t:'Satu Posyandu untuk semua usia',
     p:'Lima kelompok sasaran dicatat di satu tempat, dari masa kehamilan sampai lansia.',
     v:`<div class="sl-g">${Object.keys(GROUPS).map(k=>`<div>${ic('g_'+k)}<span>${GROUPS[k].label}</span></div>`).join('')}</div>`},
    {t:'Kenali tanda bahaya pada balita',
     p:'Satu tanda saja sudah cukup untuk segera membawa anak ke Puskesmas.',
     v:bh({b_biru:'Tampak biru'},['b_kejang','b_sesak','b_minum','b_biru']),kia:1},
    {t:'Kenali tanda bahaya pada ibu hamil',
     p:'Bila ibu mengalami salah satunya, segera ke Puskesmas atau Rumah Sakit.',
     v:bh({h_pusing:'Sakit kepala berat',h_ketuban:'Ketuban pecah',h_gerak:'Gerakan bayi berkurang'},['h_darah','h_pusing','h_ketuban','h_gerak']),kia:1},
    {t:'Tetap bisa mencatat tanpa internet',
     p:'Buka aplikasi sekali saat ada internet. Setelah itu, pemeriksaan tetap bisa disimpan di lokasi tanpa sinyal.',
     v:`<div class="sl-s"><div>${ic('cloudoff')}<span><b>Tidak ada sinyal</b>Hasil disimpan di perangkat</span></div><div>${ic('cloud')}<span><b>Internet tersambung</b>Data terkirim otomatis</span></div><div>${ic('check')}<span><b>Tersinkron</b>Rekap ikut diperbarui</span></div></div>`},
  ];
};
function pLogin(){
  const sl=loginSlides();
  return `<div class="login">
   <section class="art" aria-roledescription="carousel" aria-label="Informasi SIPUSPA"><div class="circles"><span style="width:520px;height:520px;right:-200px;top:-160px"></span><span style="width:340px;height:340px;right:-90px;top:-70px"></span></div>
     <div class="hide-m" style="position:relative">${LOGO.w}</div>
     <div class="sl">
       <div class="sl-t" id="slt" tabindex="0" aria-label="Geser untuk melihat informasi lain">${sl.map((x,i)=>`<div class="sl-i" role="group" aria-roledescription="slide" aria-label="${i+1} dari ${sl.length}"><div class="sl-v">${x.v}</div><h2>${x.t}</h2><p>${x.p}</p>${x.kia?'<div class="cr">Ilustrasi: Buku KIA 2024, Kementerian Kesehatan RI</div>':''}</div>`).join('')}</div>
       <div class="sl-n"><div class="sl-d">${sl.map((x,i)=>`<button data-act="slgo" data-i="${i}" aria-label="Informasi ${i+1}: ${x.t}"${i?'':' class="on" aria-current="true"'}><i></i></button>`).join('')}</div>
         <button class="sl-b" id="slp" data-act="slplay" aria-label="Hentikan geser otomatis">${ic('pause')}</button><button class="sl-b" data-act="slprev" aria-label="Informasi sebelumnya">${ic('left')}</button><button class="sl-b" data-act="slnext" aria-label="Informasi berikutnya">${ic('right')}</button></div>
     </div>
   </section>
   <div class="box"><div class="card">
     <div class="hide-d lgbox">${LOGO.v}</div>
     <h1>Selamat datang</h1>
     <p class="sub">Gunakan akun Google yang sudah didaftarkan oleh admin Puskesmas.</p>
     <div id="gbtn" class="mt24" style="min-height:44px"></div>${CONFIG.DEV_EMAILS?`<div class="alert mt16" style="display:block"><b>Mode uji lokal</b> · masuk sebagai:<div class="row wrap mt8" style="gap:6px">${CONFIG.DEV_EMAILS.map(e=>`<button class="btn sm" data-act="devlogin" data-email="${e}">${e}</button>`).join('')}</div></div>`:''}
     <div id="lmsg">${S.loginMsg?`<div class="alert mt16">${ic('alert')}<div>${esc(S.loginMsg)}</div></div>`:''}</div>
     <div class="alert info mt16">${ic('alert')}<div>Kader hanya melihat warga di Posyandunya sendiri. Belum terdaftar? Hubungi admin Puskesmas.</div></div>
     ${pwaBtn('btn pwa-l')}
   </div></div></div>`;
}
/* geser: usap (scroll-snap), tombol, titik, atau otomatis tiap 7 detik */
const SL={i:0,off:RM_LOGIN(),hold:false,t:null};
function RM_LOGIN(){ return matchMedia('(prefers-reduced-motion: reduce)').matches; }
function slGo(i,smooth=true){ const t=$('#slt'); if(!t) return; const n=t.children.length; SL.i=(i+n)%n; t.scrollTo({left:t.clientWidth*SL.i,behavior:smooth&&!RM_LOGIN()?'smooth':'instant'}); slDots(); }
function slDots(){ document.querySelectorAll('.sl-d button').forEach((b,k)=>{ b.classList.toggle('on',k===SL.i); k===SL.i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'); });
  [...($('#slt')?.children||[])].forEach((x,k)=>{ x.inert=k!==SL.i; }); }
function slPlayBtn(){ const b=$('#slp'); if(b){ b.innerHTML=ic(SL.off?'play':'pause'); b.setAttribute('aria-label',SL.off?'Jalankan geser otomatis':'Hentikan geser otomatis'); } }
function slArm(){ clearInterval(SL.t); SL.t=setInterval(()=>{ if(!$('#slt')){ clearInterval(SL.t); return; } if(!SL.off&&!SL.hold&&!document.hidden) slGo(SL.i+1); },7000); }
function initSlider(){
  const t=$('#slt'); if(!t) return; const box=t.closest('.art'); let w;
  SL.i=0; SL.hold=false; slDots(); slPlayBtn(); slArm();
  t.addEventListener('scroll',()=>{ clearTimeout(w); w=setTimeout(()=>{ if(!t.clientWidth) return; const i=Math.round(t.scrollLeft/t.clientWidth); if(i!==SL.i){ SL.i=i; slDots(); slArm(); } },120); },{passive:true});
  t.addEventListener('keydown',e=>{ const d={ArrowRight:1,ArrowLeft:-1}[e.key]; if(d){ e.preventDefault(); slGo(SL.i+d); slArm(); } });
  box.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') SL.hold=true; }); box.addEventListener('pointerleave',()=>{ SL.hold=false; });
  t.addEventListener('focus',()=>{ SL.hold=t.matches(':focus-visible'); }); t.addEventListener('blur',()=>{ SL.hold=false; });
}
window.addEventListener('resize',()=>{ if($('#slt')) slGo(SL.i,false); });

function ringCard(g,done,total){
  return `<div class="card kpi g-${g}"><div class="row"><div class="ring" style="--p:${pct(done,total)}"><span>${pct(done,total)}%</span></div>
    <div class="grow"><div class="l" style="display:flex;align-items:center;gap:6px;color:var(--gc)">${ic('g_'+g)}${GROUPS[g].short}</div><div style="font-size:22px;font-weight:600;letter-spacing:-.02em">${done}<span class="muted" style="font-size:14px;font-weight:600"> / ${total} datang</span></div></div></div></div>`;
}
/** Sasaran yang belum diperiksa bulan ini: ibu hamil & balita dulu, lalu menurut nama. */
const PRIO={bumil:0,balita:1,lansia:2,usek:3,uspro:4};
const urutBelum = L => L.filter(p=>!p.done).sort((a,b)=>PRIO[groupOf(a)]-PRIO[groupOf(b)]||a.nama.localeCompare(b.nama,'id',{sensitivity:'base'}));
/** Setelah menyimpan: langsung ke sasaran berikutnya di Posyandu yang sama, tanpa kembali ke daftar. */
function lanjutHtml(p){
  if(S.saved?.id!==p.id) return '';
  const B=urutBelum(W).filter(q=>q.pos===p.pos&&q.id!==p.id), sama=B.filter(q=>groupOf(q)===groupOf(p)), n=sama.find(q=>q.nama.localeCompare(p.nama,'id',{sensitivity:'base'})>0)||sama[0]||B[0];
  return `<div class="alert ok lanjut" role="status">${ic('check')}<div class="grow"><b>Pemeriksaan ${ymLabel(S.saved.ym)} tersimpan.</b> ${B.length?`${B.length} sasaran lain belum diperiksa.`:'Semua sasaran sudah diperiksa.'}</div><div class="row wrap" style="gap:8px"><a href="#cari" class="btn sm">${ic('search')}Cari warga lain</a>${n?`<a href="#periksa/${n.id}" class="btn p sm">Berikutnya: ${n.nama}${ic('right')}</a>`:''}</div></div>`;
}
function pBerandaKader(){
  if(!need('rekap',loadRekap)) return loadingHtml();
  const byG={}; W.forEach(p=>{const g=groupOf(p);(byG[g]=byG[g]||[]).push(p)});
  const att=W.filter(p=>p.flags.length).sort((a,b)=>(a.flags[0][0]==='bad'?0:1)-(b.flags[0][0]==='bad'?0:1)), belum=urutBelum(W);
  return `<div class="ph"><div><div class="eyebrow">Posyandu ${MY_POS} · ${PERIODE}</div><h1 class="mt8">Halo, ${esc(D.user.nama)} 👋</h1><div class="sub">${TODAY.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div></div>
    <a href="#cari" class="btn p hide-d">${ic('plus')}Isi pemeriksaan</a></div>
   <a href="#cari" class="search hide-d" style="margin:0 0 14px"><span class="i-w">${ic('search','muted')}</span><span class="fakein">Cari NIK atau nama warga…</span></a>
   <div class="duo"><div class="card"><div class="ch"><div><h2>Belum datang bulan ini</h2><div class="sub">${belum.length} dari ${W.length} sasaran belum tercatat di ${PERIODE}</div></div><a href="#data" class="btn sm" data-act="lihatbelum">Lihat semua</a></div>
       <div class="list">${belum.slice(0,6).map(p=>`<div class="li"><div class="av gav g-${groupOf(p)}">${initials(p.nama)}</div><div class="grow"><a href="#warga/${p.id}" class="nm" style="display:block">${p.nama}</a><div class="meta">${GROUPS[groupOf(p)].short} · ${ageTxt(p)}</div></div><a href="#periksa/${p.id}" class="btn sm" aria-label="Isi pemeriksaan ${p.nama}">${ic('plus')}Isi</a></div>`).join('')||`<div class="muted">${W.length?'Semua sasaran sudah datang bulan ini.':'Belum ada warga. Tambahkan lewat menu Warga.'}</div>`}</div></div>
     <div class="card"><div class="ch"><div><h2>Kehadiran ${PERIODE.split(' ')[0]}</h2><div class="sub">Semua kelompok sasaran</div></div></div>${gauge(pct(W.length-belum.length,W.length),'sasaran sudah datang')}<div class="sub mt8" style="text-align:center">${W.length-belum.length} dari ${W.length} sasaran tercatat · sisanya masuk daftar kunjungan rumah</div></div></div>
   <div class="grid g5 mt16">${Object.keys(GROUPS).map(g=>{const a=byG[g]||[];return ringCard(g,a.filter(p=>p.done).length,a.length)}).join('')}</div>
   <div class="duo mt16">
     <div class="card"><div class="ch"><h2>Perlu perhatian</h2><span class="chip bad">${att.length} warga</span></div>
       <div class="list">${att.slice(0,5).map(p=>personLi(p,'',`<span class="chip ${p.flags[0][0]} mt8">${p.flags[0][1]}</span>`)).join('')||'<div class="muted">Tidak ada warga dengan hasil di luar batas.</div>'}</div>${att.length>5?`<div class="muted mt8" style="font-size:13px">dan ${att.length-5} warga lain</div>`:''}</div>
     <div class="card"><div class="eyebrow">Pengingat hari buka · Buku KIA</div><h2 class="mt8">Bawa Buku KIA, timbang, lalu tanyakan tanda bahaya</h2>
       <ul class="ingat"><li>Balita <b>tidak naik (T)</b> atau kenaikan di bawah KBM → rujuk ke petugas</li><li>Centang <b>ceklis perkembangan</b> sesuai umur anak</li><li>Satu tanda bahaya pada ibu hamil atau balita → segera ke Puskesmas</li></ul></div>
   </div>
   ${dashHtml()}`;
}
function personLi(p,right,below=''){
  const g=groupOf(p);
  return `<a class="li" href="#warga/${p.id}"><div class="av gav g-${g}">${initials(p.nama)}</div>
   <div class="grow"><div class="nm">${p.nama}</div><div class="meta"><span class="nik">${maskNik(p.nik)}</span> · ${p.jk==='L'?'L':'P'} · ${ageTxt(p)}</div>${below}</div>
   ${right ?? `<span class="chip gchip g-${g} hide-m">${ic('g_'+g)}${GROUPS[g].short}</span>${p.done?`<span class="chip ok">${ic('check')}Sudah</span>`:''}`}
</a>`;
}

/* ---------- komponen: kotak cari dengan tombol hapus isian, pagination ---------- */
const searchBox = (id,v,ph) => `<div class="search">${ic('search','muted')}<input id="${id}" value="${esc(v||'')}" placeholder="${ph}" aria-label="${ph}" inputmode="search" autocomplete="off"><button type="button" class="sclear" data-act="qclear" data-for="${id}" aria-label="Hapus pencarian" ${v?'':'hidden'}>${ic('x')}</button></div>`;
const PG_SIZES=[10,25,50,100];
S.kp={page:1,size:25}; S.dw={q:'',kel:'',input:'',page:1,size:25}; S.aw={q:'',pos:'',desa:'',kel:'',input:'',page:1,size:25};
function paginate(list,st){ const pages=Math.max(1,Math.ceil(list.length/st.size)); st.page=Math.min(Math.max(1,st.page),pages); return {rows:list.slice((st.page-1)*st.size,st.page*st.size),total:list.length,page:st.page,pages,size:st.size}; }
/** Navigasi halaman di bawah daftar: Sebelumnya · 1 … 4 5 6 … 20 · Berikutnya + jumlah per halaman */
function pager(pg,key){
  if(!pg.total) return '';
  const {page,pages,total,size}=pg, from=(page-1)*size+1, to=Math.min(total,page*size), nums=[];
  for(let i=1;i<=pages;i++){ if(i===1||i===pages||Math.abs(i-page)<=1) nums.push(i); else if(nums[nums.length-1]!=='…') nums.push('…'); }
  const b=(n,lbl,dis,cur)=>`<button type="button" class="pgb ${cur?'on':''}" data-act="pg" data-k="${key}" data-p="${n}" ${dis?'disabled':''} ${cur?'aria-current="page"':''} aria-label="${lbl}">${typeof n==='number'&&!lbl.startsWith('Hal')?n:lbl.startsWith('Hal')?n:''}</button>`;
  return `<nav class="pager" aria-label="Halaman data"><span class="muted pgi">${fmt(from)}–${fmt(to)} dari ${fmt(total)}</span>
    <div class="pgs"><button type="button" class="pgb" data-act="pg" data-k="${key}" data-p="${page-1}" ${page<=1?'disabled':''} aria-label="Halaman sebelumnya">${ic('back')}</button>
    ${nums.map(n=>n==='…'?'<span class="pge">…</span>':b(n,'Halaman '+n,false,n===page)).join('')}
    <button type="button" class="pgb" data-act="pg" data-k="${key}" data-p="${page+1}" ${page>=pages?'disabled':''} aria-label="Halaman berikutnya">${ic('right')}</button></div>
    <label class="pgz muted">Per halaman <select class="inp" data-pgsize="${key}">${PG_SIZES.map(n=>`<option ${n===size?'selected':''}>${n}</option>`).join('')}</select></label></nav>`;
}
/** Baris ringkas: nama, jenis kelamin, kategori siklus hidup. Detail (NIK, alamat, riwayat) dimuat saat nama diklik. */
function wargaRow(p){
  const g=p.kel||groupOf(p), G=GROUPS[g];
  return `<div class="li wr"><a class="wl" href="#warga/${p.id}"><div class="av gav g-${g}">${initials(p.nama)}</div>
    <div class="grow"><div class="nm">${esc(p.nama)}</div><div class="meta">${p.jk==='L'?'Laki-laki':'Perempuan'}${p.done?` · <span class="okt">${ic('check')}Sudah diperiksa</span>`:''}${p._pending?' · <span class="wrt">Belum terkirim</span>':''}</div></div>
    ${G?`<span class="chip gchip g-${g}">${ic('g_'+g)}${G.short}</span>`:''}</a>
    <div class="racts"><button class="ibx" data-act="editwarga" data-id="${p.id}" aria-label="Ubah data ${p.nama}" title="Ubah">${ic('edit')}</button><button class="ibx del" data-act="wdel" data-id="${p.id}" aria-label="Hapus ${p.nama}" title="Hapus">${ic('trash')}</button></div></div>`;
}
const kelSel = (id,v) => `<select class="inp" id="${id}" style="width:auto" aria-label="Kelompok sasaran"><option value="">Semua kelompok</option>${Object.entries(GROUPS).map(([k,g])=>`<option value="${k}" ${v===k?'selected':''}>${g.short}</option>`).join('')}</select>`;
const inputSel = (id,v) => `<select class="inp" id="${id}" style="width:auto" aria-label="Status input"><option value="">Semua status</option><option value="belum" ${v==='belum'?'selected':''}>Belum input ${PERIODE}</option><option value="sudah" ${v==='sudah'?'selected':''}>Sudah input ${PERIODE}</option></select>`;

/** Data warga milik Posyandu kader (atau binaan bidan/petugas): seluruh daftar, halaman di perangkat. */
function pDataWarga(){
  const F=S.dw, q=F.q.toLowerCase().replace(/\s/g,'');
  const list=WS().filter(p=>(!F.kel||groupOf(p)===F.kel)&&(!F.input||(F.input==='sudah')===p.done)&&(!q||p.nama.toLowerCase().replace(/\s/g,'').includes(q)||p.nik.includes(q)))
    .sort((a,b)=>a.nama.localeCompare(b.nama,'id',{sensitivity:'base'}));
  const pg=paginate(list,F), multi=S.role!=='kader';
  return `<div class="ph"><div><h1>Warga</h1><div class="sub">${multi?`${fmt(W.length)} warga di ${BIDAN_POS.length} Posyandu`:`${fmt(W.length)} warga terdaftar di Posyandu ${MY_POS}`}</div></div><button class="btn" data-act="newwarga">${ic('plus')}Warga baru</button></div>
   <div class="card"><div class="row wrap" style="gap:8px">${searchBox('dq',F.q,'Cari NIK atau nama…').replace('class="search"','class="search grow" style="margin:0;min-width:220px"')}${inputSel('dinput',F.input)}</div>
    <div class="filters mt12" role="group" aria-label="Kelompok sasaran">${[['','Semua'],...Object.entries(GROUPS).map(([k,v])=>[k,v.short])].map(([k,l])=>`<button data-filter="${k}" class="${F.kel===k?'on':''}" aria-pressed="${F.kel===k}">${k?ic('g_'+k):''}${l}</button>`).join('')}</div>
    <div class="list mt12">${pg.rows.map(p=>wargaRow(p)).join('')||`<div class="muted" style="padding:24px;text-align:center">${W.length?'Tidak ada warga yang cocok dengan filter.':'Belum ada warga.'}</div>`}</div>
    ${pager(pg,'dw')}</div>`;
}

const HCOLS={balita:[['bb','BB (kg)'],['tb','PB/TB (cm)']],bumil:[['bb','BB (kg)'],['lila','LiLA (cm)'],['td','Tensi']],usek:[['bb','BB'],['tb','TB'],['hb','Hb']],uspro:[['bb','BB'],['lp','LP'],['td','Tensi'],['gd','GDS']],lansia:[['bb','BB'],['lp','LP'],['td','Tensi'],['gd','GDS']]};
const HUNIT={bb:'kg',tb:'cm',lila:'cm',lp:'cm',gd:'mg/dL',hb:'g/dL',td:'mmHg'};
function spark(p){
  const h=p.hist.filter(x=>x.bb!=null).slice(-12); if(h.length<2) return '';
  const w=560,ht=120,pad=24, vs=h.map(x=>x.bb), mn=Math.min(...vs)-0.4, mx=Math.max(...vs)+0.4;
  const X=i=>pad+i*(w-2*pad)/(h.length-1), Y=v=>ht-pad-(v-mn)/(mx-mn)*(ht-2*pad);
  const pts=h.map((x,i)=>`${X(i)},${Y(x.bb)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${ht}" preserveAspectRatio="none" role="img" aria-label="Grafik berat badan">
    <polyline points="${pts}" fill="none" stroke="var(--gc)" stroke-width="2.5" stroke-linejoin="round"/>
    ${h.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x.bb)}" r="4.5" fill="#fff" stroke="var(--gc)" stroke-width="2.5"/><text x="${X(i)}" y="${Y(x.bb)-10}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink2)">${String(x.bb).replace('.',',')}</text><text x="${X(i)}" y="${ht-4}" text-anchor="middle" font-size="11.5" fill="var(--muted)">${x.b}</text>`).join('')}
  </svg>`;
}
function pWarga(id){
  if(!ensureDetail(id)) return loadingHtml('Memuat data warga…');
  const p=findW(id); if(!p) return '<div class="card">Warga tidak ditemukan atau di luar wilayah akun Anda.</div>'; const g=groupOf(p), adm=S.role==='admin';
  const cols=HCOLS[g];
  const usia=p.hamil?Math.floor((TODAY-new Date(p.hpht))/(7*864e5)):null;
  return `${lanjutHtml(p)}<a href="#${adm?'warga':'data'}" class="btn ghost sm" style="padding-left:0">${ic('back')}Kembali</a>
   <div class="card mt8 g-${g}"><div class="phd">
     <div class="av gav">${initials(p.nama)}</div>
     <div class="info"><div class="row wrap" style="gap:8px"><h1>${p.nama}</h1><span class="chip gchip">${ic('g_'+g)}${GROUPS[g].label}</span>${p.done?`<span class="chip ok">${ic('check')}Sudah diperiksa ${PERIODE}</span>`:''}${p._pending?`<span class="chip warn">${ic('cloudoff')}Belum terkirim ke server</span>`:''}</div>
       <div class="row wrap mt8 muted" style="gap:6px 16px;font-size:14px"><span class="row" style="gap:6px"><span class="nik" id="nik">${maskNik(p.nik)}</span><button class="btn ghost sm" style="min-height:28px;padding:2px 6px" data-act="nik" data-nik="${p.nik}" title="Tampilkan NIK">${ic('eye')}</button></span><span>${p.jk==='L'?'Laki-laki':'Perempuan'} · ${ageTxt(p)}</span><span>${p.alamat}</span></div>
       ${p.flags.map(f=>`<span class="chip ${f[0]} mt8">${ic('alert')}${f[1]}</span>`).join(' ')}${p.rujuk?`<span class="chip warn mt8">${ic('alert')}Dirujuk ${fmtD(new Date(p.rujuk))} · menunggu tindak lanjut bidan</span>`:''}
     </div>
     <div class="acts"><button class="btn" data-act="editwarga" data-id="${p.id}">${ic('edit')}Ubah data</button><button class="btn danger-o" data-act="wdel" data-id="${p.id}">${ic('trash')}Hapus</button>${adm?'':`<a href="#kv/${p.id}" class="btn">${ic('visit')}Kunjungan rumah</a><a href="#periksa/${p.id}" class="btn p">${ic('steth')}${p.done?'Ubah':'Isi'} pemeriksaan ${PERIODE.split(' ')[0]}</a>`}</div>
   </div></div>
   <div class="grid g2 mt16">
     <div class="card"><h2>Data diri</h2><dl class="kv mt12">
       <dt>Tanggal lahir</dt><dd>${new Date(p.lahir).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}</dd>
       <dt>Kelompok sasaran</dt><dd>${GROUPS[g].label} <span class="muted">(otomatis${p.hamil?' dari status hamil':' dari umur'})</span></dd>
       <dt>Gakin</dt><dd>${p.gakin==='Ya'?'Ya (keluarga miskin)':p.gakin==='Tidak'?'Tidak (non gakin)':'<span class="muted">Belum diisi</span>'}</dd>${g==='balita'?`<dt>Buku KIA</dt><dd>${p.bukuKia==='Ya'?'Punya':p.bukuKia==='Tidak'?'Tidak punya':'<span class="muted">Belum diisi</span>'}</dd>`:''}
       ${p.ortu?`<dt>Orang tua</dt><dd>${p.ortu}</dd>`:''}${p.nkk?`<dt>No KK</dt><dd class="nik">${p.nkk}</dd>`:''}${p.hp?`<dt>No HP</dt><dd><a href="https://wa.me/${p.hp.replace(/^0/,'62')}" target="_blank" rel="noopener">${p.hp}</a></dd>`:''}
       <dt>Posyandu</dt><dd>${p.pos}</dd>
       ${p.bbLahir?`<dt>BB / PB lahir</dt><dd>${nf(p.bbLahir)} kg · ${p.pbLahir} cm</dd>`:''}
       ${p.nifas?`<dt>Melahirkan</dt><dd>${new Date(p.nifas).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})} · nifas hari ke-${hariSejak(p.nifas)}</dd>`:''}
       ${p.hamil?`<dt>HPHT</dt><dd>${new Date(p.hpht).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}</dd><dt>Usia kehamilan</dt><dd>${usia} minggu · trimester ${triOf(usia)}</dd>`:''}
       </dl>
       ${!adm&&p.jk==='P'&&ageM(p)>=180&&ageM(p)<600?`<div class="field mt12" style="border-top:1px solid var(--line2)"><label>Sedang hamil</label><div class="seg"><button class="${p.hamil?'':'on'}" data-act="hamil" data-v="0" data-id="${p.id}">Tidak</button><button class="${p.hamil?'on':''}" data-act="hamil" data-v="1" data-id="${p.id}">Ya</button></div><div class="hint">Bila "Ya", isi HPHT; formulir berpindah ke Ibu Hamil.</div></div>`:''}
     </div>
     <div class="card"><div class="ch"><h2>Riwayat pemeriksaan</h2><span class="muted" style="font-size:13px">${p.hist.filter(h=>h.kelompok!=='awal').length} kunjungan</span></div>
       ${g==='balita'?spark(p):''}
       ${p.hist.length?`<div class="tblw" style="max-height:300px"><table><thead><tr><th>Bulan</th>${cols.map(c=>`<th>${c[1]}</th>`).join('')}${adm?'':'<th>Aksi</th>'}</tr></thead><tbody>${[...p.hist].reverse().map(h=>`<tr><td>${h.b} ${h.ym.slice(0,4)}${h.kelompok==='awal'?` <span class="chip info" title="Pengukuran awal dari impor, tidak dihitung di rekap">Data awal${h.data?.tglKira?' · tgl perkiraan':''}</span>`:''}${h.rujuk?` <span class="chip warn" title="Dirujuk">R</span>`:''}${h._pending?` <span class="chip warn" title="Tersimpan di perangkat, belum terkirim">${ic('cloudoff')}Belum terkirim</span>`:''}</td>${cols.map(c=>`<td>${h[c[0]]!=null?String(h[c[0]]).replace('.',','):'–'}</td>`).join('')}${adm?'':`<td><div class="racts">${h.kelompok==='awal'?'':`<a class="ibx" href="#periksa/${p.id}/${h.ym}" aria-label="Ubah data ${h.b}" title="Ubah">${ic('edit')}</a>`}<button class="ibx del" data-act="hdel" data-id="${p.id}" data-hid="${h.id}" aria-label="Hapus data ${h.b}" title="Hapus">${ic('trash')}</button></div></td>`}</tr>`).join('')}</tbody></table></div>`:'<div class="muted">Belum ada riwayat.</div>'}
     </div>
   </div>
   ${(p.kv||[]).length?`<div class="card mt16"><div class="ch"><h2>Kunjungan rumah</h2><span class="muted" style="font-size:13px">${p.kv.length} kali</span></div><div class="list">${p.kv.slice(0,12).map(k=>kvLi(k,p)).join('')}</div></div>`:''}
   ${g==='balita'?kiaBalita(p):g==='bumil'?kiaBumil(p):''}${isNifas(p)?kiaNifas(p):''}`;
}
function kiaBalita(p){
  const m=ageM(p), b=KIA.devBand(m), nx=KIA.imun.find(x=>x[0]>m), neo=isNeo(p);
  return `${neo?`<div class="card mt16"><div class="gwrap neo"><div><div class="ch"><div><h2>Kunjungan neonatal (KN)</h2><div class="sub">Bayi umur ${hariSejak(p.lahir)} hari · diperiksa bidan / nakes</div></div></div>${visitHtml(KIA.kn,p.lahir,p.kn,'setelah lahir')}
      <div class="kiainfo mt12">${ic('alert')}<div>Pastikan juga: imunisasi <b>HB0 &lt; 24 jam</b>, skrining hipotiroid kongenital (SHK) 48–72 jam, skrining PJB kritis 24–48 jam, dan <b>ASI saja</b> sampai 6 bulan.<div class="kiasrc">Sumber: Buku KIA 2024 — Bayi Baru Lahir (0–28 Hari); Pelayanan Kesehatan Neonatus</div></div></div></div>
      <img src="img/kia/bayi_baru.webp" alt="Ilustrasi orang tua menggendong bayi baru lahir" style="width:100%;border-radius:16px;display:block"></div></div>`:''}
  <div class="grid g2 mt16" style="align-items:start">
    <div class="card"><div class="ch"><h2>Jadwal imunisasi</h2><span class="muted" style="font-size:13px">Umur ${m} bulan</span></div>
      <div class="imun mt8">${KIA.imun.map(x=>{ const H=p.imun||{}, ag=ANTIGEN.filter(a=>a[1]===x[0]&&!IMUN_OPSI.includes(a[0])).map(a=>a[0]), blm=ag.filter(k=>!H[k]);
        const chip=x[0]>m?(x===nx?'<span class="chip pri">Berikutnya</span>':'<span></span>'):!ag.length?'<span class="chip">Bila endemis</span>':!blm.length?`<span class="chip ok">${ic('check')}Lengkap</span>`:`<span class="chip warn">Belum: ${esc(blm.join(', '))}</span>`;
        return `<div class="r ${x===nx?'next':x[0]>m?'fut':''}"><span class="age">${x[1]}</span><span>${x[2]}</span>${chip}</div>`; }).join('')}</div>
      ${IDL.every(k=>(p.imun||{})[k])?`<div class="kiainfo mt12">${ic('check')}<div><b>Imunisasi dasar lengkap</b> sudah tercatat.</div></div>`:''}
      <div class="kiasrc">Sumber: Buku KIA 2024 — Pelayanan Imunisasi Bayi & Baduta. Imunisasi yang terlewat masih bisa dikejar; tanyakan ke bidan.</div></div>
    <div class="card"><div class="ch"><h2>${neo?'Tanda bahaya bayi 0–28 hari':'Tanda bahaya balita'}</h2><span class="chip bad">${ic('alert')}Segera ke Puskesmas</span></div>
      <p class="sub">Ingatkan orang tua: bila ${neo?'bayi':'anak'} mengalami salah satu tanda ini, segera bawa ke bidan / dokter / perawat.</p>
      <div class="mt12">${bhGrid(neo?KIA.bahayaNeo:KIA.bahayaBalita,[], 'x', true)}</div>
      <div class="kiasrc">Ilustrasi: Buku KIA 2024, Kementerian Kesehatan RI${b?` · Ceklis perkembangan umur ${b[2]} ada di formulir pemeriksaan`:''}</div></div>
  </div>`;
}
function kiaNifas(p){
  const d=hariSejak(p.nifas);
  return `<div class="grid g2 mt16" style="align-items:start">
    <div class="card"><div class="ch"><div><h2>Kunjungan nifas (KF)</h2><div class="sub">Hari ke-${d} setelah melahirkan · masa nifas sampai hari ke-42</div></div></div>
      ${visitHtml(KIA.kf,p.nifas,p.kf,'setelah melahirkan')}
      <dl class="kv mt16"><dt>TTD</dt><dd>Diminum selama masa nifas untuk mencegah anemia</dd><dt>Menyusui</dt><dd>Berikan kolostrum, jangan dibuang; ASI saja sampai 6 bulan</dd><dt>Kesehatan jiwa</dt><dd>Murung / sedih ≥ 2 minggu setelah melahirkan → periksa ke faskes</dd></dl>
      <div class="kiasrc">Sumber: Buku KIA 2024 — Setelah Melahirkan (Nifas)</div></div>
    <div class="card"><div class="ch"><h2>Tanda bahaya masa nifas</h2><span class="chip bad">${ic('alert')}Segera ke Puskesmas</span></div>
      <p class="sub">Kematian ibu tertinggi terjadi pada masa setelah melahirkan. Satu tanda saja: segera bawa ibu periksa.</p>
      <div class="mt12">${bhGrid(KIA.bahayaNifas,[],'x',true)}</div>
      <div class="kiasrc">Ilustrasi: Buku KIA 2024, Kementerian Kesehatan RI</div></div>
  </div>`;
}
function kiaBumil(p){
  const w=mingguHamil(p), t=triOf(w), imt=p.bbPra&&p.tbIbu?p.bbPra/((p.tbIbu/100)**2):null, bb=last(p).bb;
  return `<div class="grid g2 mt16" style="align-items:start">
    <div class="card"><h2>Pemantauan kehamilan</h2><dl class="kv mt12">
      <dt>Trimester</dt><dd>${t} · ${w} minggu <span class="muted">(TM I ≤ 12, TM II 12–24, TM III > 24 minggu)</span></dd>
      <dt>Periksa kehamilan</dt><dd>Minimal 6 kali selama hamil (kolom kunjungan 1–6 Buku KIA)</dd>
      ${imt?`<dt>IMT pra-hamil</dt><dd>${nf(imt)} · BB ${nf(p.bbPra)} kg, TB ${p.tbIbu} cm</dd><dt>Target kenaikan BB</dt><dd><b>${KIA.gain(imt)}</b>${bb?` · sudah naik ${nf(bb-p.bbPra)} kg`:''}</dd>`:`<dt>Target kenaikan BB</dt><dd class="muted">Isi BB sebelum hamil & tinggi badan di formulir pemeriksaan</dd>`}
      <dt>LiLA</dt><dd>< 23,5 cm = risiko KEK</dd><dt>Tekanan darah</dt><dd>≥ 140/90 mmHg = hipertensi</dd><dt>TTD / MMS</dt><dd>Diminum setiap hari selama hamil</dd>
    </dl><div class="kiasrc">Sumber: Buku KIA 2024 — Pelayanan Pemeriksaan Kehamilan; Grafik Peningkatan Berat Badan</div></div>
    <div class="card"><div class="ch"><h2>Tanda bahaya trimester ${t}</h2><span class="chip bad">${ic('alert')}Segera ke Puskesmas</span></div>
      <p class="sub">Bila ibu mengalami salah satu tanda ini, segera bawa periksa ke Puskesmas / Rumah Sakit.</p>
      <div class="mt12">${bhGrid(KIA.bahayaHamil[t],[], 'x', true)}</div>
      <div class="kiasrc">Ilustrasi: Buku KIA 2024, Kementerian Kesehatan RI</div>
      ${S.role==='admin'?'':`<button class="btn sm mt12" data-act="lahir" data-id="${p.id}">`}${S.role==='admin'?'':`${ic('check')}Tandai sudah melahirkan</button>`}</div>
  </div>`;
}

function kiaLayInfo(m){
  const bln=TODAY.getMonth(), vitA = m>=6&&m<60 ? (bln===1||bln===7 ? `Bulan ini bulan Vitamin A: <b>${m<12?'kapsul biru 100.000 IU':'kapsul merah 200.000 IU'}</b>.` : `Vitamin A (${m<12?'kapsul biru 100.000 IU':'kapsul merah 200.000 IU'}) hanya Februari & Agustus — berikutnya <b>${bln<1?'Februari':bln<7?'Agustus':'Februari'} ${bln<7?TODAY.getFullYear():TODAY.getFullYear()+1}</b>.`) : '';
  const due=KIA.imun.filter(x=>x[0]===m), nx=KIA.imun.find(x=>x[0]>m);
  const im = due.length ? `Imunisasi umur ${m} bulan: <b>${due[0][2]}</b>.` : nx ? `Imunisasi berikutnya umur ${nx[1].replace(' bln',' bulan')}: ${nx[2]}.` : 'Imunisasi dasar & lanjutan baduta selesai bila semua tercatat di Buku KIA.';
  return `${ic('cal')}<div>${[vitA,im].filter(Boolean).join(' ')}${m>=12?' Obat cacing diberikan mulai umur 1 tahun.':''}<div class="kiasrc">Sumber: Buku KIA 2024 — Pelayanan Gizi, Vit A & Obat Cacing; Pelayanan Imunisasi</div></div>`;
}
function imunField(v){
  const p=findW(S.form.pid), m=ageM(p), H=imunHist(p), now=v.imun||[], lalu=v.imunLalu||[];
  const ada=k=>H[k]||now.includes(k)||lalu.includes(k), miss=ANTIGEN.filter(([k,a])=>a<=m&&!IMUN_OPSI.includes(k)&&!ada(k)).map(a=>a[0]);
  const idl=IDL.every(ada);
  return `<div class="field" id="imunf"><div class="hint" style="margin:0 0 10px">Ketuk antigen yang <b>diberikan hari ini</b>. Ketuk sekali lagi bila sudah diberikan sebelumnya dan tercatat di <b>Buku KIA</b>. Ketuk ketiga kali untuk membatalkan.</div>
   <div class="imx">${[...new Set(ANTIGEN.map(a=>a[1]))].map(ag=>`<div class="imr${ag>m?' fut':''}"><span class="age">${ag} bln</span><div class="imc">${ANTIGEN.filter(a=>a[1]===ag).map(([k])=>{
     const st=now.includes(k)?'now':lalu.includes(k)?'kia':H[k]?'done':ag<=m&&!IMUN_OPSI.includes(k)?'due':'';
     const sub={now:'Hari ini',kia:'Buku KIA',done:H[k]?imunTgl(H[k]):'',due:'Belum'}[st]||(IMUN_OPSI.includes(k)?'Daerah endemis':'');
     return `<button type="button" class="ag ${st}" data-imun="${esc(k)}" ${st==='done'?'disabled':''} aria-pressed="${st==='now'||st==='kia'}">${['now','kia','done'].includes(st)?ic('check'):''}<span>${esc(k)}${sub?`<small>${sub}</small>`:''}</span></button>`; }).join('')}</div></div>`).join('')}</div>
   <div class="hint mt8" style="margin-bottom:0">${idl?`${ic('check')} <b>Imunisasi dasar lengkap</b> (${IDL.join(', ')}).`:miss.length?`Belum tercatat sesuai umur ${m} bulan: <b>${miss.join(', ')}</b>. Imunisasi terlewat masih bisa dikejar; arahkan ke bidan.`:'Semua imunisasi sesuai umur sudah tercatat.'}</div></div>`;
}
function fieldHtml(f,v){
  if(f.t==='info') return `<div class="field"><div class="kiainfo">${f.html}</div></div>`;
  if(f.t==='danger') return `<div class="field">${bhGrid(f.list,v.bh)}${f.hint?`<div class="hint" style="margin-top:2px">${f.hint}</div>`:''}<div class="res" data-res="${[].concat(f.res).join(',')}"></div><div class="kiasrc" style="grid-column:1/-1">Ilustrasi: Buku KIA 2024, Kementerian Kesehatan RI</div></div>`;
  if(f.t==='dev') return `<div class="field"><div class="hint" style="margin:0">Tanyakan ke ibu / amati. Centang yang <b>sudah bisa</b> dilakukan anak. <button type="button" class="btn ghost sm" data-act="devall" style="min-height:28px;padding:2px 8px">Semua sudah bisa</button></div><div class="devl">${f.band[3].map((q,i)=>`<label><input type="checkbox" data-dev="${i}" ${(v.dev||[]).includes(i)?'checked':''}>${q}</label>`).join('')}</div><div class="res" data-res="dev"></div></div>`;
  if(f.sec) return `<div class="fsec">${f.sec}</div>`;
  const resKeys=[].concat(f.res||[]);
  const res=resKeys.length?`<div class="res" data-res="${resKeys.join(',')}"></div>`:'';
  const hint=f.hint?`<div class="hint">${f.hint}</div>`:'';
  if(f.t==='num') return `<div class="field"><label for="f_${f.k}">${f.label}</label><div class="num" id="w_${f.k}"><input id="f_${f.k}" data-k="${f.k}" type="number" inputmode="decimal" step="${f.step}" min="${f.min}" max="${f.max}" value="${esc(v[f.k]??'')}" placeholder="–"><span>${f.unit}</span></div>${hint}<div class="res" data-wr="${f.k}" role="status"></div>${res}</div>`;
  if(f.t==='td') return `<div class="field"><label>${f.label}</label><div class="td"><div class="num"><input data-k="tds" id="f_tds" aria-label="Tekanan darah sistolik (angka atas)" type="number" inputmode="numeric" min="60" max="260" value="${esc(v.tds??'')}" placeholder="Sist"></div><b class="muted">/</b><div class="num"><input data-k="tdd" id="f_tdd" aria-label="Tekanan darah diastolik (angka bawah)" type="number" inputmode="numeric" min="30" max="160" value="${esc(v.tdd??'')}" placeholder="Diast"><span>mmHg</span></div></div>${hint}<div class="res" data-wr="td" role="status"></div>${res}</div>`;
  if(f.t==='seg') return `<div class="field"><label>${f.label}</label><div class="seg" role="group" aria-label="${esc(f.label)}">${f.opts.map(o=>`<button type="button" data-seg="${f.k}" data-v="${o}" class="${v[f.k]===o?'on':''} ${v[f.k]===o&&f.bad===o?'bad':''}">${o}</button>`).join('')}</div>${hint}${res}</div>`;
  if(f.t==='imun') return imunField(v);
  if(f.t==='check') return `<div class="field"><div class="checks">${f.opts.map(o=>`<label class="ck"><input type="checkbox" data-ck="${o}" ${(v.lay||[]).includes(o)?'checked':''}>${o}</label>`).join('')}</div></div>`;
}
/** Formulir dibagi per bagian. Di HP bagian lain terlipat supaya tidak perlu menggulir jauh; di layar lebar semua terbuka. */
function secHtml(fs,F){
  const G=[]; fs.forEach(f=>{ if(f.sec) G.push({t:f.sec,f:[]}); else (G[G.length-1]||(G.push({t:'Isian',f:[]}),G[0])).f.push(f); });
  const lebar=matchMedia('(min-width:901px)').matches, cat=`<div class="field"><label for="cat">Catatan kader</label><textarea id="cat" rows="2" style="grid-column:1/-1" placeholder="Opsional">${esc(F.v.catatan||'')}</textarea></div>`;
  F.buka=F.buka||{};
  return G.map((x,i)=>`<details class="fg" data-fg="${i}" ${(F.buka[i]??(lebar||i===0))?'open':''}><summary><span class="fsec">${x.t}</span><span class="cnt" data-cnt="${i}"></span>${ic('right','chev')}</summary>${x.f.map(f=>fieldHtml(f,F.v)).join('')}${i===G.length-1?cat:''}</details>`).join('');
}
document.addEventListener('toggle',e=>{ const i=e.target.dataset?.fg; if(i!=null&&S.form.pid){ S.form.buka=S.form.buka||{}; S.form.buka[i]=e.target.open; hitungSec(); } },true);
function hitungSec(){ const v=S.form.v; document.querySelectorAll('[data-cnt]').forEach(c=>{ const d=c.closest('details'); let n=0;
  d.querySelectorAll('[data-k]').forEach(x=>{ if(x.value!=='') n++; }); n+=new Set([...d.querySelectorAll('.seg button.on')].map(b=>b.dataset.seg)).size; n+=d.querySelectorAll('input[type=checkbox]:checked').length;
  if(d.querySelector('#imunf')) n+=(v.imun||[]).length+(v.imunLalu||[]).length;
  if(d.querySelector('[data-bh]')&&d.open) (S.form.lihat=S.form.lihat||{})[d.dataset.fg]=1;
  c.className='cnt'+(n?' ada':d.querySelector('[data-bh]')&&!S.form.lihat?.[d.dataset.fg]?' tanya':''); c.textContent=n?`${n} terisi`:c.className.includes('tanya')?'Perlu ditanyakan':''; }); }
function pPeriksa(id,ym){
  if(!ensureDetail(id)) return loadingHtml('Memuat riwayat warga…');
  const p=findW(id); if(!p) return '<div class="card">Warga tidak ditemukan.</div>';
  const key=`${id}/${ym||''}`;
  if(S.form.key!==key){
    const h=p.hist.find(x=>x.ym===(ym||YM_NOW)&&x.kelompok!=='awal'); // pengukuran awal dari impor tidak diubah sebagai pemeriksaan
    if(ym&&!h) return `<div class="card">Data pemeriksaan ${ymLabel(ym)} tidak ditemukan. <a href="#warga/${p.id}">Kembali</a></div>`;
    S.form={key,pid:p.id,edit:h||null,date:h?h.tanggal:NOW_ISO,g:h?(h.kelompok||groupOf(p)):groupOf(p),v:h?JSON.parse(JSON.stringify(h.data||{})):{}};
    const v=S.form.v; delete v._cid; WARGA_ISI.forEach(k=>{ if(p[k]) v[k]=p[k]; });
    if((v.lay||[]).includes('PMT pangan lokal')){ v.lay=v.lay.filter(x=>x!=='PMT pangan lokal'); v.pmtb=v.pmtb||'Ya'; } // catatan lama
    S.form.cid=newCid(); S.form.base=formSig();
    const dr=DR.get('p:'+key);
    if(dr&&dr.v){ const beda=h&&dr.ver!==(h.ver||''), lama=v; // data bulan ini berubah sejak draf dibuat: isian draf diletakkan di atas data terbaru
      S.form.v=beda?{...v,...dr.v}:dr.v; S.form.date=dr.date||S.form.date; S.form.cid=dr.cid||S.form.cid; S.form.fromQ=dr.fromQ; S.form.pulih=dr.t; if(beda) S.form.beda=bedaIsi(lama,dr.v); }
    if(S.gabung&&S.gabung.key===key){ const m=S.gabung; S.gabung=null; S.form.beda=bedaIsi(v,m.v); S.form.v={...v,...m.v}; S.form.fromQ=m.fromQ; S.form.gabung=true; draftForm(); }
  }
  const F=S.form, g=F.g, fs=atDate(F.date,p,()=>fields(g,p)), mh=g==='bumil'&&p.hpht?atDate(F.date,p,()=>mingguHamil(p)):null;
  return `<a href="#warga/${p.id}" class="btn ghost sm" style="padding-left:0">${ic('back')}${p.nama}</a>
   <div class="ph mt8"><div><div class="eyebrow">${F.edit?'Ubah pemeriksaan':'Pemeriksaan'} ${ymLabel(F.date.slice(0,7))} · ${p.pos}</div><h1 class="mt8">${GROUPS[g].label}</h1><div class="sub">${p.nama} · ${p.jk==='L'?'Laki-laki':'Perempuan'} · ${atDate(F.date,p,()=>ageTxt(p))}${mh!=null?` · hamil ${mh} minggu (trimester ${triOf(mh)})`:''}</div></div>
     <div class="row" style="gap:8px"><label class="muted" style="font-size:13px" for="f_tgl">Tanggal</label><input class="inp" id="f_tgl" type="date" value="${F.date}" max="${NOW_ISO}" style="width:auto"></div></div>
   ${F.edit?`<div class="alert info" style="margin-bottom:14px">${ic('edit')}<div>Data <b>${ymLabel(F.edit.ym)}</b> sudah ada. Perubahan akan menimpa data itu dan rekap bulan tersebut dihitung ulang.</div></div>`:''}
   ${F.gabung||F.beda?`<div class="alert" style="margin-bottom:14px">${ic('alert')}<div><b>Periksa lalu simpan.</b> Isian Anda digabung dengan data yang sudah ada. ${F.beda?.length?`Yang berbeda (data lama → isian Anda): ${F.beda.map(esc).join(' · ')}.`:'Tidak ada angka yang bertentangan.'}</div></div>`:''}
   ${F.pulih?`<div class="alert info" style="margin-bottom:14px">${ic('refresh')}<div class="grow">Isian yang belum disimpan (${new Date(F.pulih).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}) sudah dikembalikan.</div><button class="btn sm" data-act="drdel">Hapus draf</button></div>`:''}
   <div class="grid split15 g-${g}" style="align-items:start" id="fgrid">
     <form class="card" id="pform">${secHtml(fs,F)}</form>
     <div class="card rescard"><div class="ch"><h2>Hasil otomatis</h2><span class="chip pri">Langsung masuk rekap</span></div>
       <div id="summary"><div class="muted" style="font-size:14px">Isi angka di formulir. Status gizi, tensi, dan skrining akan muncul di sini.</div></div>
       <div class="alert info mt16" style="font-size:12.5px">${ic('alert')}<div>Balita & usia 5–18 th dihitung dengan tabel Standar Antropometri Anak, <b>Permenkes No. 2 Tahun 2020</b> (umur bulan penuh, z-score dari garis SD). Naik/tidak naik memakai <b>KBM</b> (kenaikan BB minimal) dari KMS <b>Buku KIA 2024</b>. Lingkar kepala belum diatur Permenkes ini. <a href="#defop" style="font-weight:600;text-decoration:underline">Lihat batas normal</a></div></div>
     </div>
   </div>
   <div class="savebar"><a href="#warga/${p.id}" class="btn hide-m">Batal</a><button class="btn p" data-act="save">${ic('check')}${F.edit?'Simpan perubahan':'Simpan pemeriksaan'}</button></div>`;
}
function refreshForm(){
  if(!S.form.pid||!$('#summary')) return;
  const p=findW(S.form.pid), g=S.form.g, v=S.form.v, r=atDate(S.form.date,p,()=>compute(g,v,p));
  document.querySelectorAll('[data-res]').forEach(el=>{ el.innerHTML=el.dataset.res.split(',').filter(k=>r[k]&&!k.startsWith('_')).map(k=>`<span class="chip ${r[k].tone}" style="margin-right:6px"><span class="dot"></span>${RES_LABEL[k]}: ${r[k].text}</span>`).join(''); });
  atDate(S.form.date,p,()=>fields(g,p)).filter(f=>f.t==='num').forEach(f=>{ const val=v[f.k], w=$('#w_'+f.k); if(w) w.classList.toggle('err', val!=null&&val!==''&&(val<f.min||val>f.max)); });
  const wr=cekWajar(g,v,p,S.form.date); document.querySelectorAll('[data-wr]').forEach(el=>{ const x=wr.filter(w=>w[0]===el.dataset.wr); el.innerHTML=x.map(w=>`<div class="wrn">${ic('alert')}<span>${w[1]}</span></div>`).join(''); });
  hitungSec();
  const ks=Object.keys(r).filter(k=>!k.startsWith('_'));
  const zOf = t => (t.match(/· z ([+−-]?\d+,\d+)/)||[])[1];
  $('#summary').innerHTML = ks.length? ks.map(k=>`<div class="resrow"><span class="k">${RES_LABEL[k]}</span><span class="row" style="gap:6px">${zOf(r[k].text)?`<span class="muted" style="font-size:12px;font-variant-numeric:tabular-nums">z ${zOf(r[k].text)}</span>`:''}<span class="chip ${r[k].tone}">${r[k].text.split(' · ')[0]}</span></span></div>`).join('')
      + (r._note?`<div class="muted mt8" style="font-size:12.5px">${r._note}</div>`:'')
      + (r._tl&&r._tl.length?`<div class="tlbox mt12"><div style="font-weight:800;font-size:13px">Tindak lanjut${g==='balita'?' (Permenkes 2/2020 BAB IV · Buku KIA)':' (Buku KIA)'}</div><ul>${r._tl.map(t=>`<li>${t}</li>`).join('')}</ul></div>`:(g==='balita'&&ks.length?`<div class="tlbox ok mt12"><b>Tumbuh normal.</b> Timbang lagi bulan depan — anak sehat, tambah umur, tambah berat, tambah pandai.</div>`:''))
      + `<div class="muted mt12" style="font-size:12.5px">Kolom rekap: ${ks.filter(k=>r[k].col&&r[k].col!=='—').map(k=>`<b>${RES_LABEL[k]}</b> → ${r[k].col}`).join(' · ')}</div>`
    : '<div class="muted" style="font-size:14px">Isi angka di formulir. Status gizi, tensi, dan skrining akan muncul di sini.</div>';
}

function pKunjungan(){
  if(!need('kv',async()=>{ D.kunjungan=await api('listKunjungan',{bulan:YM_NOW}); })) return loadingHtml();
  const K=D.kunjungan, seen=new Set(K.map(k=>k.wargaId)), list=W.filter(p=>!p.done), pg=paginate(list,S.kp);
  const mas=K.filter(k=>k.masalah||k.bahaya).length, lap=K.filter(k=>/Lapor nakes/.test(k.tindak)).length;
  return `<div class="ph"><div><h1>Kunjungan rumah</h1><div class="sub">Sasaran yang belum datang atau perlu dipantau di ${PERIODE}</div></div></div>
   <div class="grid g4">${[['Belum datang',list.length,''],['Sudah dikunjungi',seen.size,'ok',`${fmt(K.reduce((t,k)=>t+Object.values(k.anggota||{}).reduce((x,y)=>x+y,0),0))} anggota keluarga`],['Masalah ditemukan',mas,mas?'bad':''],['Lapor nakes',lap,lap?'warn':'']].map(([l,v,t,sub])=>`<div class="card kpi ${t}"><div class="l">${l}</div><div class="v">${fmt(v)}</div>${sub?`<div class="s muted">${sub}</div>`:''}</div>`).join('')}</div>
   ${(()=>{const kk=W.filter(p=>isNeo(p)||isNifas(p)); return kk.length?`<div class="card mt16"><div class="ch"><div><h2>Kunjungan neonatal &amp; nifas</h2><div class="sub">Bayi 0–28 hari dan ibu 0–42 hari setelah melahirkan · ingatkan dan dampingi ke bidan</div></div><span class="chip pri">${kk.length} sasaran</span></div>
     <div class="list">${kk.map(p=>{const neo=isNeo(p); return `<a href="#warga/${p.id}" class="li"><div class="av gav g-${groupOf(p)}">${initials(p.nama)}</div><div class="grow"><div class="nm">${p.nama}</div><div class="meta">${neo?`Bayi ${hariSejak(p.lahir)} hari`:`Nifas hari ke-${hariSejak(p.nifas)}`} · ${p.alamat}</div></div><span class="chip ${visitState(neo?KIA.kn:KIA.kf,neo?p.lahir:p.nifas,neo?p.kn:p.kf).some(v=>v.st==='miss')?'warn':'pri'}">${nextVisit(neo?KIA.kn:KIA.kf,neo?p.lahir:p.nifas,neo?p.kn:p.kf)}</span></a>`}).join('')}</div></div>`:''})()}
   <div class="card mt16" style="padding:8px 16px"><div class="list">${pg.rows.map(p=>`<div class="li"><div class="av gav g-${groupOf(p)}">${initials(p.nama)}</div><div class="grow"><a href="#warga/${p.id}" class="nm" style="display:block">${p.nama}</a><div class="meta">${GROUPS[groupOf(p)].short} · ${p.alamat||'–'}</div></div>${seen.has(p.id)?`<span class="chip ok">${ic('check')}Dikunjungi</span>`:''}<a href="#kv/${p.id}" class="btn sm" aria-label="Catat kunjungan ${p.nama}">${ic('visit')}<span class="hide-m">Catat kunjungan</span></a></div>`).join('')||'<div class="muted" style="padding:16px">Semua sasaran sudah datang bulan ini.</div>'}</div>
   ${pager(pg,'kp')}</div>
   ${K.length?`<div class="card mt16"><div class="ch"><h2>Kunjungan ${PERIODE}</h2><span class="chip pri">${K.length} kunjungan</span></div><div class="list">${[...K].sort((a,b)=>b.tanggal.localeCompare(a.tanggal)).slice(0,30).map(k=>kvLi(k,findW(k.wargaId),true)).join('')}</div></div>`:''}`;
}
/* anggota keluarga yang dikunjungi, per kategori rekap Kunjungan Rumah (indeks 2–7) */
const KV_KAT=[[2,'Ibu hamil'],[3,'Ibu nifas'],[4,'Balita / Apras'],[5,'Usia sekolah & remaja'],[6,'Usia produktif'],[7,'Lansia']];
const kvKat = q => isNifas(q)?3:{bumil:2,balita:4,usek:5,uspro:6,lansia:7}[groupOf(q)];
function kvAnggota(p){ // terisi otomatis dari warga dengan No KK yang sama
  const kk=(p._raw?.nkk||'').trim(), fam=kk.length===16?W.filter(q=>(q._raw?.nkk||'')===kk):[p];
  if(!fam.includes(p)) fam.push(p);
  const n={}; fam.forEach(q=>{ const i=kvKat(q); n[i]=(n[i]||0)+1; }); return {n, dariKK:fam.length>1};
}
function pKV(id,kid){
  const p=findW(id); if(!p) return '<div class="card">Warga tidak ditemukan.</div>';
  if(kid&&!ensureDetail(id)) return loadingHtml('Memuat kunjungan…');
  const g=groupOf(p), ibuanak=['bumil','balita'].includes(g)||isNifas(p), bhL=ibuanak?bahayaFor(p,g):[], ag=kvAnggota(p);
  const masalah = ibuanak?['Tidak akses pelayanan']:['Tidak akses pelayanan','Bergejala TBC','Tidak minum obat teratur (TBC/Hipertensi/DM)'];
  const key=id+'/'+(kid||'');
  if(S.kvf?.key!==key){
    let kdr=''; try{ kdr=localStorage.getItem('psh_kader')||''; }catch(e){}
    if(!kdr&&S.role==='kader') kdr=D.user?.nama||'';
    const k=kid&&(p.kv||[]).find(x=>x.id===kid), bagi=x=>String(x||'').split('; ').filter(Boolean);
    if(kid&&!k) return `<div class="card">Data kunjungan tidak ditemukan. <a href="#warga/${p.id}">Kembali</a></div>`;
    const dr=DR.get('k:'+key);
    S.kvf={key,kid,cid:dr?.cid||newCid(),pulih:dr?.t,...(dr?dr.f:k?{tgl:k.tanggal,kader:k.kader,bertemu:k.bertemu||'Ya',n:{...k.anggota},masalah:bagi(k.masalah),bahaya:KIA_KEYS(bagi(k.bahaya),bhL),tindak:bagi(k.tindak),uraian:k.uraian||'',ket:k.ket||'',hp:k.hp||p.hp||''}
      :{tgl:NOW_ISO,kader:kdr,bertemu:'Ya',n:{...ag.n},masalah:[],bahaya:[],tindak:['Edukasi'],uraian:'',ket:'',hp:p.hp||''})};
  }
  const F=S.kvf, ck=(l,x)=>l.includes(x)?'checked':'';
  return `<a href="#warga/${p.id}" class="btn ghost sm" style="padding-left:0">${ic('back')}${p.nama}</a>
   <div class="ph mt8"><div><div class="eyebrow">${kid?'Ubah kunjungan rumah':'Kunjungan rumah'} · ${kid?fmtD(new Date(F.tgl))+' '+F.tgl.slice(0,4):PERIODE}</div><h1 class="mt8">${p.nama}</h1><div class="sub">${GROUPS[g].label} · ${p.alamat||'–'}</div></div></div>
   ${F.pulih?`<div class="alert info" style="margin-bottom:14px">${ic('refresh')}<div class="grow">Isian yang belum disimpan sudah dikembalikan.</div><button class="btn sm" data-act="kvdrdel">Hapus draf</button></div>`:''}
   <div class="grid g2" style="align-items:start" id="kvform">
    <div class="card">
     <div class="fsec">Kunjungan</div>
     <div class="field"><label for="kv_tgl">Tanggal kunjungan</label><input class="inp" id="kv_tgl" type="date" value="${esc(F.tgl)}" max="${NOW_ISO}" style="width:auto"></div>
     <div class="field"><label for="kv_kader">Nama kader <span class="req">*</span></label><input class="inp" id="kv_kader" value="${esc(F.kader)}" placeholder="Nama kader yang berkunjung" autocomplete="name" maxlength="100"></div>
     <div class="field"><label>Bertemu dengan sasaran</label><div class="seg" id="kv_bt" role="group" aria-label="Bertemu dengan sasaran">${['Ya','Keluarga','Tidak'].map(o=>`<button type="button" data-act="kvb" data-v="${o}" class="${F.bertemu===o?'on':''}">${o}</button>`).join('')}</div></div>
     <div class="fsec">Anggota keluarga yang dikunjungi</div>
     <div class="hint" style="margin:-4px 0 8px">${!kid&&ag.dariKK?'Terisi otomatis dari warga dengan No KK yang sama. ':''}Isi jumlah anggota keluarga di rumah ini yang ikut dikunjungi, sesuai kategori pada rekap.</div>
     ${KV_KAT.map(([i,l])=>`<div class="field"><label for="kvn_${i}">${l}</label><div class="num"><input id="kvn_${i}" data-kvn="${i}" type="number" inputmode="numeric" min="0" max="20" placeholder="0" value="${esc(F.n[i]||'')}"><span>orang</span></div></div>`).join('')}
     <div class="fsec">Masalah yang ditemukan</div>
     <div class="field"><div class="checks">${masalah.map(m=>`<label class="ck"><input type="checkbox" data-kvm="${m}" ${ck(F.masalah,m)}>${m}</label>`).join('')}</div></div>
     ${ibuanak?`<div class="fsec">Tanda bahaya (Buku KIA)</div><div class="field">${bhGrid(bhL,F.bahaya,'kv')}<div class="kiasrc" style="grid-column:1/-1">Ilustrasi: Buku KIA 2024, Kementerian Kesehatan RI</div></div>`:''}
     <div class="field"><label for="ms">Uraian masalah kesehatan</label><textarea id="ms" rows="3" style="grid-column:1/-1" placeholder="Contoh: Ibu belum membawa anak ke Posyandu 2 bulan karena sakit">${esc(F.uraian)}</textarea></div>
     <div class="fsec">Tindak lanjut</div>
     <div class="field"><div class="checks"><label class="ck"><input type="checkbox" data-kvt="Edukasi" ${ck(F.tindak,'Edukasi')}>Edukasi</label><label class="ck"><input type="checkbox" data-kvt="Lapor nakes" ${ck(F.tindak,'Lapor nakes')}>Lapor nakes</label></div></div>
     <div class="field"><label for="tl">Keterangan tindak lanjut</label><textarea id="tl" rows="2" style="grid-column:1/-1">${esc(F.ket)}</textarea></div>
    </div>
    <div class="card"><h2>Masuk ke daftar Tindak Lanjut KR</h2><p class="sub">Tersimpan di sheet Kunjungan Rumah dan dihitung di rekap tab "Kunjungan Rumah".</p>
      <dl class="kv mt12"><dt>NIK</dt><dd class="nik">${p.nik}</dd><dt>Tanggal lahir</dt><dd>${new Date(p.lahir).toLocaleDateString('id-ID')}</dd><dt>Alamat</dt><dd>${p.alamat||'–'}</dd><dt><label for="kv_hp">No HP / WA</label></dt><dd><input class="inp" id="kv_hp" placeholder="08…" inputmode="tel" value="${esc(F.hp)}"></dd></dl>
      <div class="alert mt16">${ic('phone')}<div>Bila ditemukan <b>tanda bahaya</b> atau dicentang <b>Lapor nakes</b>, warga otomatis masuk daftar rujukan bidan desa.</div></div>
    </div>
   </div>
   <div class="savebar"><a href="#warga/${p.id}" class="btn hide-m">Batal</a><button class="btn p" data-act="savekv" data-id="${p.id}">${ic('check')}${kid?'Simpan perubahan':'Simpan kunjungan'}</button></div>`;
}
/** Teks tanda bahaya yang tersimpan → kunci centangnya. */
const KIA_KEYS = (teks,list) => list.filter(([k,l])=>teks.includes(KIA.lab(k))||teks.includes(l)).map(x=>x[0]);
/** Baca isian formulir kunjungan rumah dari layar. */
function kvBaca(){ const L=(s,k)=>[...document.querySelectorAll(`[data-${s}]:checked`)].map(x=>x.dataset[k||s]);
  return {tgl:$('#kv_tgl').value,kader:$('#kv_kader').value.replace(/\s+/g,' ').trim(),bertemu:S.kvf.bertemu,n:Object.fromEntries(KV_KAT.map(([i])=>[i,$('#kvn_'+i).value.trim()])),masalah:L('kvm'),bahaya:L('kv'),tindak:L('kvt'),uraian:$('#ms').value,ket:$('#tl').value,hp:$('#kv_hp').value}; }
/** Baris riwayat kunjungan dengan tombol ubah & hapus (tampil bila server sudah versi baru). */
function kvLi(k,p,nama){ const bisa=S._boot?.fitur>=2&&S.role!=='admin'&&p;
  return `<div class="li"><div class="av" style="border-radius:12px">${ic('visit')}</div><div class="grow">${nama?`<a href="#warga/${k.wargaId}" class="nm" style="display:block">${p?p.nama:'Warga tidak aktif'}</a>`:''}<div class="${nama?'meta':'nm'}">${fmtD(new Date(k.tanggal))} ${k.tanggal.slice(0,4)}${k.bertemu?` · bertemu ${esc(k.bertemu)}`:''}</div><div class="meta">${k.kader?`Kader: ${esc(k.kader)} · `:''}${esc([k.masalah,k.bahaya,k.uraian].filter(Boolean).join(' · ')||'Tidak ada masalah')}${k.tindak?` · ${esc(k.tindak)}`:''}</div></div>${bisa?`<div class="racts"><a class="ibx" href="#kv/${p.id}/${k.id}" aria-label="Ubah kunjungan ${fmtD(new Date(k.tanggal))}" title="Ubah">${ic('edit')}</a><button class="ibx del" data-act="kvdel" data-id="${p.id}" data-kid="${k.id}" data-t="${k.tanggal}" aria-label="Hapus kunjungan ${fmtD(new Date(k.tanggal))}" title="Hapus">${ic('trash')}</button></div>`:''}</div>`; }
const rkTabs = () => `<div class="tabs">${Object.entries(TABS).map(([k,t])=>`<button data-tab="${k}" class="${S.tab===k?'on':''}">${t.label}</button>`).join('')}${[['imun','Imunisasi'],['pmt','PMT'],['hasil','Hasil Posyandu'],['sigizi','Ekspor SIGIZI']].map(([k,l])=>`<button data-tab="${k}" class="${S.tab===k?'on':''}">${l}</button>`).join('')}</div>`;
/* ---------- rekap imunisasi per antigen ---------- */
function imunData(){ const key='im:'+RY()+':'+sgPos(); return [key, D.im?.[key]]; }
function imunRows(){
  const [,R]=imunData(); if(!R) return null;
  const M=R.months, ym=S.rm, z=()=>({L:0,P:0});
  const cur=k=>M[ym]?.[k]||z(), cum=k=>Object.keys(M).filter(x=>x<=ym).reduce((o,x)=>{ const c=M[x][k]; if(c){ o.L+=c.L; o.P+=c.P; } return o; },z());
  return {ant:R.antigen.map(([k,a])=>({k,a,c:cur(k),t:cum(k)})), anak:{c:cur('_anak'),t:Object.keys(M).filter(x=>x<=ym).sort().reduce((o,x)=>M[x]._anakKum||o,z())}, idl:{c:cur('_idl'),t:cum('_idl')}};
}
function pRekapImun(){
  if(!needRY()) return loadingHtml();
  const pos=sgPos(), [key]=imunData();
  if(!need(key,async()=>{ D.im=D.im||{}; D.im[key]=await api('rekapImun',{tahun:RY(),pos}); })) return loadingHtml('Menyusun rekap imunisasi…');
  const X=imunRows(), n=o=>o.L+o.P, cell=o=>`<td>${fmt(o.L)}</td><td>${fmt(o.P)}</td><td><b>${fmt(n(o))}</b></td>`;
  const awal=ymLabel(RY()+'-01').replace(/ \d{4}$/,''), akhir=ymLabel(S.rm).replace(/ \d{4}$/,'');
  return `<div class="ph"><div><h1>Rekap bulanan</h1><div class="sub">Imunisasi bayi & baduta per antigen (Buku KIA 2024) · ${ymLabel(S.rm)}</div></div>
    <div class="row wrap" style="gap:8px">${monthSel()}${S.role!=='kader'?`<select class="inp" id="pos" style="width:auto"><option>Semua</option>${(S.role==='bidan'?BIDAN_POS:POSN).map(p=>`<option ${S.pos===p?'selected':''}>${p}</option>`).join('')}</select>`:''}
    <button class="btn" data-act="csv">${ic('download')}Unduh CSV</button></div></div>
   ${rkTabs()}
   <div class="grid g3"><div class="card kpi"><div class="l">Balita diimunisasi</div><div class="v">${fmt(n(X.anak.c))}</div><div class="s muted">${akhir} · kumulatif ${fmt(n(X.anak.t))}</div></div>
    <div class="card kpi"><div class="l">Imunisasi dasar lengkap (IDL)</div><div class="v">${fmt(n(X.idl.c))}</div><div class="s muted">${akhir} · kumulatif ${fmt(n(X.idl.t))}</div></div>
    <div class="card kpi"><div class="l">Dosis diberikan</div><div class="v">${fmt(X.ant.reduce((s,a)=>s+n(a.c),0))}</div><div class="s muted">${akhir} · kumulatif ${fmt(X.ant.reduce((s,a)=>s+n(a.t),0))}</div></div></div>
   <div class="card mt16" style="padding:0;overflow:hidden"><div class="tblw" style="border:0;border-radius:0"><table>
    <thead><tr><th rowspan="2" style="text-align:left">Antigen</th><th rowspan="2">Umur</th><th colspan="3">${akhir}</th><th colspan="3">Kumulatif ${awal}–${akhir}</th></tr><tr><th>L</th><th>P</th><th>Jml</th><th>L</th><th>P</th><th>Jml</th></tr></thead>
    <tbody>${X.ant.map(a=>`<tr><td style="text-align:left">${esc(a.k)}${IMUN_OPSI.includes(a.k)?' <span class="muted" style="font-size:12px">(daerah endemis)</span>':''}</td><td>${a.a} bln</td>${cell(a.c)}${cell(a.t)}</tr>`).join('')}
     <tr class="tot"><td style="text-align:left"><b>Balita diimunisasi</b></td><td></td>${cell(X.anak.c)}${cell(X.anak.t)}</tr>
     <tr class="tot"><td style="text-align:left"><b>Imunisasi dasar lengkap</b></td><td></td>${cell(X.idl.c)}${cell(X.idl.t)}</tr></tbody></table></div></div>
   <p class="muted" style="font-size:12.5px">Dihitung dari antigen yang dicentang <b>Hari ini</b> di form pemeriksaan balita. Imunisasi yang hanya dicatat dari Buku KIA (diberikan sebelumnya) tidak dihitung ulang. Balita diimunisasi dihitung per anak, bukan per antigen. IDL = ${IDL.join(', ')}.</p>`;
}
/* ---------- ekspor SIGIZI ---------- */
const SG_HEAD=['No','NIK','nama_anak','TANGGALUKUR','BERAT','TINGGI','LILA','lingkar_kepala','CARAUKUR','vita','asi_bulan_0','asi_bulan_1','asi_bulan_2','asi_bulan_3','asi_bulan_4','asi_bulan_5','asi_bulan_6','kelas_ibu_balita','mbg'];
const sgNum = v => v===''||v==null?'':String(v).replace(',','.');
const sgRow = (r,i) => [`${i+1}.`,r.nik,r.nama,r.tanggal,sgNum(r.bb),sgNum(r.tb),sgNum(r.lila),sgNum(r.lk),r.cara,r.vita,...r.asi,r.kelas,r.mbg].map(x=>String(x??''));
function sgPos(){ return S.role==='kader'?MY_POS:(S.pos||'Semua'); }
function pSigizi(){
  if(!needRY()) return loadingHtml();
  const pos=sgPos(), key='sg:'+S.rm+':'+pos;
  if(!need(key,async()=>{ D.sg=D.sg||{}; D.sg[key]=await api('sigizi',{bulan:S.rm,pos}); })) return loadingHtml('Menyusun data SIGIZI…');
  const R=D.sg[key].rows, SAL=D.sg[key].salah||[], kosong=k=>R.filter(r=>!r[k]).length;
  const miss=[['TINGGI','tb'],['LILA','lila'],['lingkar_kepala','lk'],['kelas_ibu_balita','kelas'],['mbg','mbg']].map(([l,k])=>[l,kosong(k)]).filter(x=>x[1]);
  return `<div class="ph"><div><h1>Rekap bulanan</h1><div class="sub">Ekspor pengukuran balita ke template impor SIGIZI · ${ymLabel(S.rm)}</div></div>
    <div class="row wrap" style="gap:8px">${monthSel()}${S.role!=='kader'?`<select class="inp" id="pos" style="width:auto"><option>Semua</option>${(S.role==='bidan'?BIDAN_POS:POSN).map(p=>`<option ${S.pos===p?'selected':''}>${p}</option>`).join('')}</select>`:''}
    <button class="btn p" data-act="sgdl" ${R.length?'':'disabled'}>${ic('download')}Unduh file SIGIZI (.xlsx)</button></div></div>
   ${rkTabs()}
   <div class="grid g4"><div class="card kpi"><div class="l">Balita ditimbang</div><div class="v">${fmt(R.length)}</div><div class="s muted">${pos==='Semua'?(S.role==='bidan'?'Posyandu binaan':'seluruh Posyandu'):'Posyandu '+esc(pos)}</div></div>
    <div class="card kpi"><div class="l">Dengan tinggi/panjang</div><div class="v">${fmt(R.length-kosong('tb'))}</div></div>
    <div class="card kpi"><div class="l">Vitamin A</div><div class="v">${fmt(R.filter(r=>r.vita==='Ya').length)}</div></div>
    <div class="card kpi"><div class="l">Menerima MBG</div><div class="v">${fmt(R.filter(r=>r.mbg==='Ya').length)}</div></div></div>
   ${SAL.length?`<div class="alert mt16" style="display:block;background:#FDECEA;color:#8A1F16">${ic('alert')} <b>${SAL.length} pemeriksaan tidak ikut diekspor</b> karena tanggal ukur lebih awal dari tanggal lahir atau umur sudah 6 tahun (periksa tanggal lahir atau tanggal ukur): ${SAL.slice(0,8).map(x=>`${esc(x.nama)} (${esc(x.pos)}, lahir ${esc(x.lahir)}, ukur ${esc(x.tanggal)})`).join(' · ')}${SAL.length>8?' …':''}</div>`:''}
   <div class="alert mt16" style="display:block">${ic('file')} File berisi sheet <b>${BLN_FULL[+S.rm.slice(5)-1]}</b> dengan ${SG_HEAD.length} kolom persis seperti template SIGIZI, satu baris per balita yang diperiksa di ${ymLabel(S.rm)}. Semua sel berformat teks. Tanggal ditulis <b>tahun-bulan-tanggal</b> (contoh ${R[0]?.tanggal||NOW_ISO}); ASI bulan 0–5 diambil dari riwayat pemeriksaan, kosong bila tidak ada pemeriksaan di umur itu.
    ${miss.length?`<div class="mt8 muted" style="font-size:13px">Kolom yang masih kosong: ${miss.map(([l,n])=>`${l} ${n} balita`).join(' · ')}.</div>`:''}</div>
   <div class="card mt16" style="padding:0;overflow:hidden"><div class="tblw" style="border:0;border-radius:0"><table><thead><tr>${S.role!=='kader'&&pos==='Semua'?'<th>Posyandu</th>':''}${SG_HEAD.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
   <tbody>${R.length?R.map((r,i)=>`<tr>${S.role!=='kader'&&pos==='Semua'?`<td>${esc(r.pos)}</td>`:''}${sgRow(r,i).map((v,j)=>`<td ${j===2?'style="text-align:left"':''}>${j===1?esc(maskNik(v)):esc(v)}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${SG_HEAD.length+1}" style="text-align:left"><span class="muted">Belum ada pemeriksaan balita di ${ymLabel(S.rm)}.</span></td></tr>`}</tbody></table></div></div>
   <p class="muted" style="font-size:12.5px">NIK disamarkan di layar; di file unduhan ditulis lengkap 16 digit untuk diimpor.</p>`;
}
async function downloadSigizi(btn){
  const pos=sgPos(), R=D.sg?.['sg:'+S.rm+':'+pos]?.rows||[]; if(!R.length) return;
  await busy(btn,loadXLSX());
  const aoa=[SG_HEAD,...R.map(sgRow)], ws=XLSX.utils.aoa_to_sheet(aoa);
  Object.keys(ws).forEach(k=>{ if(k[0]!=='!'){ ws[k].t='s'; ws[k].z='@'; } }); // semua teks, seperti template
  ws['!cols']=[5,22,34,15,15,15,15,18,13,7,11,11,11,11,11,11,11,16,7].map(w=>({wch:w}));
  const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,BLN_FULL[+S.rm.slice(5)-1]); // nama sheet = nama bulan
  XLSX.writeFile(wb,`sigizi_${(pos==='Semua'?'semua':pos).replace(/\W+/g,'_')}_${S.rm}.xlsx`);
  toast(`${R.length} baris diunduh untuk impor SIGIZI`);
}
/* ---------- rekap ---------- */
const TABS = {
 balita:{label:'Bayi & Balita',groups:[['Sasaran',['Sasaran','Datang','Tidak datang']],['Ceklis perkembangan',['Lengkap','Tdk lengkap']],['BB/U · tren',['Naik (N)','Tdk naik/BGM']],['BB/U · status',['Gizi baik','Bermasalah']],['PB/TB/U',['Normal','Pendek/Tinggi']],['BB/PB atau BB/TB',['Gizi baik','Bermasalah']],['Lingkar kepala',['Normal','Tdk normal']],['LiLA',['Normal','Kurang/Buruk']],['TBC',['Bergejala']],['Mendapat',['ASI eks','MP-ASI','Imunisasi','Vit A','Obat cacing','PMT lokal']],['Edukasi',['Jml']],['Sakit',['Jml']],['Rujuk',['Jml']]],
   kpi:[[1,'Datang',0,''],[6,'Tidak naik / BGM',1,'bad'],[10,'Pendek / tinggi',1,'bad'],[12,'BB/TB bermasalah',1,'warn']]},
 bumil:{label:'Ibu Hamil',groups:[['Sasaran',['Sasaran','Datang','Tidak datang']],['Berat badan',['Hijau','Merah']],['LiLA',['≥23,5','KEK']],['Tekanan darah',['<140/90','≥140/90']],['TBC',['Bergejala']],['TTD',['Ya','Tidak']],['PMT Bumil KEK',['Dapat','Tiap hari','Tidak']],['Kelas Bumil',['Ya','Tidak']],['Edukasi',['Jml']],['Rujuk',['Jml']]],
   kpi:[[1,'Datang',0,''],[6,'LiLA KEK',1,'bad'],[8,'Tensi ≥140/90',1,'bad'],[10,'Mendapat TTD',1,'ok']]},
 usek:{label:'Usia Sekolah & Remaja',groups:[['Sasaran',['Sasaran','Datang','Tidak datang']],['IMT/U',['Sgt kurus','Kurus','Normal','Gemuk','Obesitas']],['Tekanan darah',['Rendah','Normal','Tinggi']],['Gula darah',['Rendah','Normal','Tinggi']],['Remaja putri',['Anemia','Tdk anemia']],['TBC',['Bergejala']],['Edukasi',['Jml']],['Rujuk',['Jml']]],
   kpi:[[1,'Datang',0,''],[4,'Kurus',1,'warn'],[7,'Obesitas',1,'bad'],[14,'Anemia',1,'bad']]},
 uspro:{label:'Usia Produktif',groups:[['Sasaran',['Sasaran','Datang','Tidak datang']],['IMT',['Sgt kurus','Kurus','Normal','Gemuk','Obesitas']],['Lingkar perut',['L >90','P >80']],['Tekanan darah',['Rendah','Normal','Tinggi']],['Gula darah',['Rendah','Normal','Tinggi']],['Skrining jiwa',['Tdk semua','Salah satu Ya']],['PUMA',['<6','>6']],['Edukasi',['Jml']],['Rujuk',['Jml']]],
   kpi:[[1,'Datang',0,''],[12,'Tensi tinggi',1,'bad'],[15,'Gula darah tinggi',1,'bad'],[7,'Obesitas',1,'warn']]},
 lansia:{label:'Lansia',groups:[['Sasaran',['Sasaran','Datang','Tidak datang']],['IMT',['Sgt kurus','Kurus','Normal','Gemuk','Obesitas']],['Lingkar perut',['L >90','P >80']],['Tekanan darah',['Rendah','Normal','Tinggi']],['Gula darah',['Rendah','Normal','Tinggi']],['Skrining jiwa',['Tdk semua','Salah satu Ya']],['PUMA',['<6','>6']],['AKS',['A·M','B·R','B·S','C·B','C·T']],['SKILAS Kognitif',['Ya','Tdk']],['Gerak',['Ya','Tdk']],['Malnutrisi',['Ya','Tdk']],['Pendengaran',['Ya','Tdk']],['Penglihatan',['Ya','Tdk']],['Depresi',['Ya','Tdk']],['Edukasi',['Jml']],['Rujuk',['Jml']]],
   kpi:[[1,'Datang',0,''],[12,'Tensi tinggi',1,'bad'],[15,'Gula darah tinggi',1,'bad'],[7,'Obesitas',1,'warn']]},
 kr:{label:'Kunjungan Rumah',groups:[['Keluarga',['Sasaran KR','Dikunjungi']],['Sasaran dikunjungi',['Bumil','Nifas','Balita/Apras','Remaja','Produktif','Lansia']],['Masalah ibu & anak',['Tdk akses','Tanda bahaya']],['Masalah remaja–lansia',['Tdk akses','TBC','Tdk minum obat']],['Tindak lanjut',['Edukasi','Lapor nakes']]],
   kpi:[[1,'Keluarga dikunjungi',0,''],[9,'Tanda bahaya',null,'bad'],[11,'Bergejala TBC',null,'bad'],[13,'Edukasi',null,'ok']]},
};
function rows(){ let r=monthRows(S.tab); if(S.role==='kader') r=r.filter(x=>x.p===MY_POS); else if(S.role==='bidan'&&S.pos==='Semua') r=r.filter(x=>BIDAN_POS.includes(x.p)); else if(S.pos!=='Semua') r=r.filter(x=>x.p===S.pos); return r; }
function sumCol(rs,i){ return rs.reduce((a,r)=>a+(typeof r.v[i]==='number'?r.v[i]:0),0); }
function isAnom(r,i){ const v=r.v[i]; if(typeof v==='string') return `Isian bukan angka: "${v.slice(1)}"`; if(S.tab!=='kr'&&i>0&&typeof v==='number'&&typeof r.v[0]==='number'&&v>r.v[0]) return `Melebihi jumlah sasaran (${r.v[0]})`; return ''; }
const RY = () => S.ry||YEAR, RD = () => RY()===YEAR?D.rekap:D.rekapY[RY()];
function needRY(){ // rekap tahun terpilih sudah dimuat? sekaligus memastikan bulan terpilih ada di tahun itu
  if(!need('rekap',loadRekap)) return false;
  if(RY()!==YEAR&&!need('rekapY:'+RY(),async()=>{ D.rekapY[RY()]=await api('rekapTahun',{year:RY()}); })) return false;
  const ks=Object.keys(RD().months||{}); if(!S.rm||!RD().months[S.rm]) S.rm=ks.includes(YM_NOW)?YM_NOW:ks[ks.length-1]; return true; }
const yearSel = () => `<select class="inp" id="ry" style="width:auto" aria-label="Tahun rekap">${(D.rekap?.years||[String(YEAR)]).map(y=>`<option value="${esc(y)}" ${+y===RY()?'selected':''}>${esc(y)}</option>`).join('')}</select>`;
const monthRows = tab => { const M=RD()?.months?.[S.rm]; return M?M[tab].map(r=>({...r,m:ymLabel(S.rm)})):[]; };
const monthSel = () => yearSel()+`<select class="inp" id="rm" style="width:auto" aria-label="Bulan rekap">${Object.keys(RD()?.months||{}).reverse().map(ym=>`<option value="${ym}" ${S.rm===ym?'selected':''}>${ymLabel(ym).replace(/ \d{4}$/,"")}</option>`).join('')}</select>`;
function pRekap(){
  if(!needRY()) return loadingHtml('Menghitung rekap…');
  const T=TABS[S.tab], rs=rows(), all=monthRows(S.tab);
  const anoms=0;
  const kp=T.kpi.map(([i,l,den,t])=>{const v=sumCol(rs,i), d=den===0?sumCol(rs,0):den===1?sumCol(rs,1):null; return `<div class="card kpi ${t}"><div class="l">${l}</div><div class="v">${fmt(v)}</div><div class="s muted">${d!=null?`${pct(v,d)}% dari ${den===0?'sasaran':'yang datang'} (${fmt(d)})`:'&nbsp;'}</div></div>`}).join('');
  const att = S.role==='admin'&&S.tab!=='kr' ? `<div class="card mt16"><div class="ch"><h2>Kehadiran per Posyandu</h2><div class="legend"><span><i style="background:var(--pri)"></i>≥ 70%</span><span><i style="background:#E0A33B"></i>40–69%</span><span><i style="background:#E06B5B"></i>&lt; 40%</span></div></div>
     <div class="grid g2" style="gap:2px 32px">${[...all].filter(r=>r.v[0]).sort((a,b)=>pct(b.v[1],b.v[0])-pct(a.v[1],a.v[0])).map(r=>{const q=pct(r.v[1],r.v[0]);return `<div class="hbar"><span style="font-weight:600">${r.p}</span><div class="bar"><i style="width:${Math.min(q,100)}%;background:${q>=70?'var(--pri)':q>=40?'#E0A33B':'#E06B5B'}"></i></div><span style="text-align:right;font-weight:700">${q}%</span></div>`}).join('')}</div></div>`:'';
  let ci=0;
  const head1=`<tr><th rowspan="2">Posyandu</th>${T.groups.map(([g,c])=>`<th class="g" colspan="${c.length}">${g}</th>`).join('')}</tr>`;
  const head2=`<tr>${T.groups.flatMap(([,c])=>c).map(c=>`<th>${c}</th>`).join('')}</tr>`;
  const body=rs.map(r=>`<tr><td>${r.p}</td>${r.v.map((v,i)=>{const a=isAnom(r,i);return `<td class="${a?'anom':v===0?'z':''}" ${a?`title="${a}"`:''}>${v==null?'':typeof v==='string'?v.slice(1):fmt(v)}</td>`}).join('')}</tr>`).join('');
  const tot=rs.length>1&&rs[0]?`<tr class="tot"><td>JUMLAH</td>${rs[0].v.map((_,i)=>`<td>${fmt(sumCol(rs,i))}</td>`).join('')}</tr>`:'';
  return `<div class="ph"><div><h1>Rekap bulanan</h1><div class="sub">${S.role==='kader'?`Posyandu ${MY_POS}`:S.role==='bidan'?`Posyandu binaan: ${BIDAN_POS.join(', ')}`:`Posyandu wilayah ${esc(D.puskesmas)}`} · dihitung otomatis dari data per warga${S.rm===YM_NOW?' · bulan berjalan (sementara)':''}</div></div>
    <div class="row wrap" style="gap:8px">${monthSel()}
    ${S.role!=='kader'?`<select class="inp" id="pos" style="width:auto"><option>Semua</option>${(S.role==='bidan'?BIDAN_POS:POSN).map(p=>`<option ${S.pos===p?'selected':''}>${p}</option>`).join('')}</select>`:''}
    <button class="btn p" data-act="csv">${ic('download')}Unduh format rekap</button></div></div>
   ${rkTabs()}
   <div class="grid g4">${kp}</div>
   ${anoms?`<div class="alert mt16">${ic('alert')}<div><b>${anoms} isian perlu dicek</b> di data November (sel kuning). Pada sistem baru, angka rekap dihitung dari data per warga sehingga kesalahan seperti ini tidak terjadi.</div></div>`:''}
   ${att}
   <div class="card mt16" style="padding:0;overflow:hidden"><div class="tblw" style="border:0;border-radius:0"><table><thead>${head1}${head2}</thead><tbody>${body}${tot}</tbody></table></div></div>`;
}
function pRekapPMT(){
  if(!needRY()||!need('pmt',loadPmt)) return loadingHtml();
  if(RY()!==YEAR&&!need('pmtY:'+RY(),async()=>{ D.pmtY[RY()]=await api('listPmt',{from:RY()+'-01'}); })) return loadingHtml();
  const PM=RY()===YEAR?D.pmt:D.pmtY[RY()];
  const scope=S.role==='kader'?[MY_POS]:S.role==='bidan'?BIDAN_POS:(S.pos!=='Semua'?[S.pos]:POSN);
  const rs=scope.map(p=>PM.find(r=>r.pos===p&&r.bulan===S.rm)||{pos:p,none:true});
  const ada=rs.filter(r=>!r.none&&r.jenis!=='Tidak ada'), sum=k=>rs.reduce((a,r)=>a+(r[k]||0),0);
  return `<div class="ph"><div><h1>Rekap bulanan</h1><div class="sub">PMT penyuluhan per Posyandu · ${ymLabel(S.rm)}</div></div><div class="row wrap" style="gap:8px">${monthSel()}${S.role==='admin'?`<select class="inp" id="pos" style="width:auto"><option>Semua</option>${POSN.map(p=>`<option ${S.pos===p?'selected':''}>${p}</option>`).join('')}</select>`:''}<button class="btn p" data-act="csv">${ic('download')}Unduh format rekap</button></div></div>
   ${rkTabs()}
   <div class="grid g4"><div class="card kpi"><div class="l">Posyandu memberi PMT</div><div class="v">${ada.length}<span class="muted" style="font-size:15px"> / ${scope.length}</span></div></div>
   <div class="card kpi"><div class="l">Total biaya</div><div class="v">${rp(sum('biaya'))}</div></div><div class="card kpi"><div class="l">Porsi PMT dibuat</div><div class="v">${fmt(sum('porsi'))}</div></div>
   <div class="card kpi ok"><div class="l">Dengan protein hewani</div><div class="v">${ada.filter(r=>/Dengan Protein/i.test(r.jenis)).length}</div></div></div>
   <div class="card mt16" style="padding:0;overflow:hidden"><div class="tblw" style="border:0"><table><thead><tr><th>Posyandu</th><th>Jenis PMT</th><th>Nama PMT</th><th>Biaya</th><th>Jumlah</th><th>Sumber dana</th></tr></thead>
   <tbody>${rs.map(r=>r.none?`<tr><td>${r.pos}</td><td colspan="5" style="text-align:left"><span class="muted">Belum diisi</span></td></tr>`:`<tr><td>${r.pos}</td><td style="text-align:left">${r.jenis==='Tidak ada'?'<span class="muted">Tidak ada</span>':esc(r.jenis)}</td><td style="text-align:left">${esc(r.nama)}</td><td>${rp(r.biaya)}</td><td>${fmt(r.porsi)}</td><td style="text-align:left">${esc(r.sumber)}</td></tr>`).join('')}</tbody></table></div></div>`;
}
/* pilihan bulan tanpa tahun; bulan yang belum tiba tidak bisa dipilih */
const pmBlnOpts = (y,sel) => BLN_FULL.map((n,i)=>{ const m=String(i+1).padStart(2,'0'), fut=`${y}-${m}`>YM_NOW; return `<option value="${m}" ${m===sel&&!fut?'selected':''} ${fut?'disabled':''}>${n}</option>`; }).join('');
async function loadPmt(){ D.pmt=await api('listPmt',{from:ymAdd(YM_NOW,-12)}); }
const PMT_JENIS=['Pangan Lokal Dengan Protein Hewani','Pangan Lokal Tanpa Protein Hewani','Biskuit/Wafer','Tidak ada'];
const PMT_SUMBER=['Swadaya/Mandiri/Kencleng','APBD/Dana Kecamatan','Dana Desa','Lainnya'];
S.pmtEdit=null;
const rp = n => 'Rp'+Number(n||0).toLocaleString('id-ID');
function pPMT(){
  if(!need('pmt',loadPmt)) return loadingHtml();
  const mine=D.pmt.filter(r=>r.pos===MY_POS).sort((a,b)=>b.bulan.localeCompare(a.bulan));
  const e=S.pmtEdit?mine.find(r=>r.id===S.pmtEdit):null, cur=e||{bulan:YM_NOW,jenis:PMT_JENIS[0],nama:'',biaya:'',porsi:'',sumber:PMT_SUMBER[0]};
  const opt=(list,v)=>list.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('');
  return `<div class="ph"><div><h1>PMT penyuluhan</h1><div class="sub">Satu isian per Posyandu per bulan · ${MY_POS}</div></div></div>
   <div class="grid g2" style="align-items:start"><div class="card" id="pmtcard">
     ${e?`<div class="alert info" style="margin-bottom:6px">${ic('edit')}<div>Mengubah data PMT <b>${ymLabel(e.bulan)}</b>. Simpan perubahan atau batalkan.</div></div>`:''}
     <div class="field"><label for="pm_bl">Bulan</label><div class="row" style="grid-column:1/-1;gap:8px"><select id="pm_bl" class="inp" style="flex:1" aria-label="Bulan">${pmBlnOpts(+cur.bulan.slice(0,4),cur.bulan.slice(5))}</select><select id="pm_th" class="inp" style="width:auto" aria-label="Tahun">${[...new Set([YEAR,YEAR-1,+cur.bulan.slice(0,4)])].sort((a,b)=>b-a).map(y=>`<option ${y===+cur.bulan.slice(0,4)?'selected':''}>${y}</option>`).join('')}</select></div></div>
     <div class="field"><label for="pm_jenis">Jenis PMT</label><select id="pm_jenis" class="inp" style="grid-column:1/-1">${opt(PMT_JENIS,cur.jenis)}</select></div>
     <div class="field"><label for="pm_nama">Nama PMT</label><input id="pm_nama" class="inp" style="grid-column:1/-1" placeholder="Contoh: Nugget ayam + sayuran" value="${esc(cur.nama)}"></div>
     <div class="field"><label for="pm_biaya">Total biaya</label><div class="num"><span style="padding:0 0 0 12px">Rp</span><input id="pm_biaya" type="number" inputmode="numeric" min="0" placeholder="0" style="width:130px" value="${cur.biaya}"></div></div>
     <div class="field"><label for="pm_porsi">Jumlah PMT dibuat</label><div class="num"><input id="pm_porsi" type="number" inputmode="numeric" min="0" placeholder="0" value="${cur.porsi}"><span>porsi</span></div></div>
     <div class="field"><label for="pm_sumber">Sumber pembiayaan</label><select id="pm_sumber" class="inp" style="grid-column:1/-1">${opt(PMT_SUMBER,cur.sumber)}</select></div>
     <div class="row mt16" style="justify-content:flex-end;gap:8px">${e?`<button class="btn" data-act="pmtcancel">Batal</button>`:''}<button class="btn p" data-act="savepmt">${ic('check')}${e?'Simpan perubahan':'Simpan PMT'}</button></div>
   </div>
   <div class="card"><h2>Riwayat PMT ${MY_POS}</h2><div class="list mt8">${mine.map(r=>`<div class="li"><div class="av" style="border-radius:12px">${ic('food')}</div><div class="grow"><div class="nm">${esc(r.nama)||'<span class="muted">Tanpa nama</span>'}</div><div class="meta">${ymLabel(r.bulan)} · ${esc(r.jenis)} · ${esc(r.sumber)}</div></div><span class="chip">${rp(r.biaya)} · ${r.porsi||0} porsi</span><div class="racts"><button class="ibx" data-act="pmtedit" data-id="${r.id}" aria-label="Edit PMT ${ymLabel(r.bulan)}" title="Edit">${ic('edit')}</button><button class="ibx del" data-act="pmtdel" data-id="${r.id}" aria-label="Hapus PMT ${ymLabel(r.bulan)}" title="Hapus">${ic('trash')}</button></div></div>`).join('')||'<div class="muted">Belum ada data PMT.</div>'}</div></div></div>`;
}
function pBerandaAdmin(){
  if(!need('rekap',loadRekap)) return loadingHtml('Menghitung ringkasan wilayah…');
  const M=D.rekap.months[YM_NOW]||{}, R=k=>M[k]||[], sc=(k,i)=>sumCol(R(k),i);
  const status=POSN.map(p=>({p,s:statusOf(p)})), done=status.filter(x=>x.s==='done').length, N=POSN.length||1;
  return `<div class="ph"><div><div class="eyebrow">${esc(D.puskesmas)} · ${PERIODE}</div><h1 class="mt8">Ringkasan wilayah</h1><div class="sub">${POSN.length} Posyandu · angka bulan berjalan bersifat sementara</div></div><a href="#rekap" class="btn p hide-d">${ic('chart')}Buka rekap lengkap</a></div>
   <div class="grid g4">${['balita','bumil','uspro','lansia'].map(k=>{const s=sc(k,0),d=sc(k,1);return `<div class="card kpi g-${k}"><div class="row"><div class="ring" style="--p:${pct(d,s)}"><span>${pct(d,s)}%</span></div><div><div class="l">${GROUPS[k].label}</div><div style="font-size:20px;font-weight:800">${fmt(d)}<span class="muted" style="font-size:13px;font-weight:600"> / ${fmt(s)}</span></div></div></div></div>`}).join('')}</div>
   ${dashHtml()}
   <div class="grid split14 mt16" style="align-items:start" id="adm">
    <div class="card"><div class="ch"><div><h2>Kelengkapan input ${PERIODE}</h2><div class="sub">${done} dari ${POSN.length} Posyandu sudah lengkap (pemeriksaan + PMT)</div></div><div class="legend"><span><i style="background:var(--ok)"></i>Lengkap</span><span><i style="background:var(--warn)"></i>Sebagian</span><span><i style="background:var(--bad)"></i>Belum</span></div></div>
      <div class="gwrap"><div>${gauge(pct(done,N),'Posyandu input lengkap')}</div><div class="tiles">${status.map(x=>`<div class="tile ${x.s}"><div class="n">${x.p}</div><div class="s"><span class="dot"></span>${x.s==='done'?'Lengkap':x.s==='part'?'Sebagian':'Belum input'}</div></div>`).join('')}</div></div></div>
    <div class="card"><div class="ch"><h2>Temuan ${PERIODE.split(' ')[0]}</h2><span class="muted" style="font-size:13px">se-wilayah</span></div>
      ${[['Balita tidak naik / BGM',sc('balita',6),sc('balita',1),'bad'],['Balita pendek / tinggi',sc('balita',10),sc('balita',1),'bad'],['Ibu hamil KEK',sc('bumil',6),sc('bumil',1),'bad'],['Usia produktif tensi tinggi',sc('uspro',12),sc('uspro',1),'warn'],['Lansia tensi tinggi',sc('lansia',12),sc('lansia',1),'warn'],['Remaja putri anemia',sc('usek',14),sc('usek',1),'warn']]
        .map(([l,v,d,t])=>`<div class="resrow"><div class="grow"><div style="font-weight:600">${l}</div><div class="bar mt8"><i style="width:${Math.min(pct(v,d)*2,100)}%;background:var(--${t})"></i></div></div><div style="text-align:right;min-width:70px"><div style="font-weight:800">${fmt(v)}</div><div class="muted" style="font-size:12px">${pct(v,d)}% hadir</div></div></div>`).join('')}
    </div></div>`;
}
function pWargaAdmin(){
  const c=D.counts||{}, im=S.imp;
  return `<div class="ph"><div><h1>Data warga</h1><div class="sub">Master data sasaran untuk ${POSN.length} Posyandu</div></div><div class="row wrap" style="gap:8px"><button class="btn" data-act="newwarga">${ic('plus')}Warga baru</button></div></div>
   <div class="grid g5">${[['balita',c.balita],['bumil',c.bumil],['usek',c.usek],['uspro',c.uspro],['lansia',c.lansia]].map(([k,n])=>`<div class="card kpi kpic g-${k}"><div class="kic" aria-hidden="true">${ic('g_'+k)}</div><div class="l">${GROUPS[k].label}</div><div class="v" style="color:var(--gc)">${fmt(n||0)}</div><div class="s muted">sasaran terdaftar</div></div>`).join('')}</div>
   <div class="card mt16"><div class="ch"><h2>Daftar warga</h2>${D.aw?.res?`<span class="muted" style="font-size:13px">${fmt(D.aw.res.total)} warga</span>`:''}</div>
     <div class="row wrap" style="gap:8px">${searchBox('aq',S.aw.q,'NIK atau nama…').replace('class="search"','class="search grow" style="margin:0;min-width:220px"')}
     <select class="inp" id="apos" style="width:auto" aria-label="Posyandu"><option value="">Semua Posyandu</option>${POSN.map(p=>`<option ${S.aw.pos===p?'selected':''}>${p}</option>`).join('')}</select>
     <select class="inp" id="adesa" style="width:auto" aria-label="Desa"><option value="">Semua desa</option>${(D.aw?.res?.desa||[]).map(d=>`<option ${S.aw.desa===d?'selected':''}>${esc(d)}</option>`).join('')}</select>
     ${kelSel('akel',S.aw.kel)}${inputSel('ainput',S.aw.input)}</div>
     <div id="awlist">${awList()}</div></div>
   <div class="card mt16"><h2>Impor dari Excel / CSV</h2><p class="sub">Kolom: NIK · No KK · Nama · Tgl Lahir · Jenis Kelamin · Alamat · RT/RW · Desa · Posyandu · No HP · Nama Orang Tua · NIK Ibu · Gakin · Buku KIA. NIK yang sudah ada akan diperbarui.</p><p class="sub mt8">Pengukuran awal (semua opsional, boleh diisi sebagian): Tgl Ukur · BB · TB/PB · LiLA · Lingkar Kepala · Lingkar Perut · Tekanan Darah · Gula Darah · Hb · BB Lahir · PB Lahir. Muncul di riwayat sebagai pembanding dan tidak menambah rekap kedatangan. Bila Tgl Ukur kosong, dianggap diukur akhir bulan lalu.</p>
     <div class="tplbox mt12"><div class="tpi">${ic('file')}</div><div class="grow"><div style="font-weight:600">template_impor_warga.xlsx</div><div class="muted" style="font-size:13px">Kolom sudah urut, ada petunjuk, pilihan L/P dan daftar Posyandu, NIK diformat teks agar tidak berubah</div></div><a class="btn sm" href="template_impor_warga.xlsx" download>${ic('download')}Unduh template</a></div>
     <label class="drop mt12" style="display:block;cursor:pointer">${ic('upload')}<div style="font-weight:700;margin-top:6px">Tarik file ke sini atau <u>pilih file</u></div><div class="muted" style="font-size:13px">.xlsx atau .csv, maksimal 20.000 baris</div><input type="file" id="impf" accept=".xlsx,.xls,.csv" hidden></label>
     ${im?impHtml(im):''}</div>`;
}
/* daftar warga admin: pencarian, filter & halaman di server (listWarga), 25 baris per permintaan */
function awParams(){ const a=S.aw; return {q:a.q,pos:a.pos,desa:a.desa,kel:a.kel,input:a.input,page:a.page,size:a.size}; }
function awList(){
  const key='aw:'+JSON.stringify(awParams());
  if(!need(key,async()=>{ const r=await api('listWarga',awParams()); D.aw={key,res:r}; S.aw.page=r.page; })) return `<div class="mt12">${loadingHtml('Memuat daftar warga…')}</div>`;
  const r=D.aw.res, rows=r.rows; // ringkas {id,nama,jk,kel}; data lengkap diambil saat dibuka/diubah (fullW)
  return `<div class="list mt12">${rows.map(p=>wargaRow(p)).join('')||'<div class="muted" style="padding:24px;text-align:center">Tidak ada warga yang cocok.</div>'}</div>${pager({rows,total:r.total,page:r.page,pages:r.pages,size:r.size},'aw')}`;
}
function impHtml(im){
  if(im.busy) return `<div class="mt16">${loadingHtml(im.busy)}</div>`;
  const ok=im.rows.filter(r=>r.st[0]!=='bad'), bad=im.rows.length-ok.length, upd=ok.filter(r=>r.st[0]==='warn').length;
  const show=[...im.rows.filter(r=>r.st[0]==='bad'),...im.rows.filter(r=>r.st[0]!=='bad')].slice(0,100);
  return `<div class="row between mt24 wrap" style="gap:8px"><div><h3>Pratinjau: ${esc(im.name)}</h3><div class="sub">${fmt(im.rows.length)} baris · ${fmt(ok.length)} valid${upd?` · ${fmt(upd)} sudah ada (diperbarui)`:''} · ${fmt(bad)} perlu diperbaiki</div></div>${im.result?'':`<button class="btn p" data-act="impor" ${ok.length?'':'disabled'}>${ic('check')}Impor ${fmt(ok.length)} warga</button>`}</div>
   ${im.result?`<div class="alert info mt12">${ic('check')}<div><b>Selesai.</b> ${fmt(im.result.added)} warga baru, ${fmt(im.result.updated)} diperbarui${im.result.errors.length?`, ${im.result.errors.length} ditolak server: ${im.result.errors.slice(0,5).map(e=>`baris ${e.i+2} (${esc(e.msg)})`).join('; ')}`:''}.${im.result.ukur?` ${fmt(im.result.ukur)} pengukuran awal tersimpan.`:''}${im.result.lewat?` ${fmt(im.result.lewat)} pengukuran awal dilewati karena bulan itu sudah ada pemeriksaan.`:''}</div></div>`:''}
   <div class="tblw mt12" style="max-height:420px"><table><thead><tr><th>Baris</th><th>NIK</th><th>Nama</th><th>JK</th><th>Tgl lahir</th><th>Posyandu</th><th>Kelompok</th><th>Pengukuran awal</th><th>Status</th></tr></thead><tbody>
   ${show.map(r=>{const g=r.lahir&&/^\d{4}-\d\d-\d\d$/.test(r.lahir)?groupOf({lahir:r.lahir,jk:r.jk}):null;return `<tr><td>${r._i+2}</td><td class="nik">${esc(r.nik)}</td><td style="text-align:left">${esc(r.nama)}</td><td>${esc(r.jk)}</td><td>${esc(r.lahir)||'–'}</td><td style="text-align:left">${esc(r.pos)}</td><td style="text-align:left">${g?`<span class="chip gchip g-${g}">${GROUPS[g].short}</span>`:'–'}</td><td style="text-align:left">${esc([...AWAL.slice(0,7),['td','TD'],...AWAL.slice(7)].filter(a=>r[a[0]]!=null).map(a=>`${a[1]} ${String(r[a[0]]).replace('.',',')}`).join(' · '))||'–'}${r.kira?'<div class="muted" style="font-size:12px">Tgl Ukur kosong, tanggal diperkirakan</div>':''}</td><td style="text-align:left"><span class="chip ${r.st[0]}">${esc(r.st[1])}</span></td></tr>`}).join('')}
   </tbody></table></div>${im.rows.length>100?`<div class="muted mt8" style="font-size:13px">Pratinjau 100 baris pertama (baris bermasalah ditampilkan lebih dulu).</div>`:''}`;
}
function pPengguna(){
  if(!need('users',async()=>{ D.users=await api('listUsers'); })) return loadingHtml();
  const lab=PERAN_LBL;
  return `<div class="ph"><div><h1>Pengguna</h1><div class="sub">Hanya email di daftar ini yang bisa masuk · ${D.users.length} akun</div></div><button class="btn p" data-act="useradd">${ic('plus')}Tambah pengguna</button></div>
   <div class="card" style="padding:8px 16px"><div class="list">${D.users.map((u,i)=>`<div class="li"><div class="av">${esc(u.email[0].toUpperCase())}</div><div class="grow"><div class="nm">${esc(u.nama||u.email)}</div><div class="meta">${esc(u.email)} · ${lab[u.peran]||u.peran} · ${u.peran==='admin'?'Semua Posyandu':esc(u.posyandu.join(', ')||'–')}${u.loginTerakhir?` · masuk ${esc(u.loginTerakhir.slice(0,10))}`:''}</div></div><span class="chip ${u.status==='Aktif'?'ok':'warn'}">${esc(u.status)}</span><div class="racts"><button class="ibx" data-act="useredit" data-i="${i}" title="Ubah" aria-label="Ubah ${esc(u.email)}">${ic('edit')}</button>${u.email===D.user.email?'':`<button class="ibx del" data-act="userdel" data-i="${i}" title="Hapus" aria-label="Hapus ${esc(u.email)}">${ic('trash')}</button>`}</div></div>`).join('')}</div></div>
   <div class="alert info mt16">${ic('alert')}<div>Hak akses: <b>Kader</b> = warga di satu Posyandu, <b>Bidan desa</b> = beberapa Posyandu binaan + tindak lanjut rujukan, <b>Admin</b> = semua data, impor, dan pengguna. Pengguna masuk dengan akun Google sesuai email di sini.</div></div>`;
}
/* ---------- definisi operasional ---------- */
const OK=['ok','Normal'], WN=['warn','Waspada'], BD=['bad','Tidak normal'], IF=['info','Info'];
const DEFOP = {
 balita:{label:'Bayi & Balita',src:'Permenkes No. 2 Tahun 2020 (Standar Antropometri Anak) · KMS & Buku KIA 2024',items:[
  {n:'Naik / Tidak naik (N/T)',in:'BB bulan ini dan BB bulan lalu (kg) · mulai umur 1 bulan',rows:[['Kenaikan ≥ KBM, atau BB naik mengikuti garis pertumbuhan','Naik (N)',OK],['Kenaikan < KBM, BB tetap, atau turun','Tidak naik (T) → rujuk',BD],['Tidak ditimbang bulan lalu','B (baru/tidak ditimbang)',IF],['Bayi < 1 bulan','Dibandingkan dengan BB lahir',IF]]},
  {n:'Kenaikan BB Minimal (KBM)',in:'Dipakai untuk menentukan N/T',head:['Umur','KBM',''],rows:[['1 bulan','800 g'],['2 bulan','900 g'],['3 bulan','800 g'],['4 bulan','600 g'],['5 bulan','500 g'],['6 bulan','400 g'],['7 bulan','L 400 g · P 300 g'],['8–10 bulan','300 g'],['11 bulan','L 300 g · P 200 g'],['12 bulan – 5 tahun','200 g']]},
  {n:'BB/U (berat badan menurut umur)',in:'BB (kg), umur bulan penuh, jenis kelamin',rows:[['< −3 SD','Berat badan sangat kurang',BD],['−3 SD s.d. < −2 SD','Berat badan kurang',BD],['−2 SD s.d. +1 SD','Berat badan normal',OK],['> +1 SD','Risiko berat badan lebih',WN]]},
  {n:'PB/U atau TB/U',in:'PB (berbaring, < 24 bln) atau TB (berdiri) dalam cm',rows:[['< −3 SD','Sangat pendek',BD],['−3 SD s.d. < −2 SD','Pendek (stunted)',BD],['−2 SD s.d. +3 SD','Normal',OK],['> +3 SD','Tinggi',WN]],note:'Bila cara ukur tidak sesuai umur, sistem mengoreksi ±0,7 cm.'},
  {n:'BB/PB atau BB/TB, dan IMT/U 0–60 bulan',in:'BB (kg) dan PB/TB (cm)',rows:[['< −3 SD','Gizi buruk',BD],['−3 SD s.d. < −2 SD','Gizi kurang',BD],['−2 SD s.d. +1 SD','Gizi baik',OK],['> +1 SD s.d. +2 SD','Berisiko gizi lebih',WN],['> +2 SD s.d. +3 SD','Gizi lebih',BD],['> +3 SD','Obesitas',BD]]},
  {n:'LiLA anak 6–59 bulan',in:'Lingkar lengan atas (cm)',rows:[['< 11,5 cm','Gizi buruk → rujuk',BD],['11,5–12,4 cm','Gizi kurang → rujuk',BD],['≥ 12,5 cm','Gizi baik',OK]]},
  {n:'LiLA bayi < 6 bulan',in:'Lingkar lengan atas (cm)',rows:[['< 10 cm','Berisiko hambatan pertumbuhan → rujuk',BD],['10–10,9 cm','Pantau ketat',WN],['≥ 11 cm','Pertumbuhan baik',OK]]},
  {n:'Lingkar kepala',in:'Lingkar kepala (cm) · acuan WHO, perkiraan',rows:[['< −2 SD','Kurang dari normal',BD],['−2 SD s.d. +2 SD','Normal',OK],['> +2 SD','Melebihi normal',BD]]},
  {n:'Kenaikan BB & PB dalam 3 bulan (3–24 bulan)',in:'BB dan PB bulan ini dibanding 3 bulan lalu',rows:[['Sama atau di atas standar (Tabel 17 & 21)','Sesuai standar',OK],['Di bawah standar','Risiko gagal tumbuh → evaluasi / rujuk',BD]]},
  {n:'Perkembangan (ceklis Buku KIA)',in:'Centang penanda sesuai kelompok umur',rows:[['Semua penanda dapat dilakukan','Lengkap',OK],['Ada penanda yang belum bisa','Tidak lengkap → bawa ke Puskesmas',BD]]},
  {n:'Tanda bahaya balita',in:'Ceklis bergambar Buku KIA',rows:[['Tidak ada tanda','Aman',OK],['Ada 1 tanda atau lebih','Rujuk segera, jangan tunggu bulan depan',BD]]},
 ]},
 bumil:{label:'Ibu Hamil',src:'Buku KIA 2024',items:[
  {n:'LiLA ibu hamil',in:'Lingkar lengan atas (cm)',rows:[['< 23,5 cm','Risiko KEK → PMT ibu hamil & rujuk bidan',BD],['≥ 23,5 cm','Normal',OK]]},
  {n:'Tekanan darah',in:'Sistolik / diastolik (mmHg)',rows:[['≥ 140 atau ≥ 90','Tinggi (hipertensi kehamilan) → rujuk',BD],['< 90 atau < 60','Rendah',WN],['Di antara keduanya','Normal',OK]]},
  {n:'Berat badan bulanan',in:'BB bulan ini dan bulan lalu (kg)',rows:[['Naik dari bulan lalu','Hijau',OK],['Tetap atau turun','Merah → konsultasi bidan',BD]]},
  {n:'Target kenaikan BB selama hamil',in:'BB sebelum hamil dan tinggi badan ibu → IMT pra-hamil',head:['IMT pra-hamil','Target total',''],rows:[['< 18,5','12,5–18 kg'],['18,5–24,9','11,5–16 kg'],['25–29,9','7–11,5 kg'],['≥ 30','5–9 kg']]},
  {n:'Tanda bahaya kehamilan',in:'Ceklis bergambar per trimester (TM I ≤ 12 mgg, TM II 13–24 mgg, TM III > 24 mgg)',rows:[['Tidak ada tanda','Aman',OK],['Ada 1 tanda atau lebih','Segera ke Puskesmas / RS',BD]]},
 ]},
 usek:{label:'Usia Sekolah & Remaja',src:'Permenkes No. 2 Tahun 2020 (IMT/U 5–18 tahun)',items:[
  {n:'IMT/U 5–18 tahun',in:'BB (kg), TB (cm), umur, jenis kelamin',rows:[['< −3 SD','Gizi buruk (sangat kurus)',BD],['−3 SD s.d. < −2 SD','Gizi kurang (kurus)',BD],['−2 SD s.d. +1 SD','Gizi baik (normal)',OK],['> +1 SD s.d. +2 SD','Gizi lebih (gemuk)',WN],['> +2 SD','Obesitas',BD]]},
  {n:'Hb remaja putri',in:'Hemoglobin (g/dL)',rows:[['< 12 g/dL','Anemia → TTD & rujuk',BD],['≥ 12 g/dL','Tidak anemia',OK]]},
  {n:'Tekanan darah',in:'Sistolik / diastolik (mmHg)',rows:[['≥ 140 atau ≥ 90','Tinggi',BD],['< 90 atau < 60','Rendah',WN],['Di antara keduanya','Normal',OK]]},
  {n:'Gula darah sewaktu',in:'GDS (mg/dL)',rows:[['≥ 200','Tinggi',BD],['< 70','Rendah',WN],['70–199','Normal',OK]]},
 ]},
 dewasa:{label:'Usia Produktif & Lansia',src:'Format rekap Posyandu ILP · pedoman skrining PTM',items:[
  {n:'IMT dewasa',in:'BB (kg) dan TB (cm)',rows:[['< 17,0','Sangat kurus',BD],['17,0–18,4','Kurus',WN],['18,5–25,0','Normal',OK],['25,1–27,0','Gemuk',WN],['> 27,0','Obesitas',BD]]},
  {n:'Lingkar perut',in:'Lingkar perut (cm)',rows:[['Laki-laki > 90 cm','Obesitas sentral',BD],['Perempuan > 80 cm','Obesitas sentral',BD],['Di bawah batas','Normal',OK]]},
  {n:'Tekanan darah',in:'Sistolik / diastolik (mmHg)',rows:[['≥ 140 atau ≥ 90','Tinggi → rujuk bila menetap',BD],['< 90 atau < 60','Rendah',WN],['Di antara keduanya','Normal',OK]]},
  {n:'Gula darah sewaktu',in:'GDS (mg/dL)',rows:[['≥ 200','Tinggi → rujuk',BD],['< 70','Rendah',WN],['70–199','Normal',OK]]},
  {n:'Skrining kesehatan jiwa',in:'2 pertanyaan (Ya / Tidak)',rows:[['Salah satu dijawab Ya','Perlu rujukan',BD],['Semua Tidak','Tidak ada gejala',OK]]},
  {n:'PUMA (risiko PPOK, umur ≥ 40 th)',in:'Skor: laki-laki +1 · umur 50–59 +1, ≥ 60 +2 · merokok 20–30 bungkus-tahun +1, > 30 +2 · sesak, dahak, batuk, pernah spirometri masing-masing +1',rows:[['Skor ≥ 6','Risiko PPOK → rujuk',BD],['Skor < 6','Normal',OK]]},
  {n:'Gejala TBC',in:'Batuk ≥ 2 minggu, demam, BB turun, keringat malam',rows:[['Ada gejala','Rujuk ke Puskesmas',BD],['Tidak ada','Normal',OK]]},
  {n:'AKS lansia (Barthel)',in:'Skor aktivitas kehidupan sehari-hari 0–20',rows:[['20','Mandiri (A · M)',OK],['12–19','Ketergantungan ringan (B · R)',WN],['9–11','Ketergantungan sedang (B · S)',WN],['5–8','Ketergantungan berat (C · B)',BD],['0–4','Ketergantungan total (C · T)',BD]]},
  {n:'SKILAS lansia',in:'Kognitif, gerak, malnutrisi, pendengaran, penglihatan, depresi',rows:[['Semua Tidak','Tidak ada masalah',OK],['Ada 1 jawaban Ya atau lebih','Perlu pemeriksaan lanjut',WN]]},
 ]},
 kia:{label:'Nifas & Neonatus',src:'Buku KIA 2024',items:[
  {n:'Kunjungan neonatal (KN)',in:'Tanggal kunjungan bayi ke bidan / nakes',head:['Jadwal','Kunjungan',''],rows:[['6–48 jam setelah lahir','KN1'],['Hari 3–7','KN2'],['Hari 8–28','KN3'],['Lewat batas tanpa kunjungan','Terlewat → hubungi bidan',BD]]},
  {n:'Kunjungan nifas (KF)',in:'Tanggal kunjungan ibu ke bidan / nakes',head:['Jadwal','Kunjungan',''],rows:[['6 jam – 2 hari','KF1'],['Hari 3–7','KF2'],['Hari 8–28','KF3'],['Hari 29–42','KF4'],['Lewat batas tanpa kunjungan','Terlewat → hubungi bidan',BD]]},
  {n:'Berat badan lahir',in:'BB lahir (kg)',rows:[['< 2,5 kg','BBLR → pantau ketat',BD],['≥ 2,5 kg','Normal',OK]]},
  {n:'Tanda bahaya bayi 0–28 hari dan ibu nifas',in:'Ceklis bergambar (12 tanda bayi, 6 tanda ibu)',rows:[['Tidak ada tanda','Aman',OK],['Ada 1 tanda atau lebih','Segera ke Puskesmas / RS',BD]]},
  {n:'Tablet Tambah Darah ibu nifas',in:'Diminum selama masa nifas (Ya / Tidak)',rows:[['Ya','Sesuai anjuran',OK],['Tidak','Ingatkan untuk mencegah anemia',WN]]},
 ]},
};
S.dtab='balita';
function pDefop(){
  const D=DEFOP[S.dtab];
  return `<div class="ph"><div><h1>Definisi operasional</h1><div class="sub">Batas normal dan tidak normal yang dipakai sistem untuk mengelompokkan setiap isian</div></div></div>
   <div class="tabs">${Object.entries(DEFOP).map(([k,d])=>`<button data-dtab="${k}" class="${S.dtab===k?'on':''}">${d.label}</button>`).join('')}</div>
   <div class="alert info" style="margin-bottom:16px">${ic('alert')}<div>Kader cukup mengisi angka. Sistem menghitung kategori otomatis memakai batas di bawah ini. Sumber: ${D.src}.</div></div>
   <div class="dgridop">${D.items.map(it=>{ const hd=it.head||['Batas','Kategori','Status'];
     return `<div class="card dop"><h3>${it.n}</h3><div class="in">Isian: ${it.in}</div>
       <table class="dt"><thead><tr><th>${hd[0]}</th><th>${hd[1]}</th><th>${hd[2]}</th></tr></thead><tbody>${it.rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]?`<span class="chip ${r[2][0]}">${r[2][1]}</span>`:''}</td></tr>`).join('')}</tbody></table>
       ${it.note?`<div class="note">${it.note}</div>`:''}</div>`}).join('')}</div>`;
}

/* ---------- modal ---------- */
function openModal(html){ MKOTOR=false; $('#mbox').innerHTML=html; $('#modal').hidden=false; setTimeout(()=>{ const f=$('#mbox').querySelector('input,select,button'); f&&f.focus(); },30); }
let MKOTOR=false; // isian di dalam jendela sudah diubah: jangan tertutup karena tersentuh di luar
function tutupLuar(){ if(MKOTOR){ toast('Isian belum disimpan · ketuk Batal bila memang ingin menutup',1); return; } closeModal(); }
function closeModal(){ MKOTOR=false; $('#modal').hidden=true; $('#mbox').innerHTML=''; }
function confirmDel(title,text,act,attrs){ openModal(`<h2>${title}</h2><p class="sub">${text}</p><div class="mact"><button class="btn" data-act="mclose">Batal</button><button class="btn danger" data-act="${act}" ${attrs}>${ic('trash')}Hapus</button></div>`); }
/* ---------- bidan desa ---------- */
S.kiaTab='hamil';
const rujukList = () => (D.rujukan||[]);
const rujukOpen = () => rujukList().filter(r=>r.status==='Baru');
const lastH = p => last(p);
const posChip = p => `<span class="chip">${p.pos}</span>`;
function kiaRows(kind){
  if(kind==='hamil') return W.filter(p=>p.hamil).map(p=>{ const w=mingguHamil(p), h=lastH(p), f=p.flags[0];
    return {p, a:`${w} minggu · TM ${['I','II','III'][Math.min(2,triOf(w)-1)]}`, b:[h.lila!=null?`LiLA ${nf(h.lila)} cm`:'',h.td?`TD ${h.td}`:'',h.hb?`Hb ${nf(h.hb)}`:''].filter(Boolean).join(' · '),
      st:f?[f[0],f[1]]:p.ukur?['ok','Tidak ada tanda risiko']:['','Belum diukur'], next: w>=36?'ANC tiap minggu':w>=28?'ANC tiap 2 minggu':'ANC bulan depan'}; });
  if(kind==='nifas') return W.filter(isNifas).map(p=>{ const vs=visitState(KIA.kf,p.nifas,p.kf);
    return {p, a:`Hari ke-${hariSejak(p.nifas)}`, b:`${vs.filter(v=>v.st==='done').length} dari 4 KF tercatat`, st:vs.some(v=>v.st==='miss')?['warn','Ada KF terlewat']:['ok','Sesuai jadwal'], next:nextVisit(KIA.kf,p.nifas,p.kf)}; });
  return W.filter(p=>isNeo(p)).map(p=>{ const vs=visitState(KIA.kn,p.lahir,p.kn);
    return {p, a:`${hariSejak(p.lahir)} hari${p.bbLahir?` · BB lahir ${nf(p.bbLahir)} kg`:''}`, b:`${vs.filter(v=>v.st==='done').length} dari 3 KN tercatat`,
      st:p.bbLahir&&p.bbLahir<2.5?['bad','BBLR (< 2,5 kg)']:vs.some(v=>v.st==='miss')?['warn','Ada KN terlewat']:['ok','Sesuai jadwal'], next:nextVisit(KIA.kn,p.lahir,p.kn)}; });
}
function kiaLi(x,btn=true){ const g=groupOf(x.p);
  return `<div class="li"><div class="av gav g-${g}">${initials(x.p.nama)}</div>
    <div class="grow"><a href="#warga/${x.p.id}" class="nm" style="display:block">${x.p.nama}</a><div class="meta">${x.p.pos} · ${x.a}${x.b?` · ${x.b}`:''}</div>
      <div class="row wrap mt8" style="gap:6px"><span class="chip ${x.st[0]}">${x.st[0]==='ok'?ic('check'):x.st[0]?ic('alert'):''}${x.st[1]}</span><span class="chip pri">${ic('cal')}${x.next}</span></div></div>
    ${btn?`<a href="#periksa/${x.p.id}" class="btn sm">${ic('plus')}Catat</a>`:''}</div>`; }
function pBerandaBidan(){
  const H=kiaRows('hamil'), N=kiaRows('nifas'), B=kiaRows('neo'), open=rujukOpen();
  const risk=H.filter(x=>['bad','warn'].includes(x.st[0])).length;
  if(!need('rekap',loadRekap)) return loadingHtml();
  const st=BIDAN_POS.map(p=>statusOf(p)), done=st.filter(x=>x==='done').length;
  const week=[...N,...B].filter(x=>/sekarang/.test(x.next)).concat(H.filter(x=>mingguHamil(x.p)>=28));
  return `<div class="ph"><div><div class="eyebrow">${PERAN_LBL[S.peran]||'Bidan desa'} · ${BIDAN_POS.length} Posyandu binaan · ${PERIODE}</div><h1 class="mt8">Halo, ${esc(D.user.nama)} 👋</h1><div class="sub">Pantau ibu hamil, nifas, bayi baru lahir, dan rujukan dari kader</div></div>
    <a href="#kia" class="btn p hide-d">${ic('plus')}Catat KN / KF / ANC</a></div>
   <div class="grid g4">
     ${[['Ibu hamil',H.length,`${risk} dengan tanda risiko`,risk?'bad':'','#kia','hamil'],['Ibu nifas',N.length,'0–42 hari setelah melahirkan','','#kia','nifas'],['Neonatus',B.length,`${B.filter(x=>x.st[0]!=='ok').length} perlu perhatian`,B.some(x=>x.st[0]!=='ok')?'warn':'','#kia','neo'],['Rujukan kader',open.length,`belum ditindaklanjuti · ${rujukList().length} total`,open.length?'bad':'ok','#rujukan','']]
       .map(([l,v,s,t,h,k])=>`<a href="${h}" class="card kpi ${t}" ${k?`data-kia="${k}"`:''}><div class="l">${l}</div><div class="v">${v}</div><div class="s muted">${s}</div></a>`).join('')}
   </div>
   <div class="duo mt16">
     <div class="card"><div class="ch"><div><h2>Jadwal kunjungan minggu ini</h2><div class="sub">KN &amp; KF yang jatuh tempo, dan ibu hamil TM III</div></div><span class="chip pri">${week.length} sasaran</span></div>
       <div class="list">${week.map(x=>kiaLi(x)).join('')||'<div class="muted">Tidak ada jadwal minggu ini.</div>'}</div></div>
     <div class="card"><div class="ch"><div><h2>Input Posyandu binaan</h2><div class="sub">${done} dari ${BIDAN_POS.length} Posyandu sudah lengkap</div></div></div>
       ${gauge(pct(done,BIDAN_POS.length||1),'Posyandu input lengkap')}
       <div class="tiles mt12">${BIDAN_POS.map((p,i)=>`<div class="tile ${st[i]}"><div class="n">${p}</div><div class="s"><span class="dot"></span>${st[i]==='done'?'Lengkap':st[i]==='part'?'Sebagian':'Belum input'}</div></div>`).join('')}</div></div>
   </div>
   <div class="card mt16"><div class="ch"><div><h2>Rujukan terbaru dari kader</h2><div class="sub">Warga dengan tanda bahaya atau hasil di luar batas yang ditandai “Rujuk”</div></div><a href="#rujukan" class="btn sm">Semua rujukan ${ic('right')}</a></div>
     <div class="list">${open.slice(0,3).map(p=>rujukLi(p)).join('')||'<div class="muted">Semua rujukan sudah ditindaklanjuti.</div>'}</div></div>
   ${dashHtml()}`;
}
function rujukLi(r){ const q={lahir:r.lahir||'2000-01-01',jk:r.jk,hamil:r.hamil,nifas:r.nifas}, g=groupOf(q), done=r.status==='Selesai';
  return `<div class="li"><div class="av gav g-${g}">${initials(esc(r.nama))}</div>
    <div class="grow"><a href="#warga/${r.wargaId}" class="nm" style="display:block">${esc(r.nama)}</a><div class="meta">${GROUPS[g].short} · Posyandu ${esc(r.pos)} · dirujuk ${fmtD(new Date(r.tanggal))}</div>
      <div class="row wrap mt8" style="gap:6px"><span class="chip warn" style="white-space:normal;text-align:left">${ic('alert')}${esc(r.alasan||'Dirujuk kader')}</span>${done?`<span class="chip ok" style="white-space:normal;text-align:left">${ic('check')}${fmtD(new Date(r.tglTl))}: ${esc(r.tindakLanjut||'Ditindaklanjuti')}</span>`:''}</div></div>
    ${done?`<button class="btn sm ghost" data-act="tlundo" data-id="${r.id}">Batalkan</button>`:`<button class="btn sm p" data-act="tl" data-id="${r.id}">${ic('check')}Tindak lanjut</button>`}</div>`; }
function pRujukan(){
  const L=rujukList(), open=rujukOpen();
  return `<div class="ph"><div><h1>Rujukan dari kader</h1><div class="sub">Posyandu binaan ${BIDAN_POS.join(', ')} · setiap warga yang ditandai “Rujuk” oleh kader masuk ke sini</div></div><button class="btn" data-act="reloadrj">${ic('bolt')}Muat ulang</button></div>
   <div class="grid g4">${[['Rujukan masuk',L.length,''],['Belum ditindaklanjuti',open.length,open.length?'bad':'ok'],['Sudah ditindaklanjuti',L.length-open.length,'ok'],['Ibu & bayi',L.filter(r=>r.hamil||(r.lahir&&ageM(r)<72)||(r.nifas&&hariSejak(r.nifas)<=42)).length,'']].map(([l,v,t])=>`<div class="card kpi ${t}"><div class="l">${l}</div><div class="v">${v}</div></div>`).join('')}</div>
   <div class="card mt16"><div class="ch"><h2>Belum ditindaklanjuti</h2><span class="chip ${open.length?'bad':'ok'}">${open.length}</span></div>
     <div class="list">${open.map(rujukLi).join('')||'<div class="muted">Tidak ada. Semua rujukan sudah ditindaklanjuti.</div>'}</div></div>
   ${L.length-open.length?`<div class="card mt16"><div class="ch"><h2>Sudah ditindaklanjuti</h2></div><div class="list">${L.filter(r=>r.status==='Selesai').slice(0,30).map(rujukLi).join('')}</div></div>`:''}
   <div class="alert info mt16">${ic('alert')}<div>Tindak lanjut tercatat di riwayat warga dan terlihat oleh kader Posyandunya, sehingga kader tahu warga sudah ditangani.</div></div>`;
}
function pKIA(){
  const T={hamil:['Ibu hamil','Usia kehamilan, LiLA, TD, dan jadwal ANC'],nifas:['Ibu nifas','Kunjungan nifas KF1–KF4 (0–42 hari)'],neo:['Neonatus','Kunjungan neonatal KN1–KN3 (0–28 hari)']};
  const L=kiaRows(S.kiaTab);
  return `<div class="ph"><div><h1>Sasaran KIA</h1><div class="sub">Posyandu binaan ${BIDAN_POS.join(', ')} · ${PERIODE}</div></div></div>
   <div class="tabs">${Object.entries(T).map(([k,t])=>`<button data-kia="${k}" class="${S.kiaTab===k?'on':''}">${t[0]} <span class="muted">${kiaRows(k).length}</span></button>`).join('')}</div>
   <div class="card"><div class="ch"><div><h2>${T[S.kiaTab][0]}</h2><div class="sub">${T[S.kiaTab][1]}</div></div><span class="chip">${L.length} sasaran</span></div>
     <div class="list">${L.map(x=>kiaLi(x)).join('')||'<div class="muted">Belum ada sasaran.</div>'}</div></div>
   <div class="alert info mt16">${ic('book')}<div>Jadwal mengikuti Buku KIA 2024: ANC minimal 6 kali (TM I 1×, TM II 2×, TM III 3×), KN 3 kali, dan KF 4 kali.</div></div>`;
}

/* ---------- dashboard capaian (Beranda) ---------- */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
// GSAP dengan pengaman: animasi dilewati bila elemennya tidak ada di halaman (tanpa peringatan di konsol)
const hasT = t => { if (!t) return false; if (typeof t === 'string') { try { return !!document.querySelector(t); } catch (e) { return false; } }
  if (t instanceof Element) return true; if (typeof t.length === 'number' && !(t instanceof Window)) return t.length > 0; return true; };
const GS = { from: (t, v) => hasT(t) ? window.gsap.from(t, v) : null, fromTo: (t, a, b) => hasT(t) ? window.gsap.fromTo(t, a, b) : null,
  to: (t, v) => hasT(t) ? window.gsap.to(t, v) : null };
const G = () => (!RM && window.gsap) ? GS : null;
const f1 = v => v==null?'–':v.toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:1});
let CUR=TODAY.getMonth(), LAST_FULL=CUR-1; // bulan berjalan & bulan lengkap terakhir
/* status input per Posyandu: done = ada pemeriksaan + PMT, part = pemeriksaan saja, none = belum */
const statusOf = (p,ym=YM_NOW) => D.rekap?.months?.[ym]?.input?.[p] || 'none';
const IND = {
  ds:{label:'Partisipasi balita (D/S)',short:'D/S Balita',src:'balita',num:1,den:0,dir:1,full:true,unit:'balita ditimbang dari sasaran'},
  nd:{label:'Balita naik berat badan (N/D)',short:'N/D',src:'balita',num:5,den:1,dir:1,full:true,unit:'balita naik dari yang ditimbang'},
  stunt:{label:'Balita pendek / sangat pendek (PB/U, TB/U)',short:'Stunting',src:'balita',num:10,den:1,dir:-1,unit:'balita pendek dari yang diukur'},
  wast:{label:'Balita BB/PB–BB/TB bermasalah',short:'Wasting',src:'balita',num:12,den:1,dir:-1,unit:'balita bermasalah dari yang diukur'},
  under:{label:'Balita BB/U bermasalah',short:'Underweight',src:'balita',num:8,den:1,dir:-1,unit:'balita bermasalah dari yang ditimbang'},
  kek:{label:'Ibu hamil KEK (LiLA < 23,5 cm)',short:'Bumil KEK',src:'bumil',num:6,den:1,dir:-1,unit:'bumil KEK dari yang diperiksa'},
  ht:{label:'Tekanan darah tinggi usia produktif',short:'Hipertensi',src:'uspro',num:12,den:1,dir:-1,unit:'orang tensi tinggi dari yang diperiksa'},
  lansia:{label:'Partisipasi lansia (D/S)',short:'D/S Lansia',src:'lansia',num:1,den:0,dir:1,full:true,unit:'lansia datang dari sasaran'},
};
const NEED={balita:[5,7,8,9,10,11,12],bumil:[6],uspro:[12],lansia:[]}, PROB={balita:[8,10,12],bumil:[6],uspro:[12],lansia:[]};
const SER={};
function buildSER(){ Object.keys(NEED).forEach(src=>{ SER[src]=[]; for(let mi=0;mi<12;mi++){ const M=D.rekap.months[`${YEAR}-${pad2(mi+1)}`];
  SER[src][mi]= !M?[] : M[src].filter(r=>mi!==CUR||M.input[r.p]!=='none'); } }); }
function agg(ind,mi,pos){ const I=IND[ind]; let n=0,d=0,inv=0,rows=0;
  SER[I.src][mi].forEach(r=>{ if(pos&&(Array.isArray(pos)?!pos.includes(r.p):r.p!==pos)) return; rows++; const a=r.v[I.num], b=r.v[I.den]; if(a==null||b==null){inv++;return;} n+=a; d+=b; });
  return {n,d,rows,inv,pct:d?n/d*100:null}; }
const scopePos = () => S.role==='kader'?MY_POS:(S.dpos||(S.role==='bidan'?BIDAN_POS:null));
const better = (ind,a,b) => IND[ind].dir*(a-b)>0;
function stats(ind,pos){
  const m=BLN.map((b,mi)=>({mi,b,...agg(ind,mi,pos)}));
  const full=m.filter(x=>x.mi<=LAST_FULL&&x.pct!=null);
  const avg=full.length?full.reduce((a,x)=>a+x.pct,0)/full.length:null;
  let cn=0,cd=0; m.forEach(x=>{cn+=x.n;cd+=x.d;});
  const none={mi:CUR,pct:null,n:0,d:0};
  const hi=full.length?full.reduce((a,x)=>x.pct>a.pct?x:a):none, lo=full.length?full.reduce((a,x)=>x.pct<a.pct?x:a):none;
  return {m,full,avg,cum:cd?cn/cd*100:null,cn,cd,hi,lo,cur:m[CUR],prev:m[LAST_FULL]};
}
S.ind='ds'; S.mi=Math.max(0,LAST_FULL); S.rm=YM_NOW; S.dpos=null; S.target={}; S._prevBars={}; S._prevCnt={};

function statTile(id,label,val,suffix,sub,tone=''){
  return `<div class="stat ${tone}"><div class="l">${label}</div><div class="v"><span class="cnt" data-id="${id}" data-to="${val==null?'':val}">${f1(val)}</span><small>${suffix}</small></div><div class="s">${sub}</div></div>`;
}
function dashHtml(){
  const I=IND[S.ind], pos=scopePos(), st=stats(S.ind,pos);
  const dCur=st.cur.pct!=null&&st.prev.pct!=null?st.cur.pct-st.prev.pct:null;
  const good=x=>x==null?'':(better(S.ind,x,0)?'ok':'bad');
  const nDes=SER[I.src][CUR].filter(r=>!pos||(Array.isArray(pos)?pos.includes(r.p):r.p===pos)).length;
  const hiGood = I.dir>0?st.hi:st.lo, loBad = I.dir>0?st.lo:st.hi;
  const scope = S.role==='kader'?`Posyandu ${MY_POS}`:(S.dpos?`Posyandu ${S.dpos}`:S.role==='bidan'?`Binaan · ${BIDAN_POS.length} Posyandu`:`Seluruh wilayah · ${POSN.length} Posyandu`);
  return `<section class="card mt16" id="dash"><div class="dgrid"><div class="dmain">
   <div class="ch wrap" style="align-items:flex-start"><div><div class="big"><span class="cnt" data-id="cum" data-to="${st.cum==null?'':st.cum}">${f1(st.cum)}</span><small>%</small></div><div class="sub mt8">Capaian s.d. ${BLN_FULL[CUR]} · <b style="color:var(--ink);font-weight:600">${I.label}</b></div><div class="sub" style="font-size:12.5px">${scope} · ${fmt(st.cn)} dari ${fmt(st.cd)} kumulatif${S.role==='admin'&&S.dpos?` · <button class="linkbtn" data-act="clearpos">seluruh wilayah ✕</button>`:''}</div></div>
     <div class="tgtv" title="Target diatur admin di sheet Target pada Google Sheet"><span class="muted">${I.dir<0?'Batas target':'Target'}</span><b>${S.target[S.ind]!=null?f1(S.target[S.ind])+'%':'–'}</b>${S.target[S.ind]==null&&S.role==='admin'?'<span class="muted" style="font-size:12px">isi di sheet Target</span>':''}</div></div>
   <div class="ichips" role="tablist" aria-label="Pilih indikator">${Object.entries(IND).map(([k,v])=>`<button role="tab" aria-selected="${S.ind===k}" data-ind="${k}" class="${S.ind===k?'on':''}">${v.short}</button>`).join('')}</div>
   <div class="legend"><span><i class="hatch"></i>${BLN_FULL[S.mi]} (dipilih)</span><span><i style="background:#DCE8D3"></i>Bulan lain</span>${S.mi!==CUR?`<span><i class="out"></i>${BLN_FULL[CUR]} sementara</span>`:''}<span><i class="dash"></i>Rata-rata</span>${S.target[S.ind]!=null?`<span><i style="background:var(--ora);height:3px"></i>Target</span>`:''}<span class="muted" style="margin-left:auto;font-weight:500">Klik batang untuk memilih bulan</span></div>
   <div id="trend" role="img" aria-label="Grafik batang ${I.label} per bulan tahun ${YEAR}"></div>
   <div class="muted" style="font-size:12px;margin-top:6px">Tahun ${YEAR}. Angka ${BLN_FULL[CUR]} sementara sampai semua Posyandu selesai input. ${I.dir<0?'Untuk indikator masalah gizi/penyakit, angka lebih rendah berarti lebih baik.':''}</div>
  </div><div class="dside stats">
     ${statTile('cur',`${BLN_FULL[CUR]} (berjalan)`,st.cur.pct,'%',`Sementara · ${fmt(st.cur.n)} dari ${fmt(st.cur.d)}${S.role==='admin'&&!pos?` · ${nDes}/${POSN.length} Posyandu`:S.role==='bidan'&&!S.dpos?` · ${nDes}/${BIDAN_POS.length} Posyandu`:''}`)}
     ${statTile('avg','Rata-rata per bulan',st.avg,'%',dCur==null||st.avg==null?(LAST_FULL>=0?`Jan–${BLN[LAST_FULL]}`:'Belum ada bulan lengkap'):`<span class="${good(st.prev.pct-st.avg)}">${st.prev.pct-st.avg>=0?'↗':'↘'} ${f1(Math.abs(st.prev.pct-st.avg))} poin</span> ${BLN_FULL[LAST_FULL]} vs rata-rata`)}
     ${statTile('hi',I.dir>0?'Capaian tertinggi':'Angka terendah (terbaik)',hiGood.pct,'%',`<span class="ok">${BLN_FULL[hiGood.mi]}</span> · ${fmt(hiGood.n)} dari ${fmt(hiGood.d)}`,'ok')}
     ${statTile('lo',I.dir>0?'Capaian terendah':'Angka tertinggi (terburuk)',loBad.pct,'%',`<span class="bad">${BLN_FULL[loBad.mi]}</span> · ${fmt(loBad.n)} dari ${fmt(loBad.d)}`,'bad')}
  </div></div></section>
  <div class="grid g2 mt16" id="dash2" style="align-items:start">${S.role!=='kader'?rankHtml():compareHtml()}${giziHtml()}</div>`;
}
function rankHtml(){
  const I=IND[S.ind], reg=agg(S.ind,S.mi,null).pct;
  const rows=(S.role==='bidan'?BIDAN_POS:POSN).map(p=>({p,...agg(S.ind,S.mi,p)})); const ok=rows.filter(r=>r.pct!=null).sort((a,b)=>I.dir*(b.pct-a.pct)), miss=rows.filter(r=>r.pct==null);
  const sc=I.full?100:Math.max(...ok.map(r=>r.pct),reg||0)*1.15||1;
  return `<div class="card"><div class="ch"><div><h2>Peringkat Posyandu</h2><div class="sub">${IND[S.ind].short} · ${BLN_FULL[S.mi]}${S.mi===CUR?' (sementara)':''} · ${I.dir>0?'tertinggi':'terendah'} di atas</div></div><div class="legend"><span><i style="background:var(--ink);width:2px;height:12px;border-radius:1px"></i>Wilayah ${f1(reg)}%</span></div></div>
   <div class="rklist">${ok.map((r,i)=>`<button class="rk ${S.dpos===r.p?'on':''}" data-rpos="${r.p}" data-tip="${r.p}|${f1(r.pct)}%|${fmt(r.n)} dari ${fmt(r.d)}|${better(S.ind,r.pct,reg)?'Lebih baik dari wilayah':'Di bawah capaian wilayah'}"><span class="n">${i+1}</span><span class="nm">${r.p}</span><span class="bar"><i style="width:${Math.min(100,r.pct/sc*100)}%"></i><b class="avgtick" style="left:${reg/sc*100}%"></b></span><span class="v">${f1(r.pct)}%</span></button>`).join('')}
   ${miss.map(r=>`<div class="rk miss"><span class="n">–</span><span class="nm">${r.p}</span><span class="muted" style="font-size:12px">Belum input</span><span></span></div>`).join('')}</div>
   <div class="muted mt8" style="font-size:12px">Klik Posyandu untuk melihat tren bulanannya.</div></div>`;
}
function compareHtml(){
  const rows=Object.entries(IND).map(([k,I])=>{ const a=agg(k,S.mi,MY_POS).pct, b=agg(k,S.mi,null).pct;
    const all=POSN.map(p=>agg(k,S.mi,p).pct).filter(x=>x!=null).sort((x,y)=>I.dir*(y-x)); const rk=a==null?null:all.indexOf(all.find(x=>x===a))+1;
    return {k,I,a,b,rk,n:all.length}; });
  return `<div class="card"><div class="ch"><div><h2>${MY_POS} dibanding wilayah</h2><div class="sub">${BLN_FULL[S.mi]}${S.mi===CUR?' (sementara)':''} · garis hitam = capaian wilayah</div></div></div>
   ${rows.map(r=>{const sc=r.I.full?100:Math.max(r.a||0,r.b||0)*1.4||1, g=r.a!=null&&better(r.k,r.a,r.b);
     return `<button class="cmp ${S.ind===r.k?'on':''}" data-ind="${r.k}" data-tip="${r.I.short}|${MY_POS}: ${f1(r.a)}%|Wilayah: ${f1(r.b)}%|${r.rk?`Peringkat ${r.rk} dari ${r.n}`:'Belum ada data'}">
       <span class="nm">${r.I.short}</span><span class="bar"><i style="width:${(r.a||0)/sc*100}%"></i><b class="avgtick" style="left:${(r.b||0)/sc*100}%"></b></span>
       <span class="v">${f1(r.a)}%</span><span class="chip ${r.a==null?'':g?'ok':'warn'} hide-m">${r.a==null?'–':g?'Lebih baik':'Perlu perhatian'}</span></button>`}).join('')}
   </div>`;
}
function giziHtml(){
  const pos=scopePos(), rows=SER.balita[S.mi].filter(r=>!pos||r.p===pos);
  const sum=i=>rows.reduce((a,r)=>a+(r.v[i]??0),0);
  const items=[['BB/U',7,8,'Normal','Kurang / risiko lebih'],['PB/U · TB/U',9,10,'Normal','Pendek / tinggi'],['BB/PB · BB/TB',11,12,'Gizi baik','Kurang / buruk / lebih']];
  return `<div class="card"><div class="ch"><div><h2>Status gizi balita</h2><div class="sub">${BLN_FULL[S.mi]}${S.mi===CUR?' (sementara)':''} · Permenkes 2/2020</div></div><div class="legend"><span><i style="background:var(--pri)"></i>Normal / gizi baik</span><span><i style="background:var(--ora)"></i>Bermasalah</span></div></div>
   ${items.map(([l,a,b,la,lb])=>{const x=sum(a),y=sum(b),t=x+y||1,pa=x/t*100,pb=y/t*100;
     return `<div class="gz"><div class="row between"><b style="font-size:13.5px">${l}</b><span class="muted" style="font-size:12.5px">${fmt(t)} anak dinilai</span></div>
      <div class="stack mt8"><div class="sa" style="flex:${pa}" data-tip="${l}|${la}: ${fmt(x)} anak|${f1(pa)}%">${pa>14?f1(pa)+'%':''}</div><div class="sb" style="flex:${Math.max(pb,0.0001)}" data-tip="${l}|${lb}: ${fmt(y)} anak|${f1(pb)}%">${pb>9?f1(pb)+'%':''}</div></div>
      <div class="row between mt8" style="font-size:12px"><span class="muted">${la}</span><span style="color:#A4520C;font-weight:600">${lb} · ${fmt(y)}</span></div></div>`}).join('')}
   <div class="muted" style="font-size:12px">Kategori dan ambang batas z-score mengikuti BAB II huruf B Permenkes No. 2 Tahun 2020.</div></div>`;
}

/* ---------- trend chart (SVG) ---------- */
function barD(x1,w,y0,h){ const y=y0-h, r=Math.min(4,h/2); return `M${x1},${y0} V${y+r} Q${x1},${y} ${x1+r},${y} H${x1+w-r} Q${x1+w},${y} ${x1+w},${y+r} V${y0} Z`; }
function niceMax(v){ const p=Math.pow(10,Math.floor(Math.log10(v||1))), n=v/p; return (n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p; }
function drawTrend(animate=true){
  const el=$('#trend'); if(!el) return;
  const I=IND[S.ind], pos=scopePos(), st=stats(S.ind,pos), tgt=S.target[S.ind];
  const Wd=el.clientWidth, H=272, m={l:38,r:12,t:38,b:30}, pw=Wd-m.l-m.r, ph=H-m.t-m.b, bw=pw/12;
  const vals=st.m.filter(x=>x.pct!=null).map(x=>x.pct);
  const ymax=I.full?100:Math.min(100,niceMax(Math.max(...vals,tgt||0)*1.18));
  const X=i=>m.l+i*bw+bw/2, Y=v=>m.t+ph-(v/ymax)*ph, w=Math.min(34,bw*.58), y0=m.t+ph;
  const ticks=[0,.25,.5,.75,1].map(t=>t*ymax);
  const lab=new Set([st.hi.mi,st.lo.mi,S.mi,CUR]);
  const short=bw<26;
  let svg=`<svg width="${Wd}" height="${H}" viewBox="0 0 ${Wd} ${H}">
   <defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#0E7A47"/><line x1="0" y1="0" x2="0" y2="7" stroke="#45A03A" stroke-width="3"/></pattern><pattern id="hatchO" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><line x1="0" y1="0" x2="0" y2="6" stroke="#0E7A47" stroke-width="1.6"/></pattern></defs>
   ${ticks.map(t=>`<line x1="${m.l}" x2="${Wd-m.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="${t===0?'#CFE0C4':'#E6F0DF'}"/><text x="${m.l-8}" y="${Y(t)+4}" text-anchor="end" font-size="11" fill="var(--muted)">${Math.round(t*10)/10}%</text>`).join('')}`;
  st.m.forEach(x=>{
    const sel=x.mi===S.mi;
    svg+=`<text x="${X(x.mi)}" y="${H-9}" text-anchor="middle" font-size="11.5" font-weight="${sel?800:500}" fill="${sel?'var(--ink)':'var(--muted)'}">${short?x.b[0]:x.b}</text>`;
    if(x.pct==null) return;
    const y=Y(x.pct), h=y0-y, x1=X(x.mi)-w/2;
    svg+=`<path class="tbar" data-mi="${x.mi}" data-x="${x1}" data-w="${w}" data-y0="${y0}" data-h="${h}" d="${barD(x1,w,y0,h)}" fill="${sel?'url(#hatch)':x.mi===CUR?'url(#hatchO)':'#DCE8D3'}" ${x.mi===CUR&&!sel?'stroke="#0E7A47" stroke-width="1.5"':''}/>`;
    if(lab.has(x.mi)) svg+=`<text class="tlab" x="${X(x.mi)}" y="${y-7}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${sel?'var(--ink)':'var(--muted)'}">${f1(x.pct)}</text>`;
  });
  if(st.avg!=null) svg+=`<g class="avgl"><line x1="${m.l}" x2="${Wd-m.r}" y1="${Y(st.avg)}" y2="${Y(st.avg)}" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="5 4"/><line x1="${Wd-m.r-112}" x2="${Wd-m.r-94}" y1="8" y2="8" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${Wd-m.r}" y="12" text-anchor="end" font-size="11" font-weight="700" fill="var(--ink2)">Rata-rata ${f1(st.avg)}%</text></g>`;
  if(tgt!=null&&tgt<=ymax) svg+=`<g class="tgtl"><line x1="${m.l}" x2="${Wd-m.r}" y1="${Y(tgt)}" y2="${Y(tgt)}" stroke="var(--ora)" stroke-width="2"/><line x1="0" x2="16" y1="8" y2="8" stroke="var(--ora)" stroke-width="2"/><text x="21" y="12" font-size="11" font-weight="700" fill="#A4520C">Target ${f1(tgt)}% · ${st.full.filter(x=>I.dir>0?x.pct>=tgt:x.pct<=tgt).length}/${st.full.length} bulan</text></g>`;
  st.m.forEach(x=>{ if(x.pct==null) return; const prev=st.m[x.mi-1]; const dd=prev&&prev.pct!=null?x.pct-prev.pct:null;
    svg+=`<rect class="hit" data-mi="${x.mi}" x="${m.l+x.mi*bw}" y="${m.t-20}" width="${bw}" height="${ph+20+m.b}" fill="transparent" style="cursor:pointer"
      data-tip="${BLN_FULL[x.mi]} ${YEAR}${x.mi===CUR?' · sementara':''}|${f1(x.pct)}%|${fmt(x.n)} ${I.unit} (${fmt(x.d)})|${dd==null?'':`${dd>=0?'▲':'▼'} ${f1(Math.abs(dd))} poin dari ${BLN_FULL[x.mi-1]}`}"/>`; });
  el.innerHTML=svg+'</svg>';
  const gs=G(); const bars=[...el.querySelectorAll('.tbar')];
  if(gs&&animate){
    bars.forEach((b,i)=>{ const mi=b.dataset.mi, d=b.dataset, H1=+d.h, prev=S._prevBars[mi], o={h:prev??0};
      b.setAttribute('d',barD(+d.x,+d.w,+d.y0,o.h));
      gs.to(o,{h:H1,duration:.75,delay:prev!=null?0:i*.045,ease:'power3.out',onUpdate:()=>b.setAttribute('d',barD(+d.x,+d.w,+d.y0,o.h))}); });
    gs.from(el.querySelectorAll('.tlab'),{opacity:0,y:6,duration:.4,delay:.45,stagger:.05});
    const al=el.querySelector('.avgl line'); if(al) gs.fromTo(al,{attr:{x2:m.l}},{attr:{x2:Wd-m.r},duration:.9,delay:.3,ease:'power2.inOut'});
    if(al) gs.from(el.querySelector('.avgl text'),{opacity:0,duration:.4,delay:1});
    const tl=el.querySelector('.tgtl line'); if(tl) gs.fromTo(tl,{attr:{x2:m.l}},{attr:{x2:Wd-m.r},duration:.8,delay:.4,ease:'power2.inOut'});
  }
  S._prevBars={}; bars.forEach(b=>S._prevBars[b.dataset.mi]=+b.dataset.h);
}
function animCounts(root){
  root.querySelectorAll('.cnt').forEach(el=>{ const to=el.dataset.to; if(to==='') return; const id=el.dataset.id, v=Number(to), from=S._prevCnt[id]??0; S._prevCnt[id]=v; const gs=G();
    if(!gs){ el.textContent=f1(v); return; } const o={v:from}; gs.to(o,{v,duration:.9,ease:'power2.out',onUpdate:()=>el.textContent=f1(o.v)}); });
}
function animDash(first){
  const gs=G(); const root=$('#dash'); if(!root) return;
  drawTrend(true); animCounts(root);
  if(!gs) return;
  gs.from('#dash2 .rk .bar i, #dash2 .cmp .bar i',{width:0,duration:.8,stagger:.012,ease:'power3.out'});
  gs.from('#dash2 .avgtick',{opacity:0,duration:.3,delay:.6});
  gs.from('#dash2 .stack > div',{flexGrow:0,duration:.9,stagger:.06,ease:'power3.out'});
  if(!first) gs.from('#dash .stat',{y:6,opacity:.4,duration:.35,stagger:.04});
}
function updateDash(){ tip.classList.remove('show'); const d=$('#dash'), d2=$('#dash2'); if(!d) return; const tmp=document.createElement('div'); tmp.innerHTML=dashHtml(); d.replaceWith(tmp.children[0]); $('#dash2').replaceWith(tmp.children[0]); animDash(false); }
function updateDash2(){ const d2=$('#dash2'); if(!d2) return; const tmp=document.createElement('div'); tmp.innerHTML=dashHtml(); d2.replaceWith(tmp.children[1]); drawTrend(false);
  const gs=G(); if(gs){ gs.from('#dash2 .rk .bar i, #dash2 .cmp .bar i',{width:0,duration:.6,stagger:.01,ease:'power3.out'}); gs.from('#dash2 .stack > div',{flexGrow:0,duration:.7,stagger:.05,ease:'power3.out'}); } }

/* ---------- tooltip ---------- */
const tip=document.createElement('div'); tip.className='tip'; tip.setAttribute('role','tooltip'); document.body.appendChild(tip);
document.addEventListener('pointermove',e=>{ const t=e.target.closest('[data-tip]'); if(!t){ tip.classList.remove('show'); document.querySelectorAll('.tbar.hov').forEach(b=>b.classList.remove('hov')); return; }
  const [a,b,c,d]=t.dataset.tip.split('|'); tip.innerHTML=`<div style="opacity:.75;font-size:11.5px">${a}</div><div style="font-size:16px;font-weight:800">${b}</div>${c?`<div>${c}</div>`:''}${d?`<div style="opacity:.8">${d}</div>`:''}`;
  const x=Math.min(e.clientX+14, innerWidth-tip.offsetWidth-8), y=Math.max(8,e.clientY-tip.offsetHeight-12); tip.style.left=x+'px'; tip.style.top=y+'px'; tip.classList.add('show');
  if(t.classList.contains('hit')){ document.querySelectorAll('.tbar').forEach(b=>b.classList.toggle('hov',b.dataset.mi===t.dataset.mi)); } });
document.addEventListener('pointerleave',()=>tip.classList.remove('show'));
let _rz; window.addEventListener('resize',()=>{ clearTimeout(_rz); _rz=setTimeout(()=>drawTrend(false),120); });

/* ---------- router ---------- */
function render(){
  tip.classList.remove('show');
  if(!D.user){ $('#root').innerHTML=pLogin(); initSlider(); initGoogle(); return; }
  const h=(location.hash.slice(1)||'beranda'), [r,id,sub]=h.split('/');
  if(r==='login'){ location.hash='beranda'; return; }
  if(S.role!=='admin'&&r==='cari'){ S.fq=true; history.replaceState(null,'','#data'); render(); return; }
  if(r!=='warga'||id!==S.saved?.id) S.saved=null;
  if(S.role==='admin'&&['cari','data','kunjungan','pmt','periksa','kv'].includes(r)){ location.hash='beranda'; return; }
  if(S.role==='kader'&&['pengguna','kia','rujukan'].includes(r)){ location.hash='beranda'; return; }
  if(S.role==='bidan'&&['pengguna','pmt'].includes(r)){ location.hash='beranda'; return; }
  if(S.role!=='bidan'&&['kia','rujukan'].includes(r)){ location.hash='beranda'; return; }
  if(S.role!=='admin'&&r==='warga'&&!id){ location.hash='data'; return; }
  const page = r==='beranda'?(S.role==='admin'?pBerandaAdmin():S.role==='bidan'?pBerandaBidan():pBerandaKader())
    : r==='kia'?pKIA() : r==='rujukan'?pRujukan() : r==='defop'?pDefop()
    : r==='data'?pDataWarga() : r==='warga'?(!id?pWargaAdmin():pWarga(id))
    : r==='periksa'?pPeriksa(id,sub) : r==='kunjungan'?pKunjungan() : r==='kv'?pKV(id,sub)
    : r==='rekap'?(S.tab==='pmt'?pRekapPMT():S.tab==='sigizi'?pSigizi():S.tab==='hasil'?pHasil():S.tab==='imun'?pRekapImun():pRekap()) : r==='pmt'?pPMT() : r==='pengguna'?pPengguna() : pBerandaKader();
  $('#root').innerHTML=shell(h,page);
  const changed=S._route!==h; S._route=h;
  afterRender(r,changed);
  if(r==='periksa') refreshForm();
  if(r==='data'&&S.fq){ S.fq=false; const q=$('#dq'); if(q){ q.focus(); q.setSelectionRange(q.value.length,q.value.length); } }
  if(!document.activeElement||document.activeElement===document.body) window.scrollTo(0,0);
}
function afterRender(r,changed){
  const gs=G();
  if(r==='beranda'&&$('#dash')){ S._prevBars={}; S._prevCnt={}; animDash(true);
    if(gs){ document.querySelectorAll('.ring').forEach(el=>gs.from(el,{'--p':0,duration:1.2,ease:'power2.out',delay:.15}));
      document.querySelectorAll('.tile').forEach((el,i)=>gs.from(el,{opacity:0,scale:.94,duration:.35,delay:.3+i*.015})); } }
  if(gs&&changed){ gs.from('.main > *',{opacity:0,y:14,duration:.5,stagger:.06,ease:'power2.out',clearProps:'opacity,transform'});
    gs.from('.main .g4 > .card, .main .g5 > .card',{opacity:0,y:10,duration:.45,stagger:.05,delay:.1,clearProps:'opacity,transform'}); }
}
function fixGrid(){ const g=$('#fgrid'), a=$('#adm'); const m=matchMedia('(max-width:900px)').matches; if(g) g.style.gridTemplateColumns=m?'1fr':'minmax(0,1.5fr) minmax(0,1fr)'; if(a) a.style.gridTemplateColumns=m?'1fr':'minmax(0,1.4fr) minmax(0,1fr)'; }

window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});

document.addEventListener('click',e=>{
  if(e.target.id==='modal'){ tutupLuar(); return; }
  const t=e.target.closest('[data-dtab],[data-kia],[data-role],[data-act],[data-filter],[data-tab],[data-seg],[data-imun],[data-ind],[data-mi],[data-rpos]'); if(!t) return;
  if(t.dataset.ind){ S.ind=t.dataset.ind; updateDash(); return; }
  if(t.dataset.mi!=null&&t.dataset.mi!==undefined&&!t.dataset.seg){ S.mi=Number(t.dataset.mi); updateDash2(); return; }
  if(t.dataset.rpos){ S.dpos=S.dpos===t.dataset.rpos?null:t.dataset.rpos; updateDash(); window.scrollTo({top:$('#dash').offsetTop-60,behavior:RM?'auto':'smooth'}); return; }
  if(t.dataset.dtab){ S.dtab=t.dataset.dtab; render(); return; }
  if(t.dataset.kia){ S.kiaTab=t.dataset.kia; if(location.hash!=='#kia'){ location.hash='kia'; return; } render(); return; }
  if(t.dataset.filter!=null){ S.dw.kel=t.dataset.filter; S.dw.page=1; render(); return; }
  if(t.dataset.tab){ S.tab=t.dataset.tab; render(); return; }
  if(t.dataset.imun){ const k=t.dataset.imun, v=S.form.v, now=v.imun=v.imun||[], lalu=v.imunLalu=v.imunLalu||[];
    if(now.includes(k)){ now.splice(now.indexOf(k),1); lalu.push(k); } else if(lalu.includes(k)) lalu.splice(lalu.indexOf(k),1); else now.push(k);
    if(!now.length) delete v.imun; if(!lalu.length) delete v.imunLalu;
    $('#imunf').outerHTML=imunField(v); refreshForm(); return; }
  if(t.dataset.seg){ const k=t.dataset.seg; S.form.v[k]=S.form.v[k]===t.dataset.v?undefined:t.dataset.v;
    t.parentNode.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.v===S.form.v[k]); b.classList.toggle('bad', b.dataset.v===S.form.v[k]&&['Ya','Tidak lengkap'].includes(b.dataset.v)&&!['edu','ttd','kelas','pmt','kib','mbg','pmtb','gakin','bukuKia'].includes(k));});
    refreshForm(); return; }
  const a=t.dataset.act; if(!a) return;
  act(a,t).catch(apiFail);
});
async function act(a,t){
  const id=t.dataset.id;
  if(a==='mclose'){ const m=$('#mbox [data-act="wsave"]'); if(m) DR.del('w:'+(m.dataset.id||'baru')); closeModal(); return; }
  if(a==='drdel'){ DR.del('p:'+S.form.key); S.form={}; render(); toast('Draf dihapus'); return; }
  if(a==='kvdrdel'){ DR.del('k:'+S.kvf.key); S.kvf=null; render(); toast('Draf dihapus'); return; }
  if(a==='saveok'){ S.form.yakin=wajarSig(); await savePeriksa(t); return; }
  if(a==='gabung'){ await bukaGabung(t,S.form.pid,S.form.v,S.form.date,S.form.fromQ); return; }
  if(a==='qmerge'){ const it=OFF.q.find(x=>x.id===t.dataset.qid); if(!it) return; const y=it.payload, v={...y.data}; WARGA_ISI.forEach(k=>{ if(y[k]) v[k]=y[k]; }); await bukaGabung(t,y.wargaId,v,y.tanggal,it.id); return; }
  if(a==='qfix'){ const it=OFF.q.find(x=>x.id===t.dataset.qid); if(it){ const p=findW(it.payload.id||it.payload.baru); if(p) wargaForm(p); } return; }
  if(a==='qpakai'){ const it=OFF.q.find(x=>x.id===t.dataset.qid); if(!it) return; const w=await busy(t,fullW(it.data.id)); await pindahWarga(it.payload.baru,w.id); OFF.q=OFF.q.filter(x=>x!==it); await idb.set(offKey(),OFF.q); offRender(); render(); toast(`Isian dipindahkan ke data ${w.nama}`); offFlush(); return; }
  if(await offAct(a,t)) return;
  if(a==='reload'){ render(); return; }
  if(a==='slgo'||a==='slprev'||a==='slnext'){ slGo(a==='slgo'?+t.dataset.i:SL.i+(a==='slnext'?1:-1)); slArm(); return; }
  if(a==='slplay'){ SL.off=!SL.off; slPlayBtn(); slArm(); return; }
  if(a==='devlogin'){ const b=o=>btoa(JSON.stringify(o)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); // token uji: tanda tangan palsu, ditolak Google asli
    await doLogin(b({alg:'none'})+'.'+b({aud:CONFIG.CLIENT_ID,email:t.dataset.email,exp:Math.floor(Date.now()/1000)+3600})+'.dev'); return; }
  if(a==='logout'){ const n=offPending()+offFailed();
    if(n&&!t.dataset.force){ openModal(`<h2>Masih ada data belum terkirim</h2><p class="sub">${n} data pemeriksaan/kunjungan masih tersimpan di perangkat ini dan belum masuk ke server. Sebaiknya tunggu sampai ada internet dan status menjadi <b>Tersinkron</b>.</p><p class="muted mt12" style="font-size:13px">Bila tetap keluar, data itu tetap tersimpan di perangkat dan dikirim saat akun yang sama masuk lagi.</p><div class="mact"><button class="btn" data-act="mclose">Batal</button><button class="btn" data-act="logout" data-force="1">${ic('logout')}Tetap keluar</button></div>`); return; }
    try{ await api('logout'); }catch(e){} await offClearCache(); DR.clear(); endSession(''); return; }
  if(a==='closepromo'){ $('#promo').remove(); return; }
  if(a==='notif'){ const n=notifs(); openModal(`<h2>Notifikasi</h2>${n.length?`<div class="list mt12">${n.map(([t,h])=>`<a class="li" href="${h}" data-act="mclose">${ic('alert','muted')}<div class="grow">${t}</div>${ic('right','muted')}</a>`).join('')}</div>`:'<p class="sub">Tidak ada pemberitahuan baru.</p>'}<div class="mact"><button class="btn" data-act="mclose">Tutup</button></div>`); return; }
  if(a==='settings'){ const u=D.user; openModal(`<h2>Akun</h2><p class="sub">${esc(u.email)}</p><dl class="kv mt12"><dt>Nama</dt><dd>${esc(u.nama)}</dd><dt>Peran</dt><dd>${{kader:'Kader',bidan:'Bidan desa',petugas:'Petugas',admin:'Admin'}[u.peran]}</dd><dt>Posyandu</dt><dd>${u.peran==='admin'?'Semua':esc(u.posyandu.join(', '))}</dd></dl>${pwaBtn('btn pwa-l')}<div class="mact"><button class="btn" data-act="mclose">Tutup</button><button class="btn danger" data-act="logout">${ic('logout')}Keluar</button></div>`); return; }
  if(a==='kiaguide'){ S.dtab='kia'; location.hash='defop'; return; }
  if(a==='help'){ openModal(`<h2>Bantuan</h2><p class="sub">Kendala akun, data warga, atau rekap? Hubungi admin Puskesmas.</p><dl class="kv mt12"><dt>Admin</dt><dd>${esc(D.kontak||'Belum diisi admin (sheet Pengaturan → KONTAK_ADMIN)')}</dd><dt>Batas normal</dt><dd><a href="#defop" data-act="mclose" style="text-decoration:underline">Definisi operasional</a></dd></dl><div class="mact"><button class="btn" data-act="mclose">Tutup</button></div>`); return; }
  if(a==='devall'){ const ins=[...document.querySelectorAll('[data-dev]')]; ins.forEach(i=>i.checked=true); S.form.v.dev=ins.map(i=>+i.dataset.dev); S.form.v.devT=true; refreshForm(); return; }
  if(a==='clearpos'){ S.dpos=null; updateDash(); return; }
  if(a==='nik'){ const el=$('#nik'); el.textContent = el.textContent.includes('•')?t.dataset.nik:maskNik(t.dataset.nik); return; }
  /* status hamil & melahirkan */
  if(a==='hamil'){ const p=findW(id);
    if(t.dataset.v==='1'){ if(p.hamil) return; openModal(`<h2>Tandai sedang hamil</h2><p class="sub">${p.nama}</p>
      <div class="mrow"><label for="hm_hpht">HPHT</label><input id="hm_hpht" type="date" class="inp" max="${NOW_ISO}"></div>
      <div class="mrow"><label for="hm_bb">BB sebelum hamil <span class="muted">(kg)</span></label><input id="hm_bb" class="inp" inputmode="decimal" placeholder="opsional" value="${p.bbPra||''}"></div>
      <div class="mrow"><label for="hm_tb">Tinggi badan <span class="muted">(cm)</span></label><input id="hm_tb" class="inp" inputmode="decimal" placeholder="opsional" value="${p.tbIbu||''}"></div>
      <div class="hint mt8">HPHT = hari pertama haid terakhir, lihat Buku KIA.</div>
      <div class="mact"><button class="btn" data-act="mclose">Batal</button><button class="btn p" data-act="hamilok" data-id="${p.id}">${ic('check')}Simpan</button></div>`); return; }
    if(!p.hamil) return; confirmDel('Hapus status hamil?',`${p.nama} tidak lagi tercatat sebagai ibu hamil. Bila sudah melahirkan, pakai tombol “Tandai sudah melahirkan”.`,'hamiloff',`data-id="${p.id}"`); return; }
  if(a==='hamilok'){ const hpht=$('#hm_hpht').value; if(!hpht){ toast('Isi HPHT dulu',1); return; }
    const w=await busy(t,api('setHamil',{id,hamil:true,hpht,bbPra:numIn('#hm_bb'),tbIbu:numIn('#hm_tb')})); putW(w); closeModal(); render(); toast('Ditandai sedang hamil · formulir Ibu Hamil aktif'); return; }
  if(a==='hamiloff'){ const w=await busy(t,api('setHamil',{id,hamil:false})); putW(w); closeModal(); render(); toast('Status hamil dihapus'); return; }
  if(a==='lahir'){ const p=findW(id); openModal(`<h2>Tandai sudah melahirkan</h2><p class="sub">${p.nama}. Jadwal kunjungan nifas KF1–KF4 dihitung dari tanggal ini.</p><div class="mrow"><label for="lh_tgl">Tanggal melahirkan</label><input id="lh_tgl" type="date" class="inp" value="${NOW_ISO}" max="${NOW_ISO}"></div><div class="mact"><button class="btn" data-act="mclose">Batal</button><button class="btn p" data-act="lahirok" data-id="${id}">${ic('check')}Simpan</button></div>`); return; }
  if(a==='lahirok'){ const w=await busy(t,api('setMelahirkan',{id,tanggal:$('#lh_tgl').value})); putW(w); closeModal(); render(); toast('Tersimpan · jadwal KF aktif. Daftarkan bayinya sebagai warga baru.'); return; }
  /* warga baru / ubah */
  if(a==='qclear'){ const id=t.dataset.for; clearTimeout(_qT); setSearch(id,''); $('#'+id)?.focus(); return; }
  if(a==='pg'){ const k=t.dataset.k, st=S[k]; st.page=+t.dataset.p; render(); (document.querySelector('.ph')||document.body).scrollIntoView({block:'start'}); return; }
  if(a==='wdel'){ const p=findW(id)||(D.aw?.res?.rows||[]).find(x=>x.id===id); if(!p) return;
    openModal(`<h2>Hapus data warga?</h2><p class="sub">${esc(p.nama)}${p.nik?` · NIK ${maskNik(p.nik)}`:''}${p.pos?` · ${esc(p.pos)}`:''}</p>
      <p class="mt8" style="font-size:14px">Warga dikeluarkan dari daftar dan dari rekap bulan berikutnya. Riwayat pemeriksaan yang sudah ada tetap tersimpan di spreadsheet (status <b>Aktif = Tidak</b>), jadi admin masih bisa memulihkannya dengan mengubah kolom Aktif menjadi Ya.</p>
      <div class="mrow mt12"><label for="wd_alasan">Alasan</label><select id="wd_alasan" class="inp"><option>Pindah domisili</option><option>Meninggal dunia</option><option>Data ganda</option><option>Salah input</option><option>Lainnya</option></select></div>
      <div class="mact"><button class="btn" data-act="mclose">Batal</button><button class="btn danger" data-act="wdelok" data-id="${p.id}">${ic('trash')}Hapus warga</button></div>`); return; }
  if(a==='wdelok'&&findW(id)?._pending){ OFF.q=OFF.q.filter(x=>x.payload.wargaId!==id&&x.payload.baru!==id); await idb.set(offKey(),OFF.q); W=W.filter(x=>x.id!==id); offRender(); closeModal(); location.hash='data'; toast('Warga yang belum terkirim dihapus dari perangkat'); return; }
  if(a==='hamil'&&findW(id)?._pending){ toast('Data warga ini belum terkirim. Status hamil bisa diisi setelah ada internet.',1); return; }
  if(a==='wdelok'){ const p=findW(id)||(D.aw?.res?.rows||[]).find(x=>x.id===id); await busy(t,api('nonaktifWarga',{id,alasan:$('#wd_alasan').value}));
    W=W.filter(x=>x.id!==id); Object.keys(LOAD).forEach(k=>{ if(k.startsWith('aw:')) delete LOAD[k]; }); invalidate('rekap'); closeModal();
    if(location.hash.startsWith('#warga/')) location.hash=S.role==='admin'?'warga':'data'; else render();
    toast(`${p?p.nama:'Warga'} dihapus dari daftar`); return; }
  if(a==='lihatbelum'){ S.dw={...S.dw,q:'',kel:'',input:'belum',page:1}; return; }
  if(a==='newwarga'){ wargaForm(null); return; }
  if(a==='editwarga'){ wargaForm(findW(id)||await busy(t,fullW(id),'Memuat…')); return; }
  if(a==='wsave'){ const o=wargaFormData(); if(!o) return; const dk='w:'+(o.id||'baru'), lama=o.id&&findW(o.id);
    if(!o.id||lama?._pending){ // baru: bila tidak ada internet, simpan di perangkat dengan ID sementara
      o.baru=lama?o.id:'WL'+Date.now().toString(36)+Math.random().toString(36).slice(2,8); if(lama) delete o.id;
      let w=null; if(!lama){ try{ w=await busy(t,api('saveWarga',o)); }catch(e){ if(e.code!=='NETWORK') throw e; } }
      if(!w){ const old=OFF.q.find(x=>x.action==='saveWarga'&&x.payload.baru===o.baru);
        const it=await offQueue('saveWarga',o,`Warga baru ${o.nama}`,old?.id); const p=putW(wargaLokal(o)); p._pending=it.id; if(lama){ p.hist=lama.hist; p.kv=lama.kv; }
        DR.del(dk); closeModal(); toast('Warga tersimpan di perangkat · dikirim otomatis saat online'); if(location.hash==='#warga/'+p.id) render(); else location.hash='warga/'+p.id; offFlush(); return; }
      o._w=w; }
    const w=o._w||await busy(t,api('saveWarga',o)); DR.del(dk); const p=putW(w); if(S.role==='admin'){ Object.keys(LOAD).forEach(k=>{ if(k.startsWith('aw:')) delete LOAD[k]; }); } closeModal(); toast(o.id?'Data warga diperbarui':'Warga baru tersimpan'); invalidate('rekap'); if(location.hash==='#warga/'+p.id) render(); else location.hash='warga/'+p.id; return; }
  /* pemeriksaan */
  if(a==='save'){ await savePeriksa(t); return; }
  if(a==='hdel'){ const p=findW(id), h=p.hist.find(x=>x.id===t.dataset.hid); confirmDel('Hapus data pemeriksaan?',`Data ${ymLabel(h.ym)} milik ${p.nama} akan dihapus dari riwayat dan rekap bulan itu. Tindakan ini tidak bisa dibatalkan.`,'hdelok',`data-id="${p.id}" data-hid="${h.id}"`); return; }
  if(a==='hdelok'){ const p=findW(id), hid=t.dataset.hid, h=p.hist.find(x=>x.id===hid);
    if(hid.startsWith('q:')){ OFF.q=OFF.q.filter(x=>x.id!==hid.slice(2)); await idb.set(offKey(),OFF.q); offRender(); p.hist=p.hist.filter(x=>x.id!==hid); S.form={}; closeModal(); render(); toast(`Data ${ymLabel(h.ym)} yang belum terkirim dihapus`); return; }
    const r=await busy(t,api('deletePemeriksaan',{id:hid}));
    p.hist=p.hist.filter(x=>x.id!==hid); putW(r.warga); invalidate('rekap'); S.form={}; closeModal(); render(); toast(`Data ${ymLabel(h.ym)} dihapus`); return; }
  /* kunjungan rumah */
  if(a==='kvb'){ S.kvf.bertemu=t.dataset.v; t.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===t)); return; }
  if(a==='kvdel'){ confirmDel('Hapus kunjungan rumah?',`Kunjungan ${fmtD(new Date(t.dataset.t))} ${t.dataset.t.slice(0,4)} ke ${findW(id).nama} akan dihapus dari riwayat dan rekap. Tindakan ini tidak bisa dibatalkan.`,'kvdelok',`data-id="${id}" data-kid="${t.dataset.kid}"`); return; }
  if(a==='kvdelok'){ await busy(t,api('deleteKunjungan',{id:t.dataset.kid})); DR.del('k:'+id+'/'+t.dataset.kid); invalidate('kv'); invalidate('rekap'); invalidate('det:'+id); closeModal(); render(); toast('Kunjungan rumah dihapus'); return; }
  if(a==='savekv'){ await saveKV(t,id); return; }
  /* rujukan (bidan) */
  if(a==='reloadrj'){ D.rujukan=await busy(t,api('listRujukan')); render(); return; }
  if(a==='tl'){ const r=D.rujukan.find(x=>x.id===id); openModal(`<h2>Tindak lanjut rujukan</h2><p class="sub">${esc(r.nama)} · ${esc(r.alasan)}</p><div class="mrow" style="grid-template-columns:1fr"><label for="tl_txt">Catatan tindak lanjut</label><textarea id="tl_txt" class="inp" rows="3" placeholder="Contoh: sudah diperiksa di Pustu, diberi TTD, kontrol 2 minggu"></textarea></div><div class="mact"><button class="btn" data-act="mclose">Batal</button><button class="btn p" data-act="tlok" data-id="${id}">${ic('check')}Simpan</button></div>`); return; }
  if(a==='tlok'){ const u=await busy(t,api('updateRujukan',{id,status:'Selesai',tindakLanjut:$('#tl_txt').value.trim()})); Object.assign(D.rujukan.find(x=>x.id===id),u); closeModal(); render(); toast('Rujukan ditandai sudah ditindaklanjuti'); return; }
  if(a==='tlundo'){ const u=await busy(t,api('updateRujukan',{id,status:'Baru'})); Object.assign(D.rujukan.find(x=>x.id===id),u); render(); return; }
  /* PMT */
  if(a==='pmtedit'){ S.pmtEdit=id; render(); $('#pmtcard')?.scrollIntoView({behavior:'smooth',block:'start'}); return; }
  if(a==='pmtcancel'){ S.pmtEdit=null; render(); return; }
  if(a==='pmtdel'){ const r=D.pmt.find(x=>x.id===id); confirmDel('Hapus data PMT?',`PMT ${ymLabel(r.bulan)} (${esc(r.nama||r.jenis)}) akan dihapus dari riwayat dan rekap PMT. Tindakan ini tidak bisa dibatalkan.`,'pmtdelok',`data-id="${id}"`); return; }
  if(a==='pmtdelok'){ const r=D.pmt.find(x=>x.id===id); await busy(t,api('deletePmt',{id})); D.pmt=D.pmt.filter(x=>x.id!==id); if(S.pmtEdit===id) S.pmtEdit=null; invalidate('rekap'); closeModal(); render(); toast(`PMT ${ymLabel(r.bulan)} dihapus`); return; }
  if(a==='savepmt'){ const bulan=$('#pm_th').value+'-'+$('#pm_bl').value; if(!/^\d{4}-\d{2}$/.test(bulan)||bulan>YM_NOW){ toast('Pilih bulan yang sudah berjalan',1); return; } const r={id:S.pmtEdit||undefined,bulan,jenis:$('#pm_jenis').value,nama:$('#pm_nama').value.trim(),biaya:+$('#pm_biaya').value||0,porsi:+$('#pm_porsi').value||0,sumber:$('#pm_sumber').value};
    if(r.jenis!=='Tidak ada'&&!r.nama){ toast('Isi nama PMT dulu',1); $('#pm_nama').focus(); return; }
    if(r.biaya<0||r.porsi<0){ toast('Biaya dan jumlah tidak boleh negatif',1); return; }
    if(r.id&&D.pmt.some(x=>x.pos===MY_POS&&x.bulan===r.bulan&&x.id!==r.id)){ toast(`PMT ${ymLabel(r.bulan)} sudah ada · pilih bulan lain`,1); return; }
    const x=await busy(t,api('savePmt',r)); D.pmt=D.pmt.filter(y=>y.id!==x.id); D.pmt.push(x); S.pmtEdit=null; invalidate('rekap'); render();
    toast(r.id?`PMT ${ymLabel(x.bulan)} diperbarui`:x.replaced?`PMT ${ymLabel(x.bulan)} sudah ada · data diperbarui`:`PMT ${ymLabel(x.bulan)} tersimpan`); return; }
  /* admin */
  if(a==='asearch'){ const q=$('#aq').value.trim(), pos=$('#apos').value; S.aq=q; S.apos=pos; if(!q&&!pos){ toast('Ketik NIK/nama atau pilih Posyandu',1); return; } const r=await busy(t,api('searchWarga',{q,pos})); S.asr=r.map(x=>putW(x)); render(); return; }
  if(a==='impor'){ await runImport(); return; }
  if(a==='useradd'||a==='useredit'){ userForm(a==='useredit'?D.users[+t.dataset.i]:null); return; }
  if(a==='usave'){ const o=userFormData(); if(!o) return; await busy(t,api('saveUser',o)); D.users=await api('listUsers'); closeModal(); render(); toast('Pengguna tersimpan'); return; }
  if(a==='userdel'){ const u=D.users[+t.dataset.i]; confirmDel('Hapus pengguna?',`${esc(u.email)} tidak bisa masuk lagi. Data yang sudah diinput tetap tersimpan.`,'userdelok',`data-i="${t.dataset.i}"`); return; }
  if(a==='userdelok'){ const u=D.users[+t.dataset.i]; await busy(t,api('deleteUser',{email:u.email})); D.users=D.users.filter(x=>x!==u); closeModal(); render(); toast('Pengguna dihapus'); return; }
  if(a==='urevoke'){ await busy(t,api('revokeSessions',{email:t.dataset.email})); toast('Akun dikeluarkan dari semua perangkat'); return; }
  if(a==='csv'){ downloadCSV(); return; }
  if(a==='sgdl'){ await downloadSigizi(t); return; }
  if(a==='hpdl'){ await downloadHasil(t); return; }
}

let _qT=null;
/** Terapkan kata kunci pencarian lalu gambar ulang tanpa kehilangan fokus/posisi kursor. */
function setSearch(id,v){
  if(id==='dq'){ S.dw.q=v; S.dw.page=1; } else { S.aw.q=v.trim(); S.aw.page=1; }
  const el=$('#'+id), pos=el&&document.activeElement===el?el.selectionStart:null;
  render(); const n=$('#'+id); if(n&&pos!==null){ n.focus(); n.setSelectionRange(pos,pos); }
}
document.addEventListener('input',e=>{
  if(['dq','aq'].includes(e.target.id)){ // pencarian: tunggu 300 ms setelah berhenti mengetik (debounce) baru menyaring
    const el=e.target, v=el.value; el.parentNode.querySelector('.sclear').hidden=!v;
    clearTimeout(_qT); _qT=setTimeout(()=>setSearch(el.id,v), el.id==='aq'?400:250); return; }
  if(e.target.dataset.k){ const v=e.target.value; S.form.v[e.target.dataset.k]= v===''?undefined:Number(v); refreshForm(); }
  if(e.target.dataset.bh){ const l=S.form.v.bh=S.form.v.bh||[]; const o=e.target.dataset.bh; e.target.checked?l.push(o):l.splice(l.indexOf(o),1);
    if(l.length&&S.form.v.rujuk!=='Ya'){ S.form.v.rujuk='Ya'; document.querySelectorAll('[data-seg="rujuk"]').forEach(b=>{b.classList.toggle('on',b.dataset.v==='Ya'); b.classList.toggle('bad',b.dataset.v==='Ya');}); toast('Tanda bahaya dicentang · "Dirujuk ke Puskesmas" otomatis Ya'); }
    refreshForm(); return; }
  if(e.target.dataset.dev){ const l=S.form.v.dev=S.form.v.dev||[]; const o=+e.target.dataset.dev; e.target.checked?l.push(o):l.splice(l.indexOf(o),1); S.form.v.devT=true; refreshForm(); return; }
  if(e.target.dataset.ck){ const l=S.form.v.lay=S.form.v.lay||[]; const o=e.target.dataset.ck; e.target.checked?l.push(o):l.splice(l.indexOf(o),1); }
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!$('#modal').hidden) tutupLuar();
  if(e.key==='Enter'&&e.target.matches?.('#pform input[type=number]')){ e.preventDefault(); const L=[...document.querySelectorAll('#pform input[type=number]')].filter(x=>x.offsetParent), n=L[L.indexOf(e.target)+1]; n?n.focus():e.target.blur(); } if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('a[role="button"][data-act]')){ e.preventDefault(); e.target.click(); } });
document.addEventListener('submit',e=>e.preventDefault());
document.addEventListener('click',e=>{ const b=e.target.closest('#wf_jk button, #wf_gakin button, #wf_bukuKia button'); if(!b) return; const lepas=b.classList.contains('on')&&b.parentNode.id!=='wf_jk'; b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b&&!lepas)); });
document.addEventListener('change',e=>{ const id=e.target.id;
  const pk=e.target.dataset?.pgsize; if(pk){ const st=S[pk]; st.size=+e.target.value; st.page=1; render(); return; }
  if(id==='dinput'){ S.dw.input=e.target.value; S.dw.page=1; render(); return; }
  if(['apos','adesa','akel','ainput'].includes(id)){ const k={apos:'pos',adesa:'desa',akel:'kel',ainput:'input'}[id]; S.aw[k]=e.target.value; if(k==='pos') S.aw.desa=''; S.aw.page=1; render(); return; }
  if(id==='uf_peran'){ const w=$('#uf_posw'); if(w) w.hidden=e.target.value==='admin'; }
  if(id==='pos'){ S.pos=e.target.value; render(); }
  if(id==='rm'){ S.rm=e.target.value; render(); }
  if(id==='pm_th'){ const b=$('#pm_bl'), v=b.value; b.innerHTML=pmBlnOpts(+e.target.value,v); if(b.value!==v) b.value=YM_NOW.slice(5); } // bulan yang belum tiba → bulan berjalan
  if(id==='ry'){ S.ry=+e.target.value; S.rm=null; render(); }
  if(id==='f_tgl'){ const v=e.target.value; if(!v||v>NOW_ISO){ toast('Tanggal tidak boleh kosong atau di masa depan',1); e.target.value=S.form.date; return; } S.form.date=v; refreshForm(); }
  if(id==='impf'&&e.target.files[0]) readImport(e.target.files[0]);
});
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&['dq','aq'].includes(e.target.id)){ clearTimeout(_qT); setSearch(e.target.id,e.target.value); } if(e.key==='Escape'&&['dq','aq'].includes(e.target.id)&&e.target.value){ e.target.value=''; setSearch(e.target.id,''); } if(e.key==='Enter'&&e.target.closest?.('.upill')) act('settings',e.target).catch(apiFail); });
document.addEventListener('dragover',e=>{ if(e.target.closest('.drop')) e.preventDefault(); });
document.addEventListener('drop',e=>{ const d=e.target.closest('.drop'); if(!d) return; e.preventDefault(); const f=e.dataTransfer.files[0]; if(f) readImport(f); });
function downloadCSV(){
  const csvq=v=>{ let x=String(v??''); if(typeof v==='string'&&/^[=+\-@\t\r]/.test(x)) x="'"+x; return /[",\n;]/.test(x)?`"${x.replace(/"/g,'""')}"`:x; };
  let lines, name;
  if(S.tab==='imun'){
    const X=imunRows(); if(!X){ toast('Tidak ada data untuk diunduh',1); return; }
    const r=(nm,u,o)=>[nm,u,o.c.L,o.c.P,o.c.L+o.c.P,o.t.L,o.t.P,o.t.L+o.t.P].map(csvq).join(',');
    lines=[['Antigen','Umur (bulan)','Bulan ini L','Bulan ini P','Bulan ini Jml','Kumulatif L','Kumulatif P','Kumulatif Jml'].join(','),...X.ant.map(a=>r(a.k,a.a,a)),r('Balita diimunisasi','',X.anak),r('Imunisasi dasar lengkap','',X.idl)];
    name=`Rekap_Imunisasi_${sgPos().replace(/\W+/g,'_')}_${S.rm}.csv`;
  } else if(S.tab==='pmt'){
    const scope=S.role==='kader'?[MY_POS]:S.role==='bidan'?BIDAN_POS:(S.pos!=='Semua'?[S.pos]:POSN);
    lines=[['No','Nama Posyandu','Bulan','Jenis PMT','Nama PMT','Biaya','Jumlah PMT','Sumber Dana'].join(','),...scope.map((p,i)=>{ const r=((RY()===YEAR?D.pmt:D.pmtY[RY()])||[]).find(x=>x.pos===p&&x.bulan===S.rm)||{}; return [i+1,p,ymLabel(S.rm),r.jenis||'',r.nama||'',r.biaya??'',r.porsi??'',r.sumber||''].map(csvq).join(','); })];
    name=`Rekap_PMT_${S.rm}.csv`;
  } else {
    const T=TABS[S.tab], rs=rows(), cols=T.groups.flatMap(([g,c])=>c.map(x=>`${g} - ${x}`));
    if(!rs.length){ toast('Tidak ada data untuk diunduh',1); return; }
    lines=[['No','Nama Posyandu','Bulan',...cols].map(csvq).join(','),...rs.map((r,i)=>[i+1,r.p,r.m,...r.v].map(csvq).join(',')),['JUMLAH','','',...rs[0].v.map((_,i)=>sumCol(rs,i))].map(csvq).join(',')];
    name=`Rekap_${T.label.replace(/\W+/g,'_')}_${S.rm}.csv`;
  }
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['﻿'+lines.join('\n')],{type:'text/csv'})); a.download=name; a.click();
  toast('Rekap diunduh dengan susunan kolom seperti spreadsheet');
}

/* ================= sambungan ke server ================= */
const invalidate = key => { delete LOAD[key]; if(key==='rekap'||key==='pmt') Object.keys(LOAD).forEach(k=>{ if(k.startsWith(key==='rekap'?'rekapY:':'pmtY:')||(key==='rekap'&&/^(sg|im|hp):/.test(k))) delete LOAD[k]; }); };
const numIn = sel => { const v=($(sel)?.value||'').trim().replace(',','.'); return v===''||isNaN(+v)?null:+v; };
/** Tombol sedang bekerja: spinner + teks "Menyimpan…/Memproses…"; sukses/gagal tampil sebagai toast oleh pemanggil/apiFail. */
async function busy(btn,promise,label){
  const h=btn.innerHTML, txt=label||(/simpan|tambah|kirim/i.test(btn.textContent)?'Menyimpan…':/hapus/i.test(btn.textContent)?'Menghapus…':'Memproses…');
  btn.disabled=true; btn.classList.add('busy'); btn.setAttribute('aria-busy','true');
  if(btn.textContent.trim()) btn.innerHTML=`<span class="spin sm" aria-hidden="true"></span>${txt}`;
  try { return await promise; } finally { if(btn.isConnected){ btn.disabled=false; btn.classList.remove('busy'); btn.removeAttribute('aria-busy'); btn.innerHTML=h; } }
}
function apiFail(err){
  console.error(err);
  if(err&&err.code==='AUTH'){ endSession(err.message); return; }
  toast(esc(err&&err.message||'Terjadi kesalahan'),1);
}
function endSession(msg){
  if(msg&&D.user) S.back={u:D.user.email,h:location.hash}; // setelah masuk lagi, kembali ke halaman yang sama; isian ada di draf
  API.session=null; saveSession(null); D.user=null; S.loginMsg=msg||''; Object.keys(LOAD).forEach(k=>delete LOAD[k]);
  W=[]; D.rekap=D.pmt=D.rujukan=D.kunjungan=D.users=null; S.form={}; S.kvf=null; closeModal();
  try{ window.google?.accounts?.id?.disableAutoSelect(); }catch(e){}
  if(location.hash) history.replaceState(null,'',location.pathname); render();
}
async function boot(){ applyBoot(await api('boot')); await bootAfter(); }
/** Pasang data boot ke state. keep=true: muat ulang di belakang layar, riwayat warga yang sudah dibuka tetap dipakai. */
function applyBoot(b,keep){
  const old=keep?new Map(W.filter(p=>p._det).map(p=>[p.id,p])):null;
  setNow(b.today); S.rm=YM_NOW; S.mi=Math.max(0,LAST_FULL);
  D.user=b.user; D.puskesmas=b.puskesmas; D.kontak=b.kontak; D.counts=b.counts||{}; D.targets=b.targets||{}; S.target={}; Object.keys(D.targets).forEach(k=>{ if(typeof D.targets[k]==='number') S.target[k]=D.targets[k]; });
  S.peran=b.user.peran; S.role=b.user.peran==='petugas'?'bidan':b.user.peran; POSN=b.posyandu; MY_POS=S.role==='kader'?(b.user.posyandu[0]||''):''; BIDAN_POS=S.role==='bidan'?b.user.posyandu:[];
  W=(b.warga||[]).map(normW);
  if(old) W.forEach(p=>{ const o=old.get(p.id); if(o){ p.hist=o.hist; p.kv=o.kv; p._det=true; } });
  S._boot=b;
}
async function bootAfter(){ const b=S._boot;
  if(S.role==='bidan'){ try{ D.rujukan=await api('listRujukan'); }catch(e){ if(e.code!=='NETWORK') throw e; D.rujukan=D.rujukan||[]; } }
  await offInit(b.user.email); pasangTertunda();
  if(b._offline) setTimeout(()=>toast(`Mode offline · memakai data tersimpan ${new Date(b._t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}`),400);
}
async function doLogin(idToken){
  setLoginMsg('<div class="row mt16" style="gap:10px"><div class="spin sm"></div><span class="muted">Memeriksa akun…</span></div>');
  try {
    const r=await api('login',{idToken});
    API.session=r.session; saveSession({session:r.session,exp:Date.now()+(r.ttl-120)*1000});
    $('#root').innerHTML=splash('Menyiapkan data…');
    const dulu=offUserLS(), h=location.hash; await boot(); S.loginMsg='';
    const ke=S.back?(S.back.u===D.user.email?S.back.h:''):(dulu===D.user.email&&/^#(periksa|kv|warga)\//.test(h)?h:''); S.back=null;
    history.replaceState(null,'',ke||'#beranda'); render();
  } catch(err){ API.session=null; saveSession(null); D.user=null; S.loginMsg=err.message; render(); }
}
function setLoginMsg(html){ const el=$('#lmsg'); if(el) el.innerHTML=html; }
const splash = t => `<div class="splash"><div>${LOGO.v}<div class="spin mt16" style="margin:16px auto 0"></div><div class="muted mt12">${t}</div></div></div>`;
let _gInit=false;
function initGoogle(){
  const el=$('#gbtn'); if(!el) return;
  if(CONFIG.DEV_EMAILS){ el.remove(); return; }
  if(!CONFIG.CLIENT_ID){ el.innerHTML=`<div class="alert">${ic('alert')}<div>CLIENT_ID belum diisi di <b>config.js</b>.</div></div>`; return; }
  const go=(n=0)=>{ if(!window.google?.accounts?.id){ if(n<50) setTimeout(()=>go(n+1),200); else el.innerHTML='<div class="alert">Tidak dapat memuat Google Sign-In. Periksa koneksi internet lalu muat ulang halaman.</div>'; return; }
    if(!_gInit){ google.accounts.id.initialize({client_id:CONFIG.CLIENT_ID,callback:resp=>doLogin(resp.credential),auto_select:!S.loginMsg,cancel_on_tap_outside:true,use_fedcm_for_prompt:true}); _gInit=true; }
    if(!$('#gbtn')) return;
    google.accounts.id.renderButton($('#gbtn'),{theme:'outline',size:'large',text:'signin_with',shape:'pill',locale:'id',width:Math.min(360,$('#gbtn').clientWidth||320)});
    if(!S.loginMsg) google.accounts.id.prompt(); };
  go();
}
const IDLE_MS=60*60*1000; let _lastAct=Date.now();
['click','keydown','touchstart','input'].forEach(ev=>document.addEventListener(ev,()=>{ _lastAct=Date.now(); },{passive:true,capture:true}));
setInterval(()=>{ if(API.session&&Date.now()-_lastAct>IDLE_MS) endSession('Sesi berakhir karena tidak ada aktivitas selama 60 menit. Silakan masuk lagi.'); },60000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&API.session&&Date.now()-_lastAct>IDLE_MS) endSession('Sesi berakhir karena tidak ada aktivitas selama 60 menit. Silakan masuk lagi.'); });
async function start(){
  const x=loadSession()||(!navigator.onLine?loadSessionRaw():null); // offline: tetap buka dengan data tersimpan walau sesi lama
  if(x){ API.session=x.session;
    // stale-while-revalidate: tampilkan data tersimpan di perangkat dulu (instan), lalu perbarui dari server di belakang layar
    const u=offUserLS(), c=u&&navigator.onLine?await idb.get('c|'+u+'|boot|{}').catch(()=>null):null;
    if(c&&c.d&&c.d.user&&Date.now()-c.t<7*864e5){
      try { applyBoot(c.d); await offInit(c.d.user.email); pasangTertunda(); render(); revalidateBoot(); return; } catch(e){ console.warn('cache boot dilewati',e); }
    }
    $('#root').innerHTML=splash('Memuat data…');
    try { await boot(); } catch(err){ D.user=null;
      if(err.code==='NETWORK'){ API.session=null; S.loginMsg='Tidak ada koneksi internet dan belum ada data tersimpan di perangkat ini. Sambungkan internet lalu muat ulang.'; }
      else { API.session=null; saveSession(null); if(err.code!=='AUTH') S.loginMsg=err.message; } } }
  render();
}
async function revalidateBoot(){
  try {
    applyBoot(await api('boot'),true); await bootAfter();
    const typing=document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if(!typing&&!$('#modal:not([hidden]), .modal.show')) render(); // jangan ganggu isian yang sedang diketik
  } catch(err){ if(err.code==='AUTH') apiFail(err); else if(err.code!=='NETWORK') console.warn(err); }
}
function notifs(){ const n=[];
  if(S.role==='kader'){ const b=W.filter(p=>p.flags.some(f=>f[0]==='bad')).length; if(b) n.push([`${b} warga punya hasil di luar batas normal`,'#beranda']);
    const r=W.filter(p=>p.rujuk).length; if(r) n.push([`${r} warga dirujuk dan belum ditindaklanjuti bidan`,'#data']);
    const kk=W.filter(p=>isNeo(p)||isNifas(p)).length; if(kk) n.push([`${kk} bayi / ibu nifas dalam masa kunjungan KN/KF`,'#kunjungan']);
    if(D.pmt&&!D.pmt.some(x=>x.pos===MY_POS&&x.bulan===YM_NOW)) n.push([`PMT ${PERIODE} belum diisi`,'#pmt']); }
  if(S.role==='bidan'){ const o=rujukOpen().length; if(o) n.push([`${o} rujukan dari kader belum ditindaklanjuti`,'#rujukan']); }
  if(S.role==='admin'&&D.rekap){ const b=POSN.filter(p=>statusOf(p)==='none').length; if(b) n.push([`${b} Posyandu belum input ${PERIODE}`,'#beranda']); }
  return n; }

/* ---------- warga: tambah / ubah ---------- */
function wargaForm(p){
  const r={...(p?p._raw:{})}, dk='w:'+(p?.id||'baru'), dr=DR.get(dk); if(dr) Object.assign(r,dr.r); const posOpts=S.role==='kader'?[MY_POS]:S.role==='bidan'?BIDAN_POS:POSN;
  const f=(k,l,attrs='')=>`<div class="mrow"><label for="wf_${k}">${l}</label><input id="wf_${k}" class="inp" value="${esc(r[k]??'')}" ${attrs}></div>`;
  const seg=(k,l)=>`<div class="mrow"><label>${l}</label><div class="seg" id="wf_${k}">${['Ya','Tidak'].map(x=>`<button type="button" data-v="${x}" class="${r[k]===x?'on':''}">${x}</button>`).join('')}</div></div>`;
  openModal(`<h2>${p?'Ubah data warga':'Warga baru'}</h2><p class="sub">${p?esc(r.nama):'Satu NIK hanya boleh terdaftar sekali'}</p>${dr?`<div class="alert info mt8">${ic('refresh')}<div>Isian yang belum disimpan sudah dikembalikan. Ketuk Batal untuk menghapusnya.</div></div>`:''}
    ${f('nik','NIK','inputmode="numeric" maxlength="16" placeholder="16 digit"')}
    ${f('nama','Nama lengkap','autocomplete="off"')}
    <div class="mrow"><label for="wf_lahir">Tanggal lahir</label><input id="wf_lahir" type="date" class="inp" max="${NOW_ISO}" value="${esc(r.lahir||'')}"></div>
    <div class="mrow"><label>Jenis kelamin</label><div class="seg" id="wf_jk">${['L','P'].map(x=>`<button type="button" data-v="${x}" class="${r.jk===x?'on':''}">${x==='L'?'Laki-laki':'Perempuan'}</button>`).join('')}</div></div>
    ${f('nkk','No KK','inputmode="numeric" maxlength="16" placeholder="opsional"')}
    ${f('ortu','Nama ibu / orang tua','placeholder="untuk bayi/balita"')}
    ${f('nikIbu','NIK ibu','inputmode="numeric" maxlength="16" placeholder="untuk bayi/balita"')}
    ${seg('gakin','Keluarga miskin (gakin)')}
    ${seg('bukuKia','Punya Buku KIA (balita)')}
    ${f('alamat','Alamat / dusun')}
    ${f('rtrw','RT/RW','placeholder="02/01"')}
    ${f('desa','Desa')}
    <div class="mrow"><label for="wf_pos">Posyandu</label><select id="wf_pos" class="inp" ${posOpts.length<2?'disabled':''}>${posOpts.map(x=>`<option ${x===(r.pos||posOpts[0])?'selected':''}>${x}</option>`).join('')}</select></div>
    ${f('hp','No HP / WA','inputmode="tel" placeholder="08…"')}
    <details class="mt12"><summary class="muted" style="cursor:pointer">Data lahir (untuk bayi)</summary>${f('bbLahir','BB lahir (kg)','inputmode="decimal"')}${f('pbLahir','PB lahir (cm)','inputmode="decimal"')}</details>
    <div class="mact"><button class="btn" data-act="mclose">Batal</button><button class="btn p" data-act="wsave" ${p?`data-id="${p.id}"`:''}>${ic('check')}Simpan</button></div>`);
  MKOTOR=!!dr;
}
function wargaIsi(){
  const v=k=>($('#wf_'+k)?.value||'').trim(), jk=$('#wf_jk button.on')?.dataset.v;
  const o={id:$('[data-act="wsave"]').dataset.id, nik:v('nik').replace(/\D/g,''), nama:v('nama'), lahir:v('lahir'), jk, nkk:v('nkk').replace(/\D/g,''), ortu:v('ortu'), alamat:v('alamat'), rtrw:v('rtrw'), desa:v('desa'), pos:v('pos'), hp:v('hp'), bbLahir:v('bbLahir').replace(',','.'), pbLahir:v('pbLahir').replace(',','.'),
    nikIbu:v('nikIbu').replace(/\D/g,''), gakin:$('#wf_gakin button.on')?.dataset.v||'', bukuKia:$('#wf_bukuKia button.on')?.dataset.v||''};
  return o;
}
function wargaFormData(){
  const o=wargaIsi(), jk=o.jk, kembar=W.find(x=>x.nik===o.nik&&x.id!==o.id);
  const err = kembar?`NIK sudah terdaftar atas nama ${kembar._raw?.nama||''}`: o.nik.length!==16?'NIK harus 16 digit':o.nama.length<2?'Isi nama lengkap':!o.lahir?'Isi tanggal lahir':o.lahir>NOW_ISO?'Tanggal lahir di masa depan':!jk?'Pilih jenis kelamin':(o.nkk&&o.nkk.length!==16)?'No KK harus 16 digit':(o.nikIbu&&o.nikIbu.length!==16)?'NIK ibu harus 16 digit':'';
  if(err){ toast(esc(err),1); return null; }
  return o;
}

/* ---------- simpan pemeriksaan ---------- */
function flagsFrom(r,v){ const f=[];
  Object.keys(r).forEach(k=>{ if(k.startsWith('_')) return; const x=r[k]; if(x.tone==='bad'||x.tone==='warn') f.push([x.tone,k==='bahaya'&&v.bh?`Tanda bahaya: ${v.bh.map(b=>KIA.lab(b).toLowerCase()).join(', ')}`:`${RES_LABEL[k]}: ${x.text.split(' · ')[0]}`]); });
  f.sort((a,b)=>(a[0]==='bad'?0:1)-(b[0]==='bad'?0:1));
  if(v.rujuk==='Ya'&&!f.length) f.push(['warn','Dirujuk ke Puskesmas']);
  return f.slice(0,4); }
/** Vektor rekap {indeks kolom: 1} sesuai susunan TABS (format rekap Posyandu). */
function rekapVec(g,v,r,p){
  const o={1:1}, on=i=>{ if(i!=null) o[i]=1; }, col=k=>r[k]&&r[k].col, YN=(k,y,n)=>{ if(v[k]==='Ya') on(y); else if(v[k]==='Tidak') on(n); };
  const IMT={'Sangat Kurus':0,'Kurus':1,'Normal':2,'Gemuk':3,'Obesitas':4}, TD={'Rendah <90/60':0,'Normal':1,'Tinggi >140/90':2}, GD={'Rendah <70':0,'Normal <200':1,'Tinggi >200':2};
  if(g==='balita'){
    on({'Lengkap':3,'Tdk lengkap':4}[col('dev')]); on({'Naik (N)':5,'Tidak Naik / BGM':6}[col('naik')]);
    on({'Gizi Baik':7,'Bermasalah':8}[col('bbu')]); if(r.tbu&&col('tbu')!=='—') on(col('tbu')==='Normal'?9:10);
    on({'Gizi Baik':11,'Bermasalah':12}[col('bbtb')]); if(r.lk) on(r.lk.tone==='ok'?13:14); if(r.lila) on(r.lila.tone==='bad'?16:15);
    if(v.tbc==='Ya') on(17);
    const L=v.lay||[]; [['ASI eksklusif',18],['MP-ASI sesuai',19],['Imunisasi',20],['Vitamin A',21],['Obat cacing',22],['PMT pangan lokal',23]].forEach(([x,i])=>{ if(L.includes(x)) on(i); }); if(v.pmtb==='Ya') on(23);
    if(v.edu==='Ya') on(24); if(v.sakit==='Ya') on(25); if(v.rujuk==='Ya') on(26);
    if((v.imun||[]).length) on(20); // per anak, berapa pun antigennya
  }
  if(g==='bumil'){
    on({'Hijau':3,'Merah':4}[col('bb')]); on({'Hijau >23,5':5,'Merah / KEK <23,5':6}[col('lila')]); on({'Hijau <140/90':7,'Merah >140/90':8}[col('td')]);
    if(v.tbc==='Ya') on(9); YN('ttd',10,11); if(v.pmt==='Ya') on(12); if(v.pmtk==='Setiap hari') on(13); if(v.pmt==='Tidak') on(14); YN('kelas',15,16);
    if(v.edu==='Ya') on(17); if(v.rujuk==='Ya') on(18);
  }
  if(g==='usek'){
    if(col('imt') in IMT) on(3+IMT[col('imt')]); if(col('td') in TD) on(8+TD[col('td')]); if(col('gd') in GD) on(11+GD[col('gd')]);
    on({'Anemia':14,'Tidak Anemia':15}[col('hb')]); if(v.tbc==='Ya') on(16); if(v.edu==='Ya') on(17); if(v.rujuk==='Ya') on(18);
  }
  if(g==='uspro'||g==='lansia'){
    if(col('imt') in IMT) on(3+IMT[col('imt')]); if(r.lp&&r.lp.tone==='bad') on(p.jk==='L'?8:9);
    if(col('td') in TD) on(10+TD[col('td')]); if(col('gd') in GD) on(13+GD[col('gd')]);
    on({'Tidak Semua':16,'Salah Satu Ya':17}[col('jiwa')]); on({'< 6':18,'> 6':19}[col('puma')]);
    if(g==='uspro'){ if(v.edu==='Ya') on(20); if(v.rujuk==='Ya') on(21); }
    else {
      on({'Kategori A · M':20,'Kategori B · R':21,'Kategori B · S':22,'Kategori C · B':23,'Kategori C · T':24}[col('aks')]);
      ['kognitif','gerak','malnutrisi','dengar','lihat','depresi'].forEach((k,i)=>YN(k,25+2*i,26+2*i));
      if(v.edu==='Ya') on(37); if(v.rujuk==='Ya') on(38);
    }
  }
  return o;
}
/* ---------- offline: tampilan sementara & setelah terkirim ---------- */
function offlinePeriksa(p,pay,qid){
  const u=pay.ukur, num=x=>x==null||x===''?null:x, ym=pay.tanggal.slice(0,7);
  const h={id:'q:'+qid,ym,tanggal:pay.tanggal,kelompok:pay.kelompok,bb:num(u.bb),tb:num(u.tb),lila:num(u.lila),lk:num(u.lk),td:u.td||null,gd:num(u.gd),lp:num(u.lp),hb:num(u.hb),data:pay.data,hasil:pay.hasil,rujuk:pay.rujuk,petugas:D.user?.email,_pending:true};
  if(!p.ukur||ym>=p.ukur.ym){ p.ukur=normH(h); p.flags=(pay.hasil._flags||[]).map(f=>[['ok','warn','bad','info'].includes(f[0])?f[0]:'warn',esc(f[1])]); }
  if(ym===YM_NOW) p.done=true;
  WARGA_ISI.forEach(k=>{ if(pay[k]){ p[k]=pay[k]; if(p._raw) p._raw[k]=pay[k]; } });
  if(pay.kelompok==='balita'){ const H=p.imun=Object.assign({},p.imun||{}); (pay.data.imun||[]).forEach(k=>{ H[k]=pay.tanggal; }); (pay.data.imunLalu||[]).forEach(k=>{ if(!H[k]) H[k]='Buku KIA'; }); }
  return h;
}
function offSyncedHook(it,r){
  if(it.action==='saveWarga'&&r?.id){ const lama=findW(it.payload.baru), p=putW(r); if(lama){ p.hist=lama.hist||[]; p.kv=lama.kv||[]; if(lama.ukur&&!p.ukur){ p.ukur=lama.ukur; p.flags=lama.flags; p.done=lama.done; } } delete p._pending; pindahWarga(it.payload.baru,r.id); invalidate('det:'+r.id); }
  if(it.action==='savePemeriksaan'&&r?.periksa){ const p=findW(it.payload.wargaId); const h=normH(r.periksa);
    if(p){ p.hist=(p.hist||[]).filter(x=>x.id!=='q:'+it.id&&x.ym!==h.ym).concat(h).sort((a,b)=>a.ym.localeCompare(b.ym)); }
    if(r.warga) putW(r.warga); }
  invalidate('rekap'); invalidate('kv'); if(it.payload.wargaId) invalidate('det:'+it.payload.wargaId);
  if(!S.form?.pid&&!$('#modal:not([hidden])')) render();
}
function offOnlineHook(){ W.forEach(p=>{ if(p._partial) invalidate('det:'+p.id); }); }
async function savePeriksa(btn){
  const F=S.form, p=findW(F.pid), g=F.g, v=F.v;
  if(!F.date||F.date>NOW_ISO){ toast('Tanggal pemeriksaan tidak valid',1); return; }
  const fs=atDate(F.date,p,()=>fields(g,p));
  const bad=fs.find(f=>f.t==='num'&&v[f.k]!=null&&(isNaN(v[f.k])||v[f.k]<f.min||v[f.k]>f.max));
  if(bad){ toast(`${bad.label} di luar rentang ${bad.min}–${bad.max} ${bad.unit}`,1); fokus('#f_'+bad.k); return; }
  const T=[['tds',60,260],['tdd',30,160]].find(([k,a,b])=>v[k]!=null&&!(v[k]>=a&&v[k]<=b)); if(T){ toast(`Tekanan darah di luar rentang ${T[1]}–${T[2]} mmHg`,1); fokus('#f_'+T[0]); return; }
  if((v.tds==null)!==(v.tdd==null)){ toast('Isi tekanan darah sistolik dan diastolik',1); return; }
  const filled=Object.keys(v).filter(k=>!WARGA_ISI.includes(k)&&v[k]!=null&&v[k]!==''&&!(Array.isArray(v[k])&&!v[k].length));
  if(!filled.length){ toast('Formulir masih kosong',1); return; }
  if(v.tds!=null&&v.tds<=v.tdd){ toast('Sistolik (angka atas) harus lebih besar dari diastolik',1); fokus('#f_tds'); return; }
  if(F.date<p.lahir){ toast('Tanggal pemeriksaan sebelum tanggal lahir',1); return; }
  const wr=cekWajar(g,v,p,F.date);
  if(wr.length&&F.yakin!==wajarSig()){ openModal(`<h2>Periksa lagi angka ini</h2><ul class="wrl">${wr.map(w=>`<li>${w[1]}</li>`).join('')}</ul><p class="sub">Bila salah ketik, perbaiki dulu. Bila memang benar hasil ukurnya, lanjutkan simpan.</p><div class="mact"><button class="btn" data-act="saveok">Sudah benar, simpan</button><button class="btn p" data-act="mclose">Perbaiki angka</button></div>`); return; }
  const cat=$('#cat')?.value.trim(); if(cat) v.catatan=cat; else delete v.catatan;
  const bhL=fs.find(f=>f.t==='danger')?.list||[]; if(v.bh?.length) v.bhTeks=v.bh.map(k=>(bhL.find(x=>x[0]===k)||[k,k])[1]); else delete v.bhTeks; // teks tanda bahaya untuk kolom sheet
  const r=atDate(F.date,p,()=>compute(g,v,p));
  const hasil={}; Object.keys(r).forEach(k=>{ if(!k.startsWith('_')) hasil[k]={tone:r[k].tone,text:r[k].text,col:r[k].col}; });
  hasil._tl=r._tl||[]; hasil._flags=flagsFrom(r,v); if(r._note) hasil._note=r._note;
  const ukur={bb:v.bb,tb:v.tb,lila:v.lila,lk:v.lk,gd:v.gd,lp:v.lp,hb:v.hb,td:v.tds&&v.tdd?`${v.tds}/${v.tdd}`:''};
  const alasan=hasil._flags.map(f=>f[1]).filter(x=>x!=='Dirujuk ke Puskesmas').slice(0,3).join(' · ')||'Dirujuk kader';
  const qid=F.edit?.id?.startsWith('q:')?F.edit.id.slice(2):F.fromQ||null; // mengubah data yang belum terkirim
  const qLama=F.edit?.id?.startsWith('q:')?OFF.q.find(x=>x.id===qid)?.payload:null, tunda=!!qLama||!!p._pending;
  const data={...v}; WARGA_ISI.forEach(k=>delete data[k]);
  const pay={wargaId:p.id,editId:qLama?qLama.editId:F.edit?.id?.startsWith('q:')?undefined:F.edit?.id,ver:qLama?qLama.ver:F.edit?.ver,cid:qLama?.cid||F.cid,tanggal:F.date,kelompok:g,ukur,data,hasil,rekap:rekapVec(g,v,r,p),rujuk:v.rujuk==='Ya',alasan,
    kn:v.kn?{[v.kn.slice(2)]:F.date}:null, kf:v.kf?{[v.kf.slice(2)]:F.date}:null, bbPra:v.bbpra, tbIbu:v.tbibu, gakin:v.gakin, bukuKia:v.bukuKia};
  let res=null;
  if(!tunda){ try{ res=await busy(btn,api('savePemeriksaan',pay)); }catch(e){
    if(e.code==='CONFLICT'){ openModal(`<h2>Data bulan ini sudah diisi</h2><p class="sub">${p.nama}. ${esc(e.message)}</p><p class="mt8" style="font-size:14px">Isian Anda tetap aman. Gabungkan untuk melihat keduanya sebelum disimpan.</p><div class="mact"><button class="btn" data-act="mclose">Batal</button><button class="btn p" data-act="gabung">Gabungkan</button></div>`); return; }
    if(e.code!=='NETWORK') throw e; } }
  closeModal();
  if(!res){ // offline: simpan di perangkat
    const it=await offQueue('savePemeriksaan',pay,`Pemeriksaan ${p.nama} · ${ymLabel(F.date.slice(0,7))}`,qid);
    const h=normH(offlinePeriksa(p,pay,it.id)); p.hist=p.hist.filter(x=>x.id!==h.id&&x.ym!==h.ym).concat(h).sort((a,b)=>a.ym.localeCompare(b.ym));
    DR.del('p:'+F.key); S.form={}; S.saved={id:p.id,ym:h.ym}; location.hash='warga/'+p.id; toast('Tersimpan di perangkat · dikirim otomatis saat online'); offFlush(); return;
  }
  if(F.fromQ){ OFF.q=OFF.q.filter(x=>x.id!==F.fromQ); await idb.set(offKey(),OFF.q); offRender(); }
  DR.del('p:'+F.key);
  const h=normH(res.periksa); p.hist=p.hist.filter(x=>x.id!==h.id&&x.ym!==h.ym).concat(h).sort((a,b)=>a.ym.localeCompare(b.ym));
  putW(res.warga); invalidate('rekap'); invalidate('kv'); S.form={}; S.saved={id:p.id,ym:h.ym};
  location.hash='warga/'+p.id; toast(`Pemeriksaan ${ymLabel(h.ym)} tersimpan · rekap diperbarui`);
}
async function saveKV(btn,id){
  const p=findW(id), g=groupOf(p), ibuanak=['bumil','balita'].includes(g)||isNifas(p), f=kvBaca();
  if(!f.tgl||f.tgl>NOW_ISO){ toast('Tanggal kunjungan tidak valid',1); return; }
  if(!f.kader){ toast('Isi nama kader yang melakukan kunjungan',1); $('#kv_kader').focus(); return; }
  try{ localStorage.setItem('psh_kader',f.kader); }catch(e){}
  const bahaya=f.bahaya.map(k=>KIA.lab(k)), o={1:1}, anggota={};
  for(const [i] of KV_KAT){ const v=String(f.n[i]??''), n=v===''?0:+v; if(!Number.isInteger(n)||n<0||n>20){ toast('Jumlah anggota keluarga harus angka 0–20',1); $('#kvn_'+i).focus(); return; } if(n){ o[i]=n; anggota[i]=n; } }
  if(!Object.keys(anggota).length){ toast('Isi minimal satu anggota keluarga yang dikunjungi',1); $('#kvn_'+kvKat(p)).focus(); return; }
  if(ibuanak){ if(f.masalah.includes('Tidak akses pelayanan')) o[8]=1; if(bahaya.length) o[9]=1; }
  else { if(f.masalah.includes('Tidak akses pelayanan')) o[10]=1; if(f.masalah.includes('Bergejala TBC')) o[11]=1; if(f.masalah.some(m=>/obat/.test(m))) o[12]=1; }
  if(f.tindak.includes('Edukasi')) o[13]=1; if(f.tindak.includes('Lapor nakes')) o[14]=1;
  const kid=S.kvf.kid, key=S.kvf.key, pay={cid:S.kvf.cid,editId:kid||undefined,wargaId:id,tanggal:f.tgl,kader:f.kader,bertemu:f.bertemu,masalah:f.masalah,bahaya,tindak:f.tindak,uraian:f.uraian.trim(),ket:f.ket.trim(),hp:f.hp.trim(),anggota,rekap:o};
  const antre=async()=>{ await offQueue('saveKunjungan',pay,`Kunjungan rumah ${p._raw?.nama||p.nama} · ${fmtD(new Date(f.tgl))}`); DR.del('k:'+key); S.kvf=null; location.hash='kunjungan'; toast('Kunjungan tersimpan di perangkat · dikirim otomatis saat online'); offFlush(); };
  if(p._pending) return antre();
  try{ await busy(btn,api('saveKunjungan',pay)); }
  catch(e){ if(e.code!=='NETWORK') throw e; return antre(); }
  DR.del('k:'+key); invalidate('kv'); invalidate('rekap'); invalidate('det:'+id); S.kvf=null;
  location.hash=kid?'warga/'+id:'kunjungan'; toast((kid?'Kunjungan rumah diperbarui':'Kunjungan rumah tersimpan')+(bahaya.length||f.tindak.includes('Lapor nakes')?' · diteruskan ke bidan desa':''));
}

/* ---------- draf otomatis: isian tidak hilang saat halaman dimuat ulang atau sesi berakhir ---------- */
const newCid = () => 'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const DR = { m:{}, u:'', _t:null,
  async load(u){ if(this.u===u) return; this.u=u; const m=await idb.get('d|'+u)||{}; Object.keys(m).forEach(k=>{ if(Date.now()-m[k].t>7*864e5) delete m[k]; }); this.m=m; },
  get(k){ return this.m[k]; },
  put(k,o){ if(!this.u) return; this.m[k]={...o,t:Date.now()}; clearTimeout(this._t); this._t=setTimeout(()=>this.flush(),250); },
  del(k){ if(this.m[k]){ delete this.m[k]; this.flush(); } },
  clear(){ this.m={}; this.flush(); },
  flush(){ clearTimeout(this._t); if(this.u) return idb.set('d|'+this.u,this.m); },
};
window.addEventListener('pagehide',()=>DR.flush()); document.addEventListener('visibilitychange',()=>{ if(document.hidden) DR.flush(); });
const formSig = () => JSON.stringify([S.form.v,S.form.date]);
function draftForm(){ const F=S.form; if(!F.pid) return; const k='p:'+F.key;
  if(formSig()===F.base&&!F.fromQ){ DR.del(k); return; }
  DR.put(k,{v:JSON.parse(JSON.stringify(F.v)),date:F.date,cid:F.cid,fromQ:F.fromQ,ver:F.edit?.ver||''}); }
/* Lokasi isian dicatat sebelum penangan lain mengubah halaman, lalu disimpan setelah penangan itu selesai. */
function draftCek(e){ const x=e.target; if(!x?.closest||!D.user) return;
  const klik=e.type==='click'&&!x.closest('.seg button'), z=x.closest('#mbox')?(klik?'':'m'):x.closest('#pform')||x.id==='f_tgl'?'p':x.closest('#kvform')&&!klik?'k':''; if(!z) return;
  if(z==='m') MKOTOR=true;
  setTimeout(()=>{ if(!D.user) return;
    if(z==='m'&&$('#wf_nik')){ const o=wargaIsi(); DR.put('w:'+(o.id||'baru'),{r:o}); }
    if(z==='p'&&$('#pform')&&S.form.pid){ if(x.id==='cat') S.form.v.catatan=x.value||undefined; draftForm(); }
    if(z==='k'&&$('#kvform')&&S.kvf){ const f=kvBaca(); Object.assign(S.kvf,f); DR.put('k:'+S.kvf.key,{f,cid:S.kvf.cid}); } },0); }
['input','change','click'].forEach(ev=>document.addEventListener(ev,draftCek,true));
const fokus = sel => { const el=$(sel); if(!el) return; const d=el.closest('details'); if(d) d.open=true; el.focus(); };

/* ---------- peringatan angka tidak wajar (salah ketik) ---------- */
/** → [[kunci isian, pesan]] — dibandingkan dengan pengukuran terakhir dan batas z-score. Tidak memblokir, hanya minta diperiksa. */
function cekWajar(g,v,p,date){
  const out=[], n=x=>String(Math.round(x*10)/10).replace('.',','), H=[...(p.hist?.length?p.hist:p.ukur?[p.ukur]:[])].filter(h=>h.ym<date.slice(0,7)).reverse();
  const prev=k=>{ const h=H.find(x=>x[k]!=null); if(!h) return null; return {x:+h[k],b:Math.max(1,Math.round((new Date(date)-new Date(h.tanggal||h.ym+'-15'))/(30.44*864e5))),l:`${h.b} ${h.ym.slice(0,4)}`}; };
  const m=atDate(date,p,()=>ageM(p)), dewasa=m>=228, add=(k,t)=>{ if(!out.some(o=>o[0]===k)) out.push([k,t]); };
  const bd=(k,l,u,naik,turun)=>{ const q=prev(k); if(!q||v[k]==null) return; const d=v[k]-q.x; if(d>naik(q)||-d>turun(q)) add(k,`${l} ${n(v[k])} ${u}, ${d>0?'naik':'turun'} ${n(Math.abs(d))} ${u} dari ${n(q.x)} ${u} (${q.l}).`); };
  if(g==='balita') bd('bb','Berat',"kg",q=>1+q.b*(m<6?1.4:m<12?.8:.5),q=>Math.max(1,q.x*.12));
  else if(!dewasa) bd('bb','Berat','kg',q=>4+q.b*1,q=>Math.max(4,q.x*.12));
  else bd('bb','Berat','kg',q=>Math.max(8,q.x*(q.b<=3?.12:.25)),q=>Math.max(8,q.x*(q.b<=3?.12:.25)));
  if(dewasa) bd('tb','Tinggi','cm',()=>4,()=>5); else bd('tb',m<24?'Panjang':'Tinggi','cm',q=>3+q.b*(m<12?3.5:m<36?1.5:1),()=>1.5);
  bd('lk','Lingkar kepala','cm',q=>1.5+q.b*(m<6?2:.6),()=>1); bd('lila','LiLA','cm',q=>Math.max(3,q.x*.25),q=>Math.max(3,q.x*.25)); bd('lp','Lingkar perut','cm',q=>Math.max(15,q.x*.2),q=>Math.max(15,q.x*.2));
  if(g==='balita'){ const A=anthro(p,m,v.bb,v.tb,v.cara), z=(k,x,a,b,t)=>{ if(x!=null&&isFinite(x)&&(x<a||x>b)) add(k,`${t} sangat jauh dari kisaran anak umur ${m} bulan (z ${n(x)}).`); };
    z('bb',A.zbbu,-6,5,`Berat ${n(v.bb||0)} kg`); z('tb',A.ztbu,-6,6,`Panjang/tinggi ${n(v.tb||0)} cm`); if(!out.length) z('bb',A.zbbtb,-5,5,'Perbandingan berat dan tinggi'); }
  else if(v.bb&&v.tb){ const i=v.bb/((v.tb/100)**2); if(i<11||i>55) add('bb',`Berat ${n(v.bb)} kg dengan tinggi ${n(v.tb)} cm menghasilkan IMT ${n(i)}, di luar kisaran wajar.`); }
  if(v.tds!=null&&v.tdd!=null&&v.tds>90&&(v.tds<=v.tdd||v.tds-v.tdd<15)) add('td',`Tekanan darah ${v.tds}/${v.tdd}: selisih atas dan bawah terlalu kecil.`);
  return out;
}
const wajarSig = () => JSON.stringify(cekWajar(S.form.g,S.form.v,findW(S.form.pid),S.form.date));

/* ---------- konflik: warga dan bulan yang sama sudah diisi perangkat lain ---------- */
const ISI_LBL={bb:'BB',tb:'TB/PB',lila:'LiLA',lk:'Lingkar kepala',lp:'Lingkar perut',gd:'Gula darah',hb:'Hb',tds:'Sistolik',tdd:'Diastolik',rujuk:'Dirujuk',tbc:'Gejala TBC',sakit:'Sedang sakit',catatan:'Catatan',edu:'Edukasi',aks:'Skor AKS'};
function bedaIsi(lama,baru){ const s=x=>Array.isArray(x)?x.length+' dipilih':String(x).replace('.',',');
  return Object.keys(baru).filter(k=>k[0]!=='_'&&k!=='bhTeks'&&k!=='devT'&&baru[k]!=null&&lama[k]!=null&&JSON.stringify(baru[k])!==JSON.stringify(lama[k])).map(k=>`${ISI_LBL[k]||({bh:'Tanda bahaya',lay:'Pelayanan',imun:'Imunisasi',imunLalu:'Imunisasi lalu',dev:'Perkembangan'})[k]||k}: ${s(lama[k])} → ${s(baru[k])}`); }
async function bukaGabung(btn,wid,v,date,fromQ){
  const ym=date.slice(0,7), d=await busy(btn,api('wargaDetail',{id:wid}),'Memuat…'), p=putW(d.warga);
  p.hist=d.hist.map(normH); p.kv=d.kunjungan; p._det=true; LOAD['det:'+wid]='ok';
  const isi={}; Object.keys(v).forEach(k=>{ const x=v[k]; if(k[0]!=='_'&&x!=null&&x!==''&&!(Array.isArray(x)&&!x.length)) isi[k]=x; });
  const ada=p.hist.some(h=>h.ym===ym&&h.kelompok!=='awal'), rute=ada||ym!==YM_NOW?`${wid}/${ym}`:`${wid}/`;
  if(!ada&&ym!==YM_NOW){ closeModal(); toast('Data bulan itu sudah dihapus di server. Isi ulang dari halaman warga.',1); return; }
  DR.del('p:'+S.form.key); DR.del('p:'+rute); S.form={}; S.gabung={key:rute,v:isi,fromQ}; closeModal();
  const h='#periksa/'+rute.replace(/\/$/,''); if(location.hash===h) render(); else location.hash=h;
}

/* ---------- warga baru saat offline ---------- */
const wargaLokal = o => ({...o,id:o.baru,hamil:false,hpht:'',nifas:'',bbLahir:+o.bbLahir||null,pbLahir:+o.pbLahir||null,kn:{},kf:{},imun:{},periksaTerakhir:'',last:null,flags:[],rujuk:''});
/** Warga & pemeriksaan yang masih di antrean ditampilkan lagi setelah daftar warga dimuat ulang dari server. */
function pasangTertunda(){
  OFF.q.filter(x=>x.action==='saveWarga').forEach(it=>{ if(!findW(it.payload.baru)){ const p=putW(wargaLokal(it.payload)); p._pending=it.id; } });
  OFF.q.forEach(it=>{ const p=it.action==='savePemeriksaan'&&it.code!=='CONFLICT'&&findW(it.payload.wargaId); if(p){ offlinePeriksa(p,it.payload,it.id); if(p._det||p._pending) histTertunda(p); } });
}
function histTertunda(p){ OFF.q.forEach(it=>{ if(it.action!=='savePemeriksaan'||it.code==='CONFLICT'||it.payload.wargaId!==p.id) return;
  const h=normH(offlinePeriksa(p,it.payload,it.id)); p.hist=(p.hist||[]).filter(x=>x.ym!==h.ym).concat(h).sort((a,b)=>a.ym.localeCompare(b.ym)); }); }
/** Isian yang memakai ID sementara dipindahkan ke ID warga yang sebenarnya. */
async function pindahWarga(dari,ke){ if(!dari||dari===ke) return;
  OFF.q.forEach(x=>{ if(x.payload.wargaId===dari) x.payload.wargaId=ke; }); W=W.filter(x=>x.id!==dari); await idb.set(offKey(),OFF.q);
  if(location.hash.includes(dari)){ S.form={}; S.kvf=null; location.hash=location.hash.replace(dari,ke); } }

/* ---------- impor Excel / CSV (admin) ---------- */
function loadXLSX(){ return window.XLSX?Promise.resolve():new Promise((ok,no)=>{ const sc=document.createElement('script'); sc.src='vendor/xlsx-0.18.5.full.min.js'; sc.integrity='sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw'; sc.onload=ok; sc.onerror=()=>{ sc.remove(); no(Object.assign(new Error('Gagal memuat pembaca Excel. Periksa koneksi internet.'),{code:'NETWORK'})); }; document.head.appendChild(sc); }); }
function impDate(x){
  if(x==null||x==='') return '';
  if(typeof x==='number'){ const d=new Date(Date.UTC(1899,11,30)+Math.round(x)*864e5); return d.toISOString().slice(0,10); }
  const t=String(x).trim(); let m;
  if((m=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return `${m[1]}-${pad2(m[2])}-${pad2(m[3])}`;
  if((m=t.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/))) return `${m[3]}-${pad2(m[2])}-${pad2(m[1])}`;
  return 'x:'+t;
}
/* pengukuran awal di template impor: [kunci, judul, pola judul kolom, min, maks]; batas sama dengan AWAL_BATAS di Periksa.gs */
const AWAL=[['bb','BB',/^(bb|berat badan)( \(|$)/,0.5,300],['tb','TB/PB',/^(tb\/pb|tb|pb|tinggi badan|panjang badan)( \(|$)/,30,250],['lila','LiLA',/^(lila|lingkar lengan)/,5,70],['lk','Lingkar kepala',/^(lk|lingkar kepala)( |$)/,20,70],['lp','Lingkar perut',/^(lp|lingkar perut)( |$)/,20,200],['gd','Gula darah',/^(gd|gds|gula darah)/,20,800],['hb','Hb',/^(hb|hemoglobin)( |$)/,3,25],['bbLahir','BB lahir',/^(bb|berat badan) lahir/,0.5,7],['pbLahir','PB lahir',/^(pb|panjang badan) lahir/,25,65]];
function impAwal(row,X,lahir){ // → {o: isian, e: pesan salah}
  const o={}; let e='';
  AWAL.forEach(([k,l,,a,b])=>{ const t=X[k]<0?'':String(row[X[k]]??'').trim().replace(',','.'); if(!t) return; const n=Number(t); if(isNaN(n)||n<a||n>b) e=e||`${l} "${t}" di luar batas ${String(a).replace('.',',')}–${b}`; else o[k]=n; });
  const td=X.td<0?'':String(row[X.td]??'').replace(/\s/g,''); if(td){ const m=td.match(/^(\d{2,3})\/(\d{2,3})$/); if(!m||+m[1]<60||+m[1]>260||+m[2]<30||+m[2]>160) e=e||`Tekanan darah "${td}" harus seperti 120/80`; else o.td=td; }
  if(Object.keys(o).some(k=>k!=='bbLahir'&&k!=='pbLahir')){ const t=X.tglUkur<0?'':impDate(row[X.tglUkur]); if(!t) o.kira=1; /* server memakai akhir bulan lalu */ else if(t.startsWith('x:')) e=e||`Tgl Ukur "${t.slice(2)}" tidak terbaca`; else if(t>NOW_ISO) e=e||'Tgl Ukur di masa depan'; else if(lahir&&t<lahir) e=e||'Tgl Ukur sebelum tanggal lahir'; if(t) o.tglUkur=t; }
  return {o,e};
}
async function readImport(file){
  if(file.size>15e6){ toast('File terlalu besar (maks 15 MB)',1); return; }
  S.imp={name:file.name,busy:'Membaca file…',rows:[]}; render();
  try{
    await loadXLSX();
    const wb=XLSX.read(await file.arrayBuffer(),{type:'array',cellDates:false});
    const ws=wb.Sheets['Data Warga']||wb.Sheets[wb.SheetNames.find(n=>!/petunjuk|daftar/i.test(n))||wb.SheetNames[0]];
    const raw=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''});
    const head=(raw[0]||[]).map(h=>String(h).trim().toLowerCase());
    const ix=n=>head.findIndex(h=>n.some(x=>h===x||h.startsWith(x)));
    const C={nik:ix(['nik']),nkk:ix(['no kk','nomor kk','kk']),nama:ix(['nama']),lahir:ix(['tgl lahir','tanggal lahir','lahir']),jk:ix(['jenis kelamin','jk']),alamat:ix(['alamat']),rtrw:ix(['rt/rw','rt']),desa:ix(['desa']),pos:ix(['posyandu']),hp:ix(['no hp','hp','telepon']),ortu:ix(['nama orang tua','orang tua','nama ibu']),nikIbu:ix(['nik ibu']),gakin:ix(['gakin']),bukuKia:ix(['buku kia'])};
    const yt=x=>{ const s=String(x).trim().toLowerCase(); return /^(ya|y|gakin)$/.test(s)?'Ya':/^(tidak|tdk|t|non gakin)$/.test(s)?'Tidak':''; };
    const X={tglUkur:ix(['tgl ukur','tanggal ukur']),td:head.findIndex(h=>/^(td|tensi|tekanan darah)/.test(h))}; AWAL.forEach(([k,,r])=>{ X[k]=head.findIndex(h=>r.test(h)); });
    const miss=['nik','nama','lahir','jk','pos'].filter(k=>C[k]<0);
    if(miss.length) throw new Error('Kolom wajib tidak ditemukan: '+miss.join(', ')+'. Pakai template Excel yang disediakan.');
    if(raw.length>20001) throw new Error('Maksimal 20.000 baris per file. Pecah file menjadi beberapa bagian.');
    const known=new Set(), seen=new Set(), rows=[];
    raw.slice(1).forEach((row,i)=>{
      const g=k=>C[k]<0?'':row[C[k]]; const nama=String(g('nama')).trim();
      if(!row.some(c=>String(c).trim())||/hapus baris ini/i.test(nama)) return;
      const jkr=String(g('jk')).trim().toUpperCase(), o={_i:i,nik:String(g('nik')).replace(/\D/g,''),nkk:String(g('nkk')).replace(/\D/g,''),nama,lahir:impDate(g('lahir')),
        jk:jkr.startsWith('L')?'L':jkr.startsWith('P')?'P':jkr,alamat:String(g('alamat')).trim(),rtrw:String(g('rtrw')).trim(),desa:String(g('desa')).trim(),pos:String(g('pos')).trim(),hp:String(g('hp')).replace(/[^\d+]/g,''),
        ortu:String(g('ortu')).trim(),nikIbu:String(g('nikIbu')).replace(/\D/g,''),gakin:yt(g('gakin')),bukuKia:yt(g('bukuKia'))};
      if(o.hp&&/^8/.test(o.hp)) o.hp='0'+o.hp;
      const aw=impAwal(row,X,o.lahir); Object.assign(o,aw.o);
      const e=o.nik.length!==16?`NIK ${o.nik.length} digit`:seen.has(o.nik)?'NIK ganda di file':o.nama.length<2?'Nama kosong':!o.lahir?'Tanggal lahir kosong':o.lahir.startsWith('x:')?`Tanggal "${o.lahir.slice(2)}" tidak terbaca`:o.lahir>NOW_ISO?'Tanggal lahir di masa depan':!['L','P'].includes(o.jk)?'JK harus L/P':!POSN.includes(o.pos)?`Posyandu "${o.pos}" tidak dikenal`:(o.nkk&&o.nkk.length!==16)?'No KK bukan 16 digit':(o.nikIbu&&o.nikIbu.length!==16)?'NIK ibu bukan 16 digit':aw.e;
      seen.add(o.nik); o.st=e?['bad',e]:['ok','Valid']; rows.push(o);
    });
    S.imp={name:file.name,rows}; render();
  } catch(err){ S.imp=null; render(); apiFail(err); }
}
async function runImport(){
  const im=S.imp, ok=im.rows.filter(r=>r.st[0]!=='bad'), res={added:0,updated:0,errors:[],ukur:0,lewat:0};
  for(let i=0;i<ok.length;i+=500){
    im.busy=`Mengimpor ${fmt(Math.min(i+500,ok.length))} dari ${fmt(ok.length)} baris…`; render();
    try{ const r=await api('importWarga',{rows:ok.slice(i,i+500).map(({st,...x})=>x)}); res.added+=r.added; res.updated+=r.updated; res.errors.push(...r.errors); res.ukur+=r.ukur||0; res.lewat+=r.lewat||0; }
    catch(err){ im.busy=null; im.result=res; render(); apiFail(err); return; }
  }
  im.busy=null; im.result=res; try{ D.counts=(await api('boot')).counts||D.counts; }catch(e){} invalidate('rekap'); render();
  toast(`${fmt(res.added)} warga baru · ${fmt(res.updated)} diperbarui`);
}

/* ---------- pengguna (admin) ---------- */
function userForm(u){
  const r=u||{email:'',nama:'',peran:'kader',posyandu:[],status:'Aktif'};
  openModal(`<h2>${u?'Ubah pengguna':'Tambah pengguna'}</h2><p class="sub">Pengguna masuk dengan akun Google sesuai email ini.</p>
    <div class="mrow"><label for="uf_email">Email Google</label><input id="uf_email" class="inp" type="email" value="${esc(r.email)}" ${u?`data-old="${esc(r.email)}"`:''} placeholder="nama@gmail.com"></div>
    <div class="mrow"><label for="uf_nama">Nama</label><input id="uf_nama" class="inp" value="${esc(r.nama)}"></div>
    <div class="mrow"><label for="uf_peran">Peran</label><select id="uf_peran" class="inp">${[['kader','Kader'],['bidan','Bidan desa'],['petugas','Petugas (bidan + input)'],['admin','Admin']].map(([k,l])=>`<option value="${k}" ${r.peran===k?'selected':''}>${l}</option>`).join('')}</select></div>
    <div id="uf_posw" ${r.peran==='admin'?'hidden':''}><div class="hint mt12">Posyandu · kader pilih satu, bidan desa boleh beberapa</div><div class="checks mt8" style="max-height:180px;overflow:auto">${POSN.map(p=>`<label class="ck"><input type="checkbox" data-upos="${p}" ${r.posyandu.includes(p)?'checked':''}>${p}</label>`).join('')}</div></div>
    <div class="mrow"><label for="uf_status">Status</label><select id="uf_status" class="inp">${['Aktif','Nonaktif'].map(x=>`<option ${r.status===x?'selected':''}>${x}</option>`).join('')}</select></div>
    ${u?`<div class="alert mt16" style="display:block"><b>HP hilang atau dipakai orang lain?</b> Keluarkan akun ini dari semua perangkat. Pengguna cukup masuk lagi dengan Google.<div class="mt8"><button class="btn sm" data-act="urevoke" data-email="${esc(r.email)}">${ic('logout')}Keluarkan dari semua perangkat</button></div></div>`:''}
    <div class="mact"><button class="btn" data-act="mclose">Batal</button><button class="btn p" data-act="usave">${ic('check')}Simpan</button></div>`);
}
function userFormData(){
  const o={email:$('#uf_email').value.trim().toLowerCase(),oldEmail:$('#uf_email').dataset.old||undefined,nama:$('#uf_nama').value.trim(),peran:$('#uf_peran').value,status:$('#uf_status').value,
    posyandu:[...document.querySelectorAll('[data-upos]:checked')].map(x=>x.dataset.upos)};
  const err=!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)?'Email tidak valid':o.peran==='kader'&&o.posyandu.length!==1?'Kader harus memilih tepat satu Posyandu':o.peran==='bidan'&&!o.posyandu.length?'Pilih Posyandu binaan':'';
  if(err){ toast(err,1); return null; } return o;
}

start();
