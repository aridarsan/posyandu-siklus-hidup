/* Lembar "Hasil Kegiatan Pelaksanaan Posyandu": hitung, pratinjau, dan file .xlsx/.pdf bergaya sama dengan template Puskesmas.
   Dimuat sebelum app.js; memakai fungsi app.js (anthro, api, need, …) saat dipanggil. File dibuat di perangkat, tanpa pustaka luar. */
'use strict';
const HP_W=[3.86,9.14,4.43,4.71,4.71,4.71,4.29,4.57,4.43,4.86,5.43,4.86,5.14,4.57,4.43,5,6.71,6.71,6.71,6,7.57,7.29]; // lebar kolom A–V
const HP_PITA=[[0,5,'0 - 5'],[6,11,'6 - 11'],[12,23,'12 - 23'],[24,59,'24 - 59']];
const hpCol = c => c<26?String.fromCharCode(65+c):'A'+String.fromCharCode(39+c);
const hpC = s => [...s].reduce((n,x)=>n*26+x.charCodeAt(0)-64,0)-1;

/** Angka dan daftar satu Posyandu (i = urutan di R.pos). */
function hpHitung(R,i){
  const B=R.balita.filter(b=>b.p===i).map(b=>{ if(!b.d) return b; const A=anthro({jk:b.jk},b.m,b.bb||undefined,b.tb||undefined,b.cara||undefined);
    return {...b,bgm:A.zbbu!=null&&A.zbbu<-3,kurang:A.zbbu!=null&&A.zbbu<-2,gizi:A.zbbtb!=null&&A.zbbtb<-2}; });
  const H=R.bumil.filter(b=>b.p===i), jml=(f,jk)=>B.filter(b=>b.jk===jk&&f(b)).length;
  const A={}; Object.entries({S:()=>1,K:b=>b.k==='Ya',D:b=>b.d,N:b=>b.n,T:b=>b.t}).forEach(([k,f])=>{
    A[k]=HP_PITA.flatMap(([a,z])=>[1,0].flatMap(g=>['L','P'].map(jk=>jml(b=>f(b)&&b.m>=a&&b.m<=z&&(b.g==='Ya')===!!g,jk)))); });
  const kat=b=>b.gizi?0:b.kurang?1:b.t?2:-1, dapat=B.filter(b=>b.d&&b.pmt==='Ya'); // satu anak dihitung sekali, pada masalah terberat
  return {A, bgm:B.filter(b=>b.bgm), t:B.filter(b=>b.t), bumil:H, imun:R.imun.filter(x=>x.p===i),
    bayi:[1,2,3,4,5,6].map(m=>['L','P'].map(jk=>jml(b=>b.m===m,jk))), asi:[1,2,3,4,5,6].map(m=>['L','P'].map(jk=>jml(b=>b.m===m&&b.e,jk))),
    pmt:[0,1,2].map(k=>['L','P'].map(jk=>dapat.filter(b=>kat(b)===k&&b.jk===jk).length)), pmtLain:dapat.filter(b=>kat(b)<0).length,
    kek:H.filter(b=>b.lila&&b.lila<23.5&&b.pmt==='Ya').length,
    kosong:{gakin:B.filter(b=>!b.g).length+H.filter(b=>!b.g).length, kia:B.filter(b=>!b.k).length, pmt:B.filter(b=>b.d&&!b.pmt).length+H.filter(b=>!b.pmt).length, nik:R.imun.filter(x=>x.p===i&&!x.nikIbu).length}};
}

