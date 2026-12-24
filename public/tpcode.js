/* TOJUPLUS tracking code. Hides marketing details from the message; it is not security. */
(function(g){
const A='0123456789ABCDEFGHJKMNPQRSTVWXYZ',K='tojuplus-home';
const mix=(b,n)=>b.map((v,i)=>v^((K.charCodeAt((i+n)%K.length)+n*7+i*13)&255));
const sum=b=>b.reduce((a,v)=>(a*31+v)%1024,7);
const F=['date','via','source','first','campaign','medium','persona','needs','area','details'];
function encode(o){
  const raw=F.map(f=>String(f==='first'&&o.first===o.source?'':o[f]||'').replace(/~/g,' ').slice(0,60)).join('~').replace(/~+$/,'');
  const n=Math.floor(Math.random()*32),data=mix([...new TextEncoder().encode(raw)],n);
  let bits=0,v=0,out=A[n];
  for(const x of data){v=((v<<8)|x)&4095;bits+=8;while(bits>=5){bits-=5;out+=A[(v>>bits)&31]}}
  if(bits)out+=A[(v<<(5-bits))&31];
  const c=sum(data);out+=A[c>>5]+A[c&31];
  return 'TP1-'+out.match(/.{1,5}/g).join('-');
}
function decode(text){
  const m=String(text).toUpperCase().match(/TP1-([0-9A-Z-]+)/);if(!m)return null;
  const s=[...m[1].replace(/-/g,'')].map(c=>A.indexOf(c));if(s.length<4||s.includes(-1))return null;
  let bits=0,v=0;const data=[];
  for(const x of s.slice(1,-2)){v=((v<<5)|x)&8191;bits+=5;if(bits>=8){bits-=8;data.push((v>>bits)&255)}}
  if(sum(data)!==s[s.length-2]*32+s[s.length-1])return null;
  const p=new TextDecoder().decode(new Uint8Array(mix(data,s[0]))).split('~');
  const o=Object.fromEntries(F.map((f,i)=>[f,p[i]||'']));o.first=o.first||o.source;o.code=m[0].replace(/-+$/,'');return o;
}
g.TP={encode,decode};if(typeof module!=='undefined')module.exports=g.TP;
})(typeof window!=='undefined'?window:globalThis);
