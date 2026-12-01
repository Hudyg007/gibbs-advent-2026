/* Painted-style icons shared by every door game. Each is a small SVG (viewBox 0 0 100 100) used as an <img>, so ids never clash. */
(function(){
const D=(id,a,b)=>`<radialGradient id="${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const L=(id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const SH='<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="2.2" flood-color="#2a1608" flood-opacity=".35"/></filter>';
const ink='#3b2414';
const S={
tree:`<defs>${L('g','#3f8a55','#1d5233')}${D('b','#ffe08a','#d08a1e')}${SH}</defs><g filter="url(#sh)">
<rect x="44" y="78" width="12" height="14" rx="2" fill="#7a4a26"/>
<path d="M50 14 L80 50 L66 50 L86 76 L14 76 L34 50 L20 50 Z" fill="url(#g)" stroke="#173f27" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M30 60 Q50 70 72 58" stroke="#f3c552" stroke-width="2.5" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/>
<path d="M36 40 Q52 48 64 38" stroke="#f3c552" stroke-width="2.5" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/>
<circle cx="38" cy="68" r="4.5" fill="#c62f3a"/><circle cx="62" cy="66" r="4.5" fill="#3e7fd0"/><circle cx="50" cy="52" r="4" fill="#e8b33a"/><circle cx="42" cy="44" r="3.5" fill="#c62f3a"/><circle cx="60" cy="48" r="3.5" fill="#fff3d6"/>
<path d="M50 3 l3.6 7.4 8 1.1-5.8 5.6 1.4 8L50 21.3 42.8 25.1l1.4-8-5.8-5.6 8-1.1Z" fill="url(#b)" stroke="#9a6412" stroke-width="1.5"/></g>`,
star:`<defs>${D('b','#fff2b0','#d9961c')}${SH}</defs><g filter="url(#sh)"><path d="M50 6 l12.4 25.2 27.8 4-20.1 19.6 4.7 27.7L50 69.4 25.2 82.5l4.7-27.7L9.8 35.2l27.8-4Z" fill="url(#b)" stroke="#9a6412" stroke-width="3" stroke-linejoin="round"/>
<path d="M40 30 Q50 22 58 30" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></g>`,
bell:`<defs>${D('b','#ffeaa0','#c7851b')}${SH}</defs><g filter="url(#sh)"><path d="M50 18 C30 18 28 40 26 56 C24 66 16 70 16 74 L84 74 C84 70 76 66 74 56 C72 40 70 18 50 18Z" fill="url(#b)" stroke="#8d5a10" stroke-width="3" stroke-linejoin="round"/>
<circle cx="50" cy="80" r="7" fill="#b07614" stroke="#8d5a10" stroke-width="2"/><path d="M36 34 Q40 26 48 25" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>
<path d="M50 18 C44 6 30 8 34 16 C37 21 46 19 50 18 C54 19 63 21 66 16 C70 8 56 6 50 18Z" fill="#c62f3a" stroke="#7d1720" stroke-width="2"/></g>`,
gift:`<defs>${L('r','#e0474f','#a3202b')}${L('y','#ffe28a','#d49a25')}${SH}</defs><g filter="url(#sh)"><rect x="14" y="40" width="72" height="50" rx="4" fill="url(#r)" stroke="#6e1219" stroke-width="2.5"/>
<rect x="10" y="30" width="80" height="16" rx="3" fill="#c93540" stroke="#6e1219" stroke-width="2.5"/><rect x="44" y="30" width="12" height="60" fill="url(#y)"/>
<path d="M50 30 C40 12 24 16 30 26 C33 31 44 31 50 30 C56 31 67 31 70 26 C76 16 60 12 50 30Z" fill="url(#y)" stroke="#9a6412" stroke-width="2"/></g>`,
giftg:`<defs>${L('r','#4a9a63','#22603a')}${L('y','#fff3d6','#e0cfa8')}${SH}</defs><g filter="url(#sh)"><rect x="14" y="40" width="72" height="50" rx="4" fill="url(#r)" stroke="#173f27" stroke-width="2.5"/>
<rect x="10" y="30" width="80" height="16" rx="3" fill="#3d8a55" stroke="#173f27" stroke-width="2.5"/><rect x="44" y="30" width="12" height="60" fill="#c62f3a"/>
<path d="M50 30 C40 12 24 16 30 26 C33 31 44 31 50 30 C56 31 67 31 70 26 C76 16 60 12 50 30Z" fill="#d63a45" stroke="#7d1720" stroke-width="2"/></g>`,
candy:`<defs>${SH}</defs><g filter="url(#sh)" fill="none" stroke-linecap="round"><path d="M62 92 L62 34 C62 14 34 14 34 32" stroke="#7d1720" stroke-width="17"/><path d="M62 92 L62 34 C62 14 34 14 34 32" stroke="#fff8ec" stroke-width="13"/>
<path d="M62 92 L62 34 C62 14 34 14 34 32" stroke="#d23440" stroke-width="13" stroke-dasharray="7 9"/><path d="M58 88 L58 36" stroke="#fff" stroke-width="2.5" opacity=".6"/></g>`,
stocking:`<defs>${L('r','#d8414a','#9e1f29')}${SH}</defs><g filter="url(#sh)"><path d="M34 26 L66 26 L66 60 C66 72 60 80 46 86 C32 92 18 88 16 78 C14 68 24 64 34 60Z" fill="url(#r)" stroke="#6e1219" stroke-width="2.5" stroke-linejoin="round"/>
<rect x="28" y="12" width="44" height="18" rx="7" fill="#fbf4e6" stroke="#bfae8e" stroke-width="2"/><path d="M40 48 l4 4 4-4 4 4 4-4" stroke="#f3c552" stroke-width="3" fill="none"/>
<path d="M26 74 C24 80 30 84 36 82" stroke="#fbf4e6" stroke-width="5" fill="none" stroke-linecap="round"/></g>`,
snowman:`<defs>${D('w','#ffffff','#cfdbe8')}${SH}</defs><g filter="url(#sh)"><circle cx="50" cy="70" r="24" fill="url(#w)" stroke="#94a8bf" stroke-width="2"/><circle cx="50" cy="36" r="17" fill="url(#w)" stroke="#94a8bf" stroke-width="2"/>
<rect x="36" y="8" width="28" height="16" rx="2" fill="#2b2420"/><rect x="30" y="22" width="40" height="5" rx="2" fill="#2b2420"/><rect x="36" y="18" width="28" height="4" fill="#c62f3a"/>
<circle cx="44" cy="34" r="2.4" fill="${ink}"/><circle cx="56" cy="34" r="2.4" fill="${ink}"/><path d="M50 39 L64 42 L50 43Z" fill="#ef8a2c"/>
<path d="M33 50 Q50 58 67 50 L67 56 Q50 64 33 56Z" fill="#2f7a4a"/><path d="M60 54 l6 16 6-2-4-14" fill="#2f7a4a"/><circle cx="50" cy="64" r="2.2" fill="${ink}"/><circle cx="50" cy="74" r="2.2" fill="${ink}"/></g>`,
mitten:`<defs>${L('b','#4f86cf','#2a5296')}${SH}</defs><g filter="url(#sh)"><path d="M30 72 L30 36 C30 18 64 14 68 34 L70 50 C76 42 88 44 84 56 L74 72Z" fill="url(#b)" stroke="#1c3a6e" stroke-width="2.5" stroke-linejoin="round"/>
<rect x="26" y="70" width="52" height="18" rx="5" fill="#fbf4e6" stroke="#bfae8e" stroke-width="2"/><path d="M38 44 l6 6 6-6 6 6" stroke="#fbf4e6" stroke-width="3" fill="none"/><circle cx="47" cy="60" r="3" fill="#fbf4e6"/></g>`,
ornament:`<defs>${D('r','#ff8a8a','#a3202b')}${SH}</defs><g filter="url(#sh)"><circle cx="50" cy="58" r="32" fill="url(#r)" stroke="#6e1219" stroke-width="2.5"/>
<rect x="42" y="18" width="16" height="10" rx="2" fill="#e8b33a" stroke="#9a6412" stroke-width="2"/><path d="M46 18 Q50 8 54 18" stroke="#9a6412" stroke-width="2.5" fill="none"/>
<path d="M20 58 Q50 70 80 58" stroke="#f3c552" stroke-width="4" fill="none"/><path d="M34 42 Q40 34 50 33" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/></g>`,
gingerbread:`<defs>${L('g','#c98a4b','#9a5c28')}${SH}</defs><g filter="url(#sh)"><path d="M50 8 C62 8 66 20 62 28 L82 34 C90 36 88 48 80 46 L64 44 L68 70 L78 86 C82 94 72 98 68 90 L50 72 L32 90 C28 98 18 94 22 86 L32 70 L36 44 L20 46 C12 48 10 36 18 34 L38 28 C34 20 38 8 50 8Z" fill="url(#g)" stroke="#6b3d16" stroke-width="2.5" stroke-linejoin="round"/>
<circle cx="44" cy="20" r="2.6" fill="${ink}"/><circle cx="56" cy="20" r="2.6" fill="${ink}"/><path d="M44 27 Q50 31 56 27" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<circle cx="50" cy="44" r="3" fill="#d23440"/><circle cx="50" cy="56" r="3" fill="#3d8a55"/><path d="M22 40 l4 0 M74 40 l4 0" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>`,
holly:`<defs>${L('g','#3f8a55','#1d5233')}${SH}</defs><g filter="url(#sh)"><path d="M50 52 C40 30 22 34 10 30 C14 36 12 42 18 44 C14 48 16 54 22 54 C22 60 28 60 32 58 C34 64 42 62 50 52Z" fill="url(#g)" stroke="#173f27" stroke-width="2.5"/>
<path d="M50 52 C60 30 78 34 90 30 C86 36 88 42 82 44 C86 48 84 54 78 54 C78 60 72 60 68 58 C66 64 58 62 50 52Z" fill="url(#g)" stroke="#173f27" stroke-width="2.5"/>
<circle cx="42" cy="62" r="9" fill="#c62f3a" stroke="#7d1720" stroke-width="2"/><circle cx="58" cy="62" r="9" fill="#d63a45" stroke="#7d1720" stroke-width="2"/><circle cx="50" cy="72" r="9" fill="#b8262f" stroke="#7d1720" stroke-width="2"/>
<circle cx="39" cy="59" r="2.5" fill="#fff" opacity=".7"/><circle cx="55" cy="59" r="2.5" fill="#fff" opacity=".7"/></g>`,
candle:`<defs>${L('c','#fbf4e6','#d9c9a6')}${D('f','#fff6c0','#f08a1e')}${SH}</defs><g filter="url(#sh)"><path d="M50 8 C58 20 58 30 50 34 C42 30 42 20 50 8Z" fill="url(#f)"/><rect x="36" y="36" width="28" height="48" rx="3" fill="url(#c)" stroke="#a8946c" stroke-width="2"/>
<path d="M40 36 Q42 46 40 50" stroke="#fff" stroke-width="3" fill="none"/><path d="M24 84 L76 84 L72 92 L28 92Z" fill="#2f7a4a" stroke="#173f27" stroke-width="2"/><circle cx="30" cy="84" r="4" fill="#c62f3a"/><circle cx="70" cy="84" r="4" fill="#c62f3a"/></g>`,
cocoa:`<defs>${L('m','#d8414a','#9e1f29')}${SH}</defs><g filter="url(#sh)"><path d="M40 22 Q34 14 40 8 M52 22 Q46 14 52 6 M64 22 Q58 14 64 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
<path d="M20 34 L72 34 L68 84 C68 90 24 90 24 84Z" fill="url(#m)" stroke="#6e1219" stroke-width="2.5"/><path d="M72 44 C90 44 90 70 70 70" stroke="#9e1f29" stroke-width="7" fill="none"/>
<ellipse cx="46" cy="34" rx="26" ry="6" fill="#6b3d16"/><rect x="32" y="28" width="10" height="9" rx="2" fill="#fff"/><rect x="46" y="27" width="10" height="9" rx="2" fill="#f6eee0"/>
<path d="M30 60 l5 5 5-5 5 5 5-5 5 5 5-5" stroke="#fbf4e6" stroke-width="3" fill="none"/></g>`,
snowflake:`<defs>${SH}</defs><g filter="url(#sh)" stroke-linecap="round" stroke="#ffffff" stroke-width="6" fill="none"><g id="a"><path d="M50 10 L50 90"/><path d="M50 22 l-8-8 M50 22 l8-8 M50 78 l-8 8 M50 78 l8 8"/></g><use href="#a" transform="rotate(60 50 50)"/><use href="#a" transform="rotate(120 50 50)"/></g>
<g stroke="#8fb8e0" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"><g id="c"><path d="M50 10 L50 90"/></g><use href="#c" transform="rotate(60 50 50)"/><use href="#c" transform="rotate(120 50 50)"/></g>`,
coal:`<defs>${D('c','#6b6b74','#16161c')}${SH}</defs><g filter="url(#sh)"><path d="M22 52 L32 28 L58 20 L80 34 L84 60 L64 80 L34 78Z" fill="url(#c)" stroke="#0c0c10" stroke-width="2.5" stroke-linejoin="round"/><path d="M34 34 L54 28" stroke="#9a9aa6" stroke-width="3" stroke-linecap="round"/></g>`,
cookie:`<defs>${D('k','#e8b878','#b07a3c')}${SH}</defs><g filter="url(#sh)"><circle cx="50" cy="52" r="36" fill="url(#k)" stroke="#7a4a1c" stroke-width="2.5"/>
<g fill="#4a2a12"><circle cx="36" cy="40" r="5"/><circle cx="60" cy="36" r="4"/><circle cx="52" cy="56" r="5"/><circle cx="34" cy="64" r="4"/><circle cx="68" cy="60" r="5"/><circle cx="48" cy="74" r="3.5"/></g></g>`,
reindeer:`<defs>${D('h','#b9824e','#7a4a22')}${SH}</defs><g filter="url(#sh)"><g stroke="#5b3416" stroke-width="5" fill="none" stroke-linecap="round"><path d="M38 30 C30 18 26 10 20 6 M30 18 L18 18 M33 22 L26 30"/><path d="M62 30 C70 18 74 10 80 6 M70 18 L82 18 M67 22 L74 30"/></g>
<ellipse cx="30" cy="40" rx="9" ry="5" transform="rotate(-25 30 40)" fill="#9a6232"/><ellipse cx="70" cy="40" rx="9" ry="5" transform="rotate(25 70 40)" fill="#9a6232"/>
<path d="M50 28 C66 28 70 44 66 60 C64 74 58 84 50 84 C42 84 36 74 34 60 C30 44 34 28 50 28Z" fill="url(#h)" stroke="#5b3416" stroke-width="2.5"/><ellipse cx="50" cy="74" rx="11" ry="8" fill="#d9b48a"/>
<circle cx="43" cy="50" r="3.2" fill="${ink}"/><circle cx="57" cy="50" r="3.2" fill="${ink}"/><circle cx="50" cy="70" r="7" fill="#e0262f"/><circle cx="48" cy="68" r="2" fill="#fff" opacity=".8"/></g>`,
milk:`<defs>${L('g','#ffffff','#dfe7ef')}${SH}</defs><g filter="url(#sh)"><path d="M30 18 L70 18 L66 88 L34 88Z" fill="url(#g)" stroke="#8aa0b8" stroke-width="2.5"/><path d="M32 34 L68 34" stroke="#c9d6e3" stroke-width="2"/><path d="M38 24 L38 80" stroke="#fff" stroke-width="4" opacity=".8"/></g>`,
hat:`<defs>${L('r','#e0474f','#a3202b')}${SH}</defs><g filter="url(#sh)"><path d="M18 74 C24 40 44 18 70 22 C82 24 86 36 84 44 C76 34 66 34 62 40 C70 52 74 64 80 74Z" fill="url(#r)" stroke="#6e1219" stroke-width="2.5" stroke-linejoin="round"/>
<rect x="12" y="70" width="74" height="16" rx="8" fill="#fbf4e6" stroke="#bfae8e" stroke-width="2"/><circle cx="84" cy="48" r="9" fill="#fbf4e6" stroke="#bfae8e" stroke-width="2"/></g>`,
};
const cache={};
window.ICON=function(name){if(!cache[name]){const s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${S[name]}</svg>`;cache[name]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)}return cache[name]};
window.ICON_NAMES=Object.keys(S);
const imgs={};window.ICON_IMG=function(name){if(!imgs[name]){const i=new Image();i.src=ICON(name);imgs[name]=i}return imgs[name]};
ICON_NAMES.forEach(n=>ICON_IMG(n));
})();