/** Susunan sel satu lembar; dipakai bersama oleh pratinjau dan file Excel. Gaya: lihat HP_STYLE. */
function hpLembar(R,i,ttd){
  const P=R.pos[i], X=hpHitung(R,i), cells=[], ht=[]; let r=0;
  const put=(range,s,v,o)=>{ const [a,z]=range.split(':'); cells.push({r,c:hpC(a),r2:r+(o?.rows||1)-1,c2:hpC(z||a),s,v:v??'',...o}); };
  const next=h=>{ ht[r]=h||15; r++; };
  const keep={}, judul=(t,n)=>{ keep[r]=n||3; put('A:V','sec',t); next(); };
  const baris=c=>{ // satu baris daftar; tinggi menyesuaikan teks terpanjang
    let n=1; c.forEach(([g,s,v,o])=>{ put(g,s,v,o); if(s==='box'||s==='kiri') n=Math.max(n,hpBaris(String(v??''),cells[cells.length-1])); }); next(n>1?n*13+3:15); };
  const daftar=(L,isi,nama)=>{ if(L.length) L.forEach((x,k)=>baris([['A','box',k+1],...isi(x)])); else baris(isi(null).map(([g,s])=>[g,s==='tgl'?'box':s,g===nama?'Nihil':'']).concat([['A','box',1]])); };
  const x_=(x,f)=>x?f(x):'', yt=v=>v||'-';

  put('A:V','jdl','HASIL KEGIATAN PELAKSANAAN POSYANDU'); next(); put('A:V','jdl','UPTD PUSKESMAS PANUMBANGAN'); next(); next();
  [['Nama Posyandu',P.nama],['Dusun',P.dusun],['Desa',P.desa],['Bulan',`${BLN_FULL[+R.bulan.slice(5)-1]} ${R.bulan.slice(0,4)}`]].forEach(([k,v])=>{ put('A:F','lbl',k); put('G','tgh',':'); put('H:V','isi',v); next(); });
  next();
  judul('A. HASIL PENIMBANGAN',10);
  put('A:B','box','KATEGORI',{rows:4}); ['C:F','G:J','K:N','O:R'].forEach((g,k)=>put(g,'kep',`UMUR ${HP_PITA[k][2]} BULAN`)); put('S:T','box','TOTAL',{rows:3}); put('U','box','D/S',{rows:4}); put('V','box','N/D',{rows:4}); next();
  ['C:D','E:F','G:H','I:J','K:L','M:N','O:P','Q:R'].forEach((g,k)=>put(g,'kep',k%2?'NON GAKIN':'GAKIN',{rows:2})); next(); next();
  for(let c=2;c<20;c++) put(hpCol(c),'kep',c%2?'P':'L'); next();
  const r0=r+1; // nomor baris Excel "SASARAN"
  const S=k=>X.A[k].reduce((a,b)=>a+b,0), pct=(a,b)=>b?a/b:'';
  [['SASARAN (S)','S'],['KIA (K)','K'],['DATANG (D)','D'],['NAIK (N)','N'],['TIDAK NAIK (T)','T']].forEach(([l,k],n)=>{
    put('A:B','kirik',l); X.A[k].forEach((v,j)=>put(hpCol(2+j),'box',v));
    [0,1].forEach(j=>put(hpCol(18+j),'box',X.A[k].filter((_,q)=>q%2===j).reduce((a,b)=>a+b,0),{f:X.A[k].map((_,q)=>q%2===j?hpCol(2+q)+(r+1):'').filter(Boolean).join('+')}));
    if(!n){ const d=r0+2, q=`SUM(S${d}:T${d})`; put('U','pct',pct(S('D'),S('S')),{rows:5,f:`IF(SUM(S${r0}:T${r0})=0,"",${q}/SUM(S${r0}:T${r0}))`}); put('V','pct',pct(S('N'),S('D')),{rows:5,f:`IF(${q}=0,"",SUM(S${d+1}:T${d+1})/${q})`}); }
    next(); });
  next();
  const anak=(t,L)=>{ judul(t); [['A','NO'],['B:E','NAMA ANAK'],['F:I','NAMA ORANG TUA'],['J:K','TGL LAHIR'],['L:M','UMUR'],['N:O','BB (KG)'],['P:Q','TB (cm)'],['R:T','ALAMAT'],['U:V','GAKIN/NON GAKIN']].forEach(([g,v])=>put(g,'kep',v)); next();
    daftar(L,x=>[['B:E','kiri',x_(x,b=>b.nama)],['F:I','kiri',x_(x,b=>b.ortu)],['J:K','tgl',x_(x,b=>b.lahir)],['L:M','box',x_(x,b=>b.m+' bln')],['N:O','box',x_(x,b=>b.bb)],['P:Q','box',x_(x,b=>b.tb)],['R:T','kiri',x_(x,b=>b.alamat)],['U:V','box',x_(x,b=>yt(b.g))]],'B:E'); next(); };
  anak('B.  BAYI/ BALITA YANG DITIMBANG BERADA DI BAWAH GARIS MERAH',X.bgm);
  anak('C.  BAYI/ BALITA YANG TIDAK NAIK BERAT BADANNYA',X.t);
  judul('D.  IBU HAMIL');
  [['A','NO'],['B:E','NAMA IBU HAMIL'],['F:G','UMUR'],['H:K','ALAMAT'],['L:N','USIA KEHAMILAN'],['O:P','TD'],['Q','LILA'],['R','BB'],['S','TB'],['T','PMT'],['U:V','GAKIN/NON GAKIN']].forEach(([g,v])=>put(g,'kep',v)); next();
  daftar(X.bumil,x=>[['B:E','kiri',x_(x,b=>b.nama)],['F:G','box',x_(x,b=>b.umur+' th')],['H:K','kiri',x_(x,b=>b.alamat)],['L:N','box',x_(x,b=>b.mg===''?'':b.mg+' minggu')],['O:P','box',x_(x,b=>b.td)],['Q','box',x_(x,b=>b.lila)],['R','box',x_(x,b=>b.bb)],['S','box',x_(x,b=>b.tb)],['T','box',x_(x,b=>yt(b.pmt))],['U:V','box',x_(x,b=>yt(b.g))]],'B:E');
  next();
  judul('E. ASI EKSKLUSIF DAN PMT',9);
  put('A','box','NO',{rows:2}); put('B:H','kep','JUMLAH BAYI'); put('I:P','kep','JUMLAH BAYI ASI EKSKLUSIF'); put('Q:V','kep','JUMLAH BALITA MENDAPATKAN PMT'); next();
  [['B','USIA'],['C:D','L'],['E:F','P'],['G:H','TOTAL'],['I:J','KATEGORI'],['K:L','L'],['M:N','P'],['O:P','TOTAL'],['Q:R','KATEGORI'],['S:T','L'],['U:V','P']].forEach(([g,v])=>put(g,'kep',v)); next();
  const e0=r+1, jp=j=>X.pmt.reduce((a,b)=>a+b[j],0);
  for(let m=0;m<6;m++){ const n=r+1, b=X.bayi[m], a=X.asi[m];
    put('A','box',m+1); put('B','kep',`${m+1} BULAN`); put('C:D','box',b[0]); put('E:F','box',b[1]); put('G:H','box',b[0]+b[1],{f:`C${n}+E${n}`});
    put('I:J','box',`E-${m+1}`); put('K:L','box',a[0]); put('M:N','box',a[1]); put('O:P','box',a[0]+a[1],{f:`K${n}+M${n}`});
    put('Q:R','kirik',['GIZI KURANG','BB KURANG','BB TIDAK NAIK','JUMLAH','TOTAL','BUMIL KEK'][m]);
    if(m<3){ put('S:T','box',X.pmt[m][0]); put('U:V','box',X.pmt[m][1]); }
    else if(m===3){ put('S:T','box',jp(0),{f:`SUM(S${e0}:S${e0+2})`}); put('U:V','box',jp(1),{f:`SUM(U${e0}:U${e0+2})`}); }
    else if(m===4) put('S:V','box',jp(0)+jp(1),{f:`S${n-1}+U${n-1}`}); else put('S:V','box',X.kek);
    next(); }
  next();
  judul('F. HASIL IMUNISASI');
  [['A','NO'],['B:E','NAMA ANAK'],['F','JK'],['G:H','TGL LAHIR'],['I:K','NAMA IBU'],['L:O','NIK IBU'],['P:R','ALAMAT'],['S:T','NO HP'],['U:V','JENIS IMUNISASI']].forEach(([g,v])=>put(g,'kep',v)); next();
  daftar(X.imun,x=>[['B:E','kiri',x_(x,b=>b.nama)],['F','box',x_(x,b=>b.jk)],['G:H','tgl',x_(x,b=>b.lahir)],['I:K','kiri',x_(x,b=>b.ibu)],['L:O','box',x_(x,b=>b.nikIbu),{nik:1}],['P:R','kiri',x_(x,b=>b.alamat)],['S:T','kecil',x_(x,b=>b.hp)],['U:V','kiri',x_(x,b=>b.jenis)]],'B:E');
  next();
  const T=[['B:G','Petugas Gizi',ttd('gizi',i)],['J:O','Bidan Desa',ttd('bidan',i)],['Q:V','Koordinator Kader Posyandu',ttd('kader',i)]];
  keep[r]=5; T.forEach(([g,v])=>put(g,'tgh',v)); next(); next(); next(); next(); T.forEach(([g,,v])=>put(g,'tgh',v||'……………………………………')); next();
  return {nama:P.nama,bulan:R.bulan,cells,ht,keep,X};
}
/** Perkiraan jumlah baris teks di dalam sel gabungan (Excel tidak menyesuaikan tinggi sel gabungan sendiri). */
function hpBaris(t,c){ const w=Math.max(3,Math.floor(HP_W.slice(c.c,c.c2+1).reduce((a,b)=>a+b,0)*1.12)); let n=1,x=0;
  t.split(' ').forEach(k=>{ let l=k.length; if(x&&x+1+l>w){ n++; x=0; } while(l>w){ n++; l-=w; } x+=(x?1:0)+l; }); return n; }

