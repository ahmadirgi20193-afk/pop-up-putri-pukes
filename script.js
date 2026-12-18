const JUDUL=["Sampul Depan","Putri dari Tanah Gayo","Pesan Orang Tua","Perjalanan yang Sedih","Badai dan Gua","Berubah Menjadi Batu","Pesan Moral dan Kuis Mini"];
const $=id=>document.getElementById(id);
const gambar=$("gambar"),video=$("video"),narasi=new Audio();
let hal=0,tujuan=null,bisu=false;

const foto=JUDUL.map((_,i)=>{const im=new Image();im.src=`images/gambar${i+1}.jpg`;return im});
JUDUL.forEach(()=>$("titik").appendChild(document.createElement("i")));

function stopNarasi(){narasi.pause()}
function putarNarasi(){
  narasi.src=`audio/audio${hal+1}.mp3`;   // diabaikan bila file belum ada
  narasi.muted=bisu;
  narasi.play().catch(()=>{});
}
function perbarui(){
  const sibuk=tujuan!==null, akhir=hal===JUDUL.length-1;
  $("judul").textContent=JUDUL[hal];
  $("nomor").textContent=`${hal+1}/${JUDUL.length}`;
  [...$("titik").children].forEach((t,i)=>t.classList.toggle("aktif",i===hal));
  $("mundur").disabled=sibuk||hal===0;
  $("maju").disabled=sibuk;
  $("maju").textContent=akhir?"↺":"▶";
  $("maju").setAttribute("aria-label",akhir?"Ulangi dari sampul":"Halaman berikutnya");
  $("ketuk").hidden=sibuk||hal!==0;
  $("lewati").hidden=!sibuk;
  gambar.alt=`Halaman ${hal+1}: ${JUDUL[hal]}`;
}
function tampilkan(n,efek){
  hal=n;tujuan=null;
  gambar.src=foto[n].src;
  gambar.classList.remove("balik");
  if(efek){void gambar.offsetWidth;gambar.classList.add("balik")}
  video.pause();video.classList.remove("tampil");
  perbarui();putarNarasi();
  if(n<JUDUL.length-1){video.src=`video/video${n+1}.mp4`;video.load()}
}
function selesai(){
  if(tujuan===null)return;
  const n=tujuan;
  // pasang gambar diam dulu, baru sembunyikan video agar tidak berkedip
  gambar.src=foto[n].src;
  (gambar.decode?gambar.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(tujuan===n)tampilkan(n)});
}
function maju(){
  if(tujuan!==null)return;
  if(hal===JUDUL.length-1){stopNarasi();tampilkan(0,true);return}
  tujuan=hal+1;
  // "membuka kunci" narasi selagi masih dalam ketukan pengguna (penting di HP)
  stopNarasi();narasi.muted=true;narasi.src=`audio/audio${tujuan+1}.mp3`;
  narasi.play().then(()=>{if(tujuan!==null)narasi.pause()}).catch(()=>{});
  video.muted=bisu;video.currentTime=0;
  video.play().catch(e=>{if(e.name!=="AbortError")selesai()});
  perbarui();
}
function mundur(){
  if(tujuan!==null||hal===0)return;
  stopNarasi();tampilkan(hal-1,true);
}
video.addEventListener("playing",()=>{if(tujuan!==null)video.classList.add("tampil")});
video.addEventListener("ended",selesai);
video.addEventListener("error",selesai);
$("maju").onclick=maju;$("mundur").onclick=mundur;$("ketuk").onclick=maju;$("lewati").onclick=selesai;

$("suara").onclick=()=>{
  bisu=!bisu;video.muted=narasi.muted=bisu;
  $("suara").textContent=bisu?"🔇":"🔊";
  $("suara").setAttribute("aria-label",bisu?"Nyalakan suara":"Matikan suara");
};
function layarPenuh(){
  const d=document,el=d.documentElement;
  if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);
  else if(el.requestFullscreen||el.webkitRequestFullscreen)(el.requestFullscreen||el.webkitRequestFullscreen).call(el);
  else $("app").classList.toggle("penuh");   // iPhone
}
$("layar").onclick=layarPenuh;

addEventListener("keydown",e=>{
  if(e.target.tagName==="BUTTON"&&(e.key==="Enter"||e.key===" "))return;
  if(["ArrowRight"," ","Enter","PageDown"].includes(e.key)){e.preventDefault();tujuan!==null?selesai():maju()}
  else if(["ArrowLeft","PageUp"].includes(e.key)){e.preventDefault();mundur()}
  else if(e.key.toLowerCase()==="f")layarPenuh();
  else if(e.key.toLowerCase()==="m")$("suara").click();
});
let x0=null,y0=0;
$("panggung").addEventListener("touchstart",e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
$("panggung").addEventListener("touchend",e=>{
  if(x0===null)return;
  const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
  if(Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy))return;
  e.preventDefault();
  dx<0?maju():mundur();
});
tampilkan(0);