/* ---------- file .xlsx ---------- */
const HP_STYLE=['','jdl','lbl','tgh','isi','sec','box','kiri','kirik','kep','kecil','tgl','pct'];
const HP_XF=[ // [font, border, numFmt, alignment]
  [0,0,0,''],[1,0,0,'horizontal="center"'],[2,0,0,'horizontal="left"'],[2,0,0,'horizontal="center"'],[2,1,0,'horizontal="center"'],[3,1,0,'horizontal="left" vertical="center"'],
  [2,2,0,'horizontal="center" vertical="center" wrapText="1"'],[2,2,0,'horizontal="left" vertical="center" wrapText="1"'],[2,2,0,'horizontal="left" vertical="center" shrinkToFit="1"'],
  [2,2,0,'horizontal="center" vertical="center" shrinkToFit="1"'],[2,2,0,'horizontal="center" vertical="center" shrinkToFit="1"'],[2,2,164,'horizontal="center" vertical="center" shrinkToFit="1"'],[2,2,165,'horizontal="center" vertical="center" shrinkToFit="1"']];
const hpX = s => String(s??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function hpStyles(){
  const f=x=>`<font>${x}<color theme="1"/><name val="Calibri"/><family val="2"/><scheme val="minor"/></font>`, t='style="thin"><color auto="1"/>';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="0.0%"/></numFmts><fonts count="4">${f('<sz val="11"/>')}${f('<b/><u/><sz val="11"/>')}${f('<sz val="10"/>')}${f('<b/><sz val="10"/>')}</fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom ${t}</bottom><diagonal/></border><border><left ${t}</left><right ${t}</right><top ${t}</top><bottom ${t}</bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${HP_XF.length}">${HP_XF.map(([a,b,n,l])=>`<xf numFmtId="${n}" fontId="${a}" fillId="0" borderId="${b}" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1">${l?`<alignment ${l}/>`:''}</xf>`).join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
}
function hpSheet(L,aktif){
  const rows=L.ht.map(()=>[]), mg=[];
  L.cells.forEach(c=>{ const s=HP_STYLE.indexOf(c.s); if(c.r!==c.r2||c.c!==c.c2) mg.push(`${hpCol(c.c)}${c.r+1}:${hpCol(c.c2)}${c.r2+1}`);
    for(let r=c.r;r<=c.r2;r++) for(let k=c.c;k<=c.c2;k++){ const a=`${hpCol(k)}${r+1}`; let x=`<c r="${a}" s="${s}"/>`;
      if(r===c.r&&k===c.c){ const f=c.f?`<f>${hpX(c.f)}</f>`:'', v=c.s==='tgl'&&/^\d{4}-\d\d-\d\d$/.test(c.v)&&c.v>='1900-03-01'?Date.parse(c.v+'T00:00:00Z')/864e5+25569:c.v;
        x=typeof v==='number'?`<c r="${a}" s="${s}">${f}<v>${v}</v></c>`:f?`<c r="${a}" s="${s}" t="str">${f}<v>${hpX(v)}</v></c>`:v!==''?`<c r="${a}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${hpX(v)}</t></is></c>`:x; }
      rows[r].push([k,x]); } });
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:V${L.ht.length}"/><sheetViews><sheetView ${aktif?'tabSelected="1" ':''}workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${HP_W.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((x,i)=>`<row r="${i+1}" ht="${L.ht[i]}" customHeight="1">${x.sort((a,b)=>a[0]-b[0]).map(y=>y[1]).join('')}</row>`).join('')}</sheetData><mergeCells count="${mg.length}">${mg.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells><printOptions horizontalCentered="1"/><pageMargins left="0.236" right="0.236" top="0.748" bottom="0.748" header="0.315" footer="0.315"/><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/></worksheet>`;
}
function hpXlsx(sheets){
  const pakai=new Set(), nm=sheets.length===1?['HASIL POSYANDU']:sheets.map(L=>{ const b=L.nama.replace(/[\[\]:*?\/\\']/g,' ').trim().slice(0,28)||'Posyandu'; let n=b,i=2; while(pakai.has(n.toLowerCase())) n=`${b} ${i++}`; pakai.add(n.toLowerCase()); return n; });
  const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', O='http://schemas.openxmlformats.org/', D=O+'officeDocument/2006/relationships', T='application/vnd.openxmlformats-officedocument.spreadsheetml.';
  return hpZip([
    ['[Content_Types].xml',`${H}<Types xmlns="${O}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/>${nm.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="${T}worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels',`${H}<Relationships xmlns="${O}package/2006/relationships"><Relationship Id="rId1" Type="${D}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',`${H}<workbook xmlns="${O}spreadsheetml/2006/main" xmlns:r="${D}"><sheets>${nm.map((n,i)=>`<sheet name="${hpX(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets><definedNames>${nm.map((n,i)=>`<definedName name="_xlnm.Print_Area" localSheetId="${i}">'${hpX(n)}'!$A$1:$V$${sheets[i].ht.length}</definedName>`).join('')}</definedNames></workbook>`],
    ['xl/_rels/workbook.xml.rels',`${H}<Relationships xmlns="${O}package/2006/relationships">${nm.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${D}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${nm.length+1}" Type="${D}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml',hpStyles()], ...sheets.map((L,i)=>[`xl/worksheets/sheet${i+1}.xml`,hpSheet(L,!i)])]);
}
/** ZIP tanpa kompresi (cukup untuk .xlsx). */
function hpZip(files){
  const tb=hpZip.t||(hpZip.t=Uint32Array.from({length:256},(_,n)=>{ for(let k=0;k<8;k++) n=n&1?0xEDB88320^(n>>>1):n>>>1; return n>>>0; }));
  const crc=d=>{ let c=~0; for(let i=0;i<d.length;i++) c=tb[(c^d[i])&255]^(c>>>8); return ~c>>>0; };
  const E=new TextEncoder(), out=[], dir=[]; let off=0;
  const hd=(sig,a)=>{ const b=new Uint8Array(4+a.reduce((n,x)=>n+x[0],0)), v=new DataView(b.buffer); v.setUint32(0,sig,true); let p=4; a.forEach(([n,x])=>{ n===2?v.setUint16(p,x,true):v.setUint32(p,x,true); p+=n; }); return b; };
  files.forEach(([name,txt])=>{ const n=E.encode(name), d=E.encode(txt), c=crc(d), k=[[2,20],[2,0x800],[2,0],[2,0],[2,0x5C21],[4,c],[4,d.length],[4,d.length],[2,n.length],[2,0]];
    out.push(hd(0x04034b50,k),n,d); dir.push(hd(0x02014b50,[[2,20],...k,[2,0],[2,0],[2,0],[4,0],[4,off]]),n); off+=30+n.length+d.length; });
  const sz=dir.reduce((a,b)=>a+b.length,0);
  return new Blob([...out,...dir,hd(0x06054b50,[[2,0],[2,0],[2,files.length],[2,files.length],[4,sz],[4,off],[2,0]])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}

/* ---------- file .pdf (A4 tegak, teks dan garis, huruf Helvetica bawaan) ---------- */
// lebar huruf Helvetica & Helvetica-Bold untuk kode 32–126 (per 1000)
const HP_HV=[[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584],
 [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584]];
const hpAnsi = t => [...String(t).normalize('NFC').replace(/[\t\r\n]/g,' ')].map(c=>{ const n=c.codePointAt(0), k={'…':133,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'−':45}[c]; return String.fromCharCode(k||(n>=32&&n<=126||n>=160&&n<=255?n:63)); }).join('');
const hpLebar = (t,b,f) => [...t].reduce((a,c)=>{ const n=c.charCodeAt(0); return a+(n<127?HP_HV[b][n-32]:n===133||n===151?1000:556); },0)*f/1000;
function hpPotong(t,b,f,w){ // bagi teks menjadi baris yang muat
  const out=[]; let x=''; t.split(' ').forEach(k=>{ if(x&&hpLebar(x+' '+k,b,f)>w){ out.push(x); x=''; } x=x?x+' '+k:k; while(x.length>1&&hpLebar(x,b,f)>w){ let n=x.length-1; while(n>1&&hpLebar(x.slice(0,n),b,f)>w) n--; out.push(x.slice(0,n)); x=x.slice(n); } }); out.push(x); return out; }
const hpIsi = c => c.v===''?'':c.s==='tgl'?String(c.v).split('-').reverse().join('/'):c.s==='pct'?(c.v*100).toFixed(1).replace('.',',')+'%':typeof c.v==='number'?String(c.v).replace('.',','):String(c.v);
function hpPdf(sheets){
  const PW=595.28, PH=841.89, MX=20, MT=34, MB=34, F=7.6, pages=[], N=x=>x.toFixed(2), sum=HP_W.reduce((a,b)=>a+b,0);
  const X=[MX]; HP_W.forEach(w=>X.push(X[X.length-1]+w/sum*(PW-2*MX)));
  const S=t=>'('+t.replace(/[\\()]/g,'\\$&')+')';
  sheets.forEach(L=>{
    // tinggi baris mengikuti teks yang dibungkus
    const H=L.ht.map(()=>13), by=L.ht.map(()=>[]);
    L.cells.forEach(c=>{ const w=X[c.c2+1]-X[c.c]-4, b=c.s==='jdl'||c.s==='sec'?1:0, t=hpAnsi(hpIsi(c)); let f=c.s==='jdl'?9.5:c.s==='sec'?8:F, ln;
      if(c.s==='box'||c.s==='kiri'||c.s==='isi') ln=hpPotong(t,b,f,w); else { const l=hpLebar(t,b,f); if(l>w) f=Math.max(3,f*w/l); ln=[t]; }
      by[c.r].push({c,ln,f,b}); if(c.r===c.r2) H[c.r]=Math.max(H[c.r],ln.length*F*1.18+4.5); });
    const mulai=pages.length; let out=[], y=PH-MT;
    const tutup=()=>{ pages.push(out); out=[]; y=PH-MT; };
    for(let r=0;r<H.length;r++){
      const butuh=H.slice(r,r+(L.keep[r]||1)).reduce((a,b)=>a+b,0); if(y-butuh<MB&&y<PH-MT) tutup();
      by[r].forEach(({c,ln,f,b})=>{ const x0=X[c.c], x1=X[c.c2+1], h=H.slice(c.r,c.r2+1).reduce((a,q)=>a+q,0), kotak=!['jdl','lbl','tgh','isi','sec'].includes(c.s);
        if(kotak) out.push(`${N(x0)} ${N(y-h)} ${N(x1-x0)} ${N(h)} re S`); else if(c.s==='isi'||c.s==='sec') out.push(`${N(x0)} ${N(y-h)} m ${N(x1)} ${N(y-h)} l S`);
        const kiri=['lbl','sec','kiri','kirik'].includes(c.s), lh=f*1.18, atas=y-(h-ln.length*lh)/2;
        ln.forEach((t,i)=>{ if(!t) return; const w=hpLebar(t,b,f), tx=kiri?x0+2:(x0+x1-w)/2, ty=atas-i*lh-f*0.92; out.push(`BT /F${b+1} ${N(f)} Tf ${N(tx)} ${N(ty)} Td ${S(t)} Tj ET`); if(c.s==='jdl') out.push(`${N(tx)} ${N(ty-1.4)} m ${N(tx+w)} ${N(ty-1.4)} l S`); }); });
      y-=H[r]; }
    tutup();
    const n=pages.length-mulai; for(let i=0;i<n;i++){ const t=hpAnsi(`Posyandu ${L.nama} · ${BLN_FULL[+L.bulan.slice(5)-1]} ${L.bulan.slice(0,4)} · halaman ${i+1} dari ${n}`); pages[mulai+i].push(`BT /F1 6.5 Tf ${N(PW-MX-hpLebar(t,0,6.5))} 18 Td ${S(t)} Tj ET`); }
  });
  const obj=['<</Type/Catalog/Pages 2 0 R>>',`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>`${6+i*2} 0 R`).join(' ')}]>>`,...['Helvetica','Helvetica-Bold'].map(f=>`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`),`<</Title ${S(hpAnsi('Hasil Kegiatan Pelaksanaan Posyandu'))}/Producer(SIPUSPA)>>`];
  pages.forEach((p,i)=>{ const t='0.5 w 0 G 0 g\n'+p.join('\n'); obj.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW} ${PH}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${7+i*2} 0 R>>`,`<</Length ${t.length}>>stream\n${t}\nendstream`); });
  let d='%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n'; const at=obj.map((o,i)=>{ const p=d.length; d+=`${i+1} 0 obj\n${o}\nendobj\n`; return p; }), x=d.length;
  d+=`xref\n0 ${obj.length+1}\n0000000000 65535 f \n${at.map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${obj.length+1}/Root 1 0 R/Info 5 0 R>>\nstartxref\n${x}\n%%EOF`;
  return new Blob([Uint8Array.from(d,c=>c.charCodeAt(0))],{type:'application/pdf'});
}

/* ---------- halaman ---------- */
const hpKey = () => 'hp:'+S.rm+':'+sgPos();
const HP_TTD = {}; // nama penanda tangan yang dipilih, per Posyandu
const hpTtd = R => (k,i) => { const n=R.pos[i][k]||[], p=HP_TTD[k+':'+R.pos[i].nama]; return n.includes(p)?p:n[0]||''; };
function hpTabel(L){
  const at={}, skip=new Set(); L.cells.forEach(c=>{ at[c.r+','+c.c]=c; for(let r=c.r;r<=c.r2;r++) for(let k=c.c;k<=c.c2;k++) if(r!==c.r||k!==c.c) skip.add(r+','+k); });
  const isi=c=>c.nik&&c.v?maskNik(String(c.v)):hpIsi(c);
  return `<table class="hp"><colgroup>${HP_W.map(w=>`<col style="width:${(w/HP_W.reduce((a,b)=>a+b,0)*100).toFixed(2)}%">`).join('')}</colgroup><tbody>${L.ht.map((_,r)=>{ let h=''; for(let k=0;k<22;k++){ if(skip.has(r+','+k)) continue; const c=at[r+','+k]; h+=c?`<td class="hp-${c.s}"${c.c2>c.c?` colspan="${c.c2-c.c+1}"`:''}${c.r2>c.r?` rowspan="${c.r2-c.r+1}"`:''}>${esc(isi(c))}</td>`:'<td></td>'; } return `<tr>${h}</tr>`; }).join('')}</tbody></table>`;
}
function pHasil(){
  if(!needRY()) return loadingHtml();
  const pos=sgPos(), key=hpKey();
  if(!need(key,async()=>{ D.hp=D.hp||{}; D.hp[key]=await api('hasilPosyandu',{bulan:S.rm,pos}); })) return loadingHtml('Menyusun hasil kegiatan Posyandu…');
  const R=D.hp[key], satu=R.pos.length===1, XS=R.pos.map((_,i)=>hpHitung(R,i)), jum=f=>XS.reduce((a,x)=>a+f(x),0), tot=k=>x=>x.A[k].reduce((a,b)=>a+b,0);
  const pct=(a,b)=>b?(a/b*100).toFixed(1).replace('.',',')+'%':'–', s=jum(tot('S')), d=jum(tot('D')), n=jum(tot('N')), t=jum(tot('T'));
  const kurang=[['gakin','status gakin belum diisi (di tabel A dihitung sebagai non gakin, di daftar ditulis "-")','warga'],['kia','kepemilikan Buku KIA belum diisi (tidak dihitung di baris KIA)','balita'],['pmt','isian PMT kosong','yang diperiksa'],['nik','NIK ibu kosong di daftar imunisasi','anak']].map(([k,l,u])=>[jum(x=>x.kosong[k]),l,u]).filter(x=>x[0]);
  const lain=jum(x=>x.pmtLain), ttd=hpTtd(R);
  const pilih=satu?[['gizi','Petugas Gizi'],['bidan','Bidan Desa'],['kader','Koordinator Kader']].map(([k,l])=>{ const q=R.pos[0][k]||[]; return `<div><div class="muted" style="font-size:12.5px;margin-bottom:4px">${l}</div>${q.length>1?`<select class="inp" data-hpttd="${k}" aria-label="${l}">${q.map(x=>`<option ${x===ttd(k,0)?'selected':''}>${esc(x)}</option>`).join('')}</select>`:`<b>${esc(q[0]||'Belum ada di menu Pengguna')}</b>`}</div>`; }).join(''):'';
  return `<div class="ph"><div><h1>Rekap bulanan</h1><div class="sub">Hasil kegiatan pelaksanaan Posyandu · ${ymLabel(S.rm)}</div></div>
    <div class="row wrap" style="gap:8px">${monthSel()}${S.role!=='kader'?`<select class="inp" id="pos" style="width:auto" aria-label="Posyandu"><option>Semua</option>${(S.role==='bidan'?BIDAN_POS:POSN).map(p=>`<option ${S.pos===p?'selected':''}>${esc(p)}</option>`).join('')}</select>`:''}
    <button class="btn p" data-act="hpdl" data-f="xlsx" ${R.pos.length?'':'disabled'}>${ic('download')}Unduh Excel</button><button class="btn" data-act="hpdl" data-f="pdf" ${R.pos.length?'':'disabled'}>${ic('download')}Unduh PDF</button></div></div>
   ${rkTabs()}
   <div class="grid g4"><div class="card kpi"><div class="l">Sasaran 0–59 bulan (S)</div><div class="v">${fmt(s)}</div><div class="s muted">${satu?'Posyandu '+esc(R.pos[0].nama):R.pos.length+' Posyandu'}</div></div>
    <div class="card kpi"><div class="l">Datang (D)</div><div class="v">${fmt(d)}</div><div class="s muted">D/S ${pct(d,s)}</div></div>
    <div class="card kpi"><div class="l">Naik (N)</div><div class="v">${fmt(n)}</div><div class="s muted">N/D ${pct(n,d)}</div></div>
    <div class="card kpi"><div class="l">Tidak naik (T)</div><div class="v">${fmt(t)}</div><div class="s muted">Bawah garis merah ${fmt(jum(x=>x.bgm.length))}</div></div></div>
   ${kurang.length?`<div class="alert mt16" style="display:block">${ic('alert')} <b>Masih ada isian yang kosong.</b> File tetap bisa diunduh.<ul style="margin:6px 0 0 18px">${kurang.map(([a,l,u])=>`<li>${fmt(a)} ${u}: ${l}</li>`).join('')}</ul></div>`:''}
   ${lain?`<div class="alert info mt16">${ic('alert')}<div>${fmt(lain)} balita mendapat PMT tetapi tidak termasuk gizi kurang, BB kurang, atau BB tidak naik, sehingga tidak masuk tabel PMT di lembar ini.</div></div>`:''}
   ${satu?`<div class="card mt16"><div class="ch"><h2>Penanda tangan</h2></div><div class="hpttd">${pilih}</div></div>
   <div class="card mt16"><div class="ch"><h2>Pratinjau lembar</h2></div><div class="tblw" style="border:0">${hpTabel(hpLembar(R,0,ttd))}</div></div>`
   :`<div class="alert info mt16">${ic('file')}<div>File Excel berisi <b>${R.pos.length} sheet</b>, satu untuk tiap Posyandu. Di PDF, tiap Posyandu dimulai di halaman baru. Pilih satu Posyandu untuk melihat pratinjau lembarnya.</div></div>
   <div class="card mt16" style="padding:0;overflow:hidden"><div class="tblw" style="border:0;border-radius:0"><table><thead><tr><th style="text-align:left">Posyandu</th>${['S','K','D','N','T','D/S','N/D','BGM','Ibu hamil','Diimunisasi'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${XS.map((x,i)=>`<tr><td style="text-align:left">${esc(R.pos[i].nama)}</td>${['S','K','D','N','T'].map(k=>`<td>${fmt(tot(k)(x))}</td>`).join('')}<td>${pct(tot('D')(x),tot('S')(x))}</td><td>${pct(tot('N')(x),tot('D')(x))}</td><td>${x.bgm.length}</td><td>${x.bumil.length}</td><td>${x.imun.length}</td></tr>`).join('')}</tbody></table></div></div>`}
   <p class="muted" style="font-size:12.5px">Umur dihitung pada tanggal pemeriksaan, atau akhir bulan bila tidak datang. Bawah garis merah = BB/U di bawah −3 SD. PMT: satu anak dihitung sekali, pada masalah terberat. Jumlah bayi = semua bayi terdaftar di umur itu; ASI eksklusif = bayi yang datang dan selalu tercatat ASI eksklusif. NIK disamarkan di layar, lengkap di file.</p>`;
}
async function downloadHasil(btn){
  const R=D.hp?.[hpKey()]; if(!R||!R.pos.length) return;
  const pdf=btn.dataset.f==='pdf', L=R.pos.map((_,i)=>hpLembar(R,i,hpTtd(R))), b=pdf?hpPdf(L):hpXlsx(L), a=document.createElement('a'), satu=R.pos.length===1;
  a.href=URL.createObjectURL(b); a.download=`Hasil_Posyandu_${satu?R.pos[0].nama.replace(/\W+/g,'_'):'Semua'}_${BLN_FULL[+R.bulan.slice(5)-1]}_${R.bulan.slice(0,4)}.${pdf?'pdf':'xlsx'}`;
  a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); toast(`Hasil ${satu?'Posyandu':R.pos.length+' Posyandu'} diunduh (${pdf?'PDF':'Excel'})`);
}
document.addEventListener('change',e=>{ const k=e.target.dataset?.hpttd; if(k){ HP_TTD[k+':'+D.hp[hpKey()].pos[0].nama]=e.target.value; render(); } });
