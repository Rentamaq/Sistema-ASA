/* Fichas de ASA Biblioteca. Las cláusulas salen del texto de cada PDF de esta carpeta. */
function star(cx,cy,ro,ri,n){const p=[];for(let i=0;i<2*n;i++){const r=i%2?ri:ro,a=Math.PI*i/n-Math.PI/2;p.push((cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1))}return p.join(' ')}
const W=(cx,cy,r)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--ill-wheel)"/><circle cx="${cx}" cy="${cy}" r="${r*.4}" fill="var(--ill-gray)"/>`;
const SKY=`<rect width="200" height="140" fill="var(--ill-sky)"/>`;
const GROUND=`<rect y="112" width="200" height="28" fill="var(--ill-ground)"/>`;
const CHOCK=(x)=>`<polygon points="${x},112 ${x+12},112 ${x},101" fill="var(--ill-orange)"/>`;

const ART={
'01':SKY+GROUND+
 `<polygon points="0,112 0,80 125,80 150,112" fill="var(--ill-rock)"/>
  <polygon points="${star(78,62,40,17,12)}" fill="var(--ill-orange)"/>
  <polygon points="${star(78,62,22,10,10)}" fill="var(--ill-yellow)"/>
  <polygon points="30,34 37,30 39,37" fill="var(--ill-rock2)"/><polygon points="128,30 136,33 131,40" fill="var(--ill-rock2)"/>
  <polygon points="118,58 126,56 124,64" fill="var(--ill-rock2)"/><polygon points="40,62 46,58 48,66" fill="var(--ill-rock2)"/>
  <polyline points="78,82 100,96 150,98 168,108" fill="none" stroke="var(--ill-red)" stroke-width="2" stroke-dasharray="4 3"/>
  <line x1="178" y1="112" x2="178" y2="62" stroke="var(--ill-dark)" stroke-width="3"/>
  <polygon points="178,62 198,69 178,76" fill="var(--ill-red)"/>`,
'02':SKY+GROUND+
 `<rect x="22" y="48" width="156" height="56" rx="9" fill="var(--ill-yellow)"/>
  <rect x="22" y="88" width="156" height="5" fill="var(--ill-white)" opacity=".8"/>
  ${[0,1,2,3,4,5].map(i=>`<rect x="${32+i*20}" y="57" width="16" height="18" rx="2" fill="var(--ill-glass)"/>`).join('')}
  <rect x="155" y="57" width="16" height="35" rx="2" fill="var(--ill-glass)" stroke="var(--ill-dark)" stroke-width="1"/>
  <rect x="94" y="41" width="12" height="7" rx="2" fill="var(--ill-orange)"/>
  ${W(55,104,12)}${W(148,104,12)}`,
'03':SKY+GROUND+
 `<rect x="128" y="106" width="68" height="6" fill="var(--ill-red)"/>
  ${[0,1,2,3,4].map(i=>`<rect x="${132+i*14}" y="106" width="7" height="6" fill="var(--ill-white)"/>`).join('')}
  <line x1="36" y1="98" x2="18" y2="110" stroke="var(--ill-dark)" stroke-width="4"/><rect x="8" y="108" width="20" height="4" fill="var(--ill-load)"/>
  <line x1="104" y1="98" x2="122" y2="110" stroke="var(--ill-dark)" stroke-width="4"/><rect x="112" y="108" width="20" height="4" fill="var(--ill-load)"/>
  <rect x="28" y="82" width="84" height="18" rx="3" fill="var(--ill-yellow)"/>
  <rect x="88" y="66" width="24" height="18" rx="3" fill="var(--ill-yellow)"/><rect x="94" y="70" width="13" height="9" fill="var(--ill-glass)"/>
  <line x1="56" y1="82" x2="160" y2="22" stroke="var(--ill-yellow)" stroke-width="8" stroke-linecap="round"/>
  <line x1="56" y1="82" x2="160" y2="22" stroke="var(--ill-dark)" stroke-width="1" stroke-dasharray="3 5"/>
  <line x1="160" y1="22" x2="160" y2="62" stroke="var(--ill-dark)" stroke-width="1.5"/>
  <path d="M160 62 v5 a4 4 0 1 1 -6 3" fill="none" stroke="var(--ill-dark)" stroke-width="2"/>
  <line x1="152" y1="70" x2="146" y2="78" stroke="var(--ill-dark)"/><line x1="160" y1="70" x2="174" y2="78" stroke="var(--ill-dark)"/>
  <rect x="140" y="78" width="40" height="18" fill="var(--ill-load)"/>
  <polyline points="180,90 192,104" stroke="var(--ill-dark)" stroke-dasharray="3 2" fill="none"/>
  ${W(44,102,7)}${W(96,102,7)}`,
'04':SKY+GROUND+
 `<rect x="58" y="112" width="6" height="28" fill="var(--ill-rock2)"/>
  <line x1="61" y1="40" x2="61" y2="132" stroke="var(--ill-gray)" stroke-width="3"/>
  <circle cx="50" cy="108" r="7" fill="var(--ill-ground)" opacity=".8"/><circle cx="72" cy="106" r="8" fill="var(--ill-ground)" opacity=".8"/>
  <rect x="26" y="96" width="112" height="16" rx="8" fill="var(--ill-dark)"/>
  ${[0,1,2,3,4].map(i=>`<circle cx="${38+i*22}" cy="104" r="4" fill="var(--ill-gray)"/>`).join('')}
  <rect x="40" y="76" width="70" height="20" rx="3" fill="var(--ill-yellow)"/>
  <rect x="104" y="58" width="30" height="38" rx="3" fill="var(--ill-yellow)"/><rect x="110" y="63" width="18" height="14" fill="var(--ill-glass)"/>
  <rect x="54" y="12" width="14" height="80" fill="none" stroke="var(--ill-yellow)" stroke-width="4"/>
  ${[0,1,2,3].map(i=>`<line x1="54" y1="${14+i*20}" x2="68" y2="${34+i*20}" stroke="var(--ill-yellow)" stroke-width="2"/>`).join('')}`,
'05':SKY+
 `<polygon points="100,14 172,126 28,126" fill="var(--ill-yellow)" stroke="var(--ill-dark)" stroke-width="7" stroke-linejoin="round"/>
  <polygon points="108,44 80,90 98,90 88,116 124,72 104,72 116,44" fill="var(--ill-dark)"/>
  <line x1="14" y1="20" x2="14" y2="130" stroke="var(--ill-rock2)" stroke-width="4"/><line x1="4" y1="26" x2="24" y2="26" stroke="var(--ill-rock2)" stroke-width="3"/>
  <line x1="186" y1="20" x2="186" y2="130" stroke="var(--ill-rock2)" stroke-width="4"/><line x1="176" y1="26" x2="196" y2="26" stroke="var(--ill-rock2)" stroke-width="3"/>
  <path d="M6 26 Q100 44 178 26 M22 26 Q100 50 194 26" fill="none" stroke="var(--ill-dark)" stroke-width="1.5"/>`,
'06':SKY+GROUND+
 `<rect x="14" y="34" width="96" height="7" fill="var(--ill-dark)"/><rect x="14" y="41" width="96" height="4" fill="var(--ill-yellow)"/>
  <line x1="22" y1="45" x2="22" y2="112" stroke="var(--ill-dark)" stroke-width="4"/><line x1="102" y1="45" x2="102" y2="112" stroke="var(--ill-dark)" stroke-width="4"/>
  <line x1="14" y1="16" x2="110" y2="16" stroke="var(--ill-yellow)" stroke-width="3"/><line x1="14" y1="16" x2="14" y2="34" stroke="var(--ill-yellow)" stroke-width="3"/><line x1="110" y1="16" x2="110" y2="34" stroke="var(--ill-yellow)" stroke-width="3"/>
  <g transform="rotate(35 140 64)"><rect x="128" y="60" width="26" height="7" rx="3" fill="var(--ill-gray)"/><circle cx="156" cy="63.5" r="7" fill="var(--ill-gray)"/><circle cx="159" cy="63.5" r="3.5" fill="var(--ill-sky)"/></g>
  <line x1="128" y1="34" x2="128" y2="50" stroke="var(--ill-dark)" stroke-width="1.5"/><line x1="140" y1="32" x2="140" y2="46" stroke="var(--ill-dark)" stroke-width="1.5"/><line x1="152" y1="36" x2="152" y2="50" stroke="var(--ill-dark)" stroke-width="1.5"/>
  <line x1="120" y1="112" x2="120" y2="86" stroke="var(--ill-dark)" stroke-width="3"/><line x1="190" y1="112" x2="190" y2="86" stroke="var(--ill-dark)" stroke-width="3"/>
  <rect x="118" y="86" width="74" height="7" fill="var(--ill-red)"/>
  ${[0,1,2,3,4].map(i=>`<rect x="${122+i*14}" y="86" width="7" height="7" fill="var(--ill-white)"/>`).join('')}`,
'07':SKY+
 `<polygon points="0,22 58,22 72,48 104,48 120,78 150,78 172,140 0,140" fill="var(--ill-rock)"/>
  <polygon points="150,78 200,78 200,140 172,140" fill="var(--ill-ground)"/>
  <polyline points="20,22 26,34 22,44 30,56" fill="none" stroke="var(--ill-dark)" stroke-width="2.5"/>
  <polyline points="80,48 86,60 82,70" fill="none" stroke="var(--ill-dark)" stroke-width="2.5"/>
  <polygon points="122,86 132,82 134,92 124,94" fill="var(--ill-rock2)"/>
  <polygon points="138,98 146,96 146,104 138,105" fill="var(--ill-rock2)"/>
  <polygon points="150,112 160,110 160,118 150,119" fill="var(--ill-rock2)"/>
  <rect x="172" y="70" width="22" height="8" rx="2" fill="var(--ill-ground)" stroke="var(--ill-rock2)"/>
  <polygon points="183,30 198,56 168,56" fill="var(--ill-yellow)" stroke="var(--ill-dark)" stroke-width="2"/>
  <text x="183" y="53" text-anchor="middle" font-size="16" font-weight="900" fill="var(--ill-dark)">!</text>`,
'08':SKY+GROUND+
 `<polygon points="10,80 44,82 44,110 14,110" fill="var(--ill-dark)"/>
  <line x1="72" y1="74" x2="40" y2="92" stroke="var(--ill-yellow)" stroke-width="9" stroke-linecap="round"/>
  <rect x="60" y="62" width="104" height="30" rx="4" fill="var(--ill-yellow)"/>
  <rect x="94" y="30" width="40" height="34" rx="3" fill="var(--ill-yellow)"/><rect x="100" y="35" width="28" height="22" fill="var(--ill-glass)"/>
  <rect x="108" y="23" width="10" height="7" rx="2" fill="var(--ill-orange)"/>
  <rect x="60" y="80" width="104" height="4" fill="var(--ill-white)" opacity=".85"/>
  ${W(82,96,18)}${W(146,96,18)}${CHOCK(166)}`,
'09':SKY+
 `<path d="M76 70 V48 a24 24 0 0 1 48 0 V70" fill="none" stroke="var(--ill-gray)" stroke-width="10"/>
  <rect x="62" y="66" width="76" height="58" rx="9" fill="var(--ill-red)"/>
  <circle cx="100" cy="88" r="7" fill="var(--ill-dark)"/><rect x="97" y="90" width="6" height="16" rx="2" fill="var(--ill-dark)"/>
  <line x1="124" y1="56" x2="150" y2="64" stroke="var(--ill-dark)" stroke-width="1.5"/>
  <g transform="rotate(8 166 84)"><rect x="144" y="62" width="46" height="56" rx="4" fill="var(--ill-white)" stroke="var(--ill-red)" stroke-width="3"/>
  <circle cx="167" cy="68" r="2.5" fill="var(--ill-dark)"/>
  <text x="167" y="86" text-anchor="middle" font-size="9" font-weight="900" fill="var(--ill-red)">PELIGRO</text>
  <text x="167" y="99" text-anchor="middle" font-size="7" font-weight="700" fill="#2b2f36">NO</text>
  <text x="167" y="108" text-anchor="middle" font-size="7" font-weight="700" fill="#2b2f36">OPERAR</text></g>
  <text x="38" y="112" text-anchor="middle" font-size="22" font-weight="900" fill="var(--ill-dark)">0 V</text>`,
'10':SKY+GROUND+
 `<line x1="164" y1="74" x2="164" y2="10" stroke="var(--ill-dark)" stroke-width="2"/>
  <polygon points="164,10 186,16 164,22" fill="var(--ill-red)"/><circle cx="164" cy="9" r="3" fill="var(--ill-orange)"/>
  <rect x="20" y="70" width="160" height="28" rx="6" fill="var(--ill-white)" stroke="var(--ill-dark)" stroke-width="1.5"/>
  <polygon points="58,70 74,44 122,44 128,70" fill="var(--ill-white)" stroke="var(--ill-dark)" stroke-width="1.5"/>
  <polygon points="66,68 78,48 96,48 96,68" fill="var(--ill-glass)"/><polygon points="100,68 100,48 118,48 123,68" fill="var(--ill-glass)"/>
  <rect x="88" y="38" width="16" height="6" rx="2" fill="var(--ill-orange)"/>
  <rect x="20" y="82" width="160" height="4" fill="var(--ill-red)" opacity=".8"/>
  ${W(52,100,13)}${W(148,100,13)}${CHOCK(163)}`,
'11':
 `<rect width="200" height="140" fill="var(--ill-sky)"/><rect y="44" width="200" height="96" fill="var(--ill-ground)"/>
  <polygon points="88,44 112,44 196,140 4,140" fill="var(--ill-dark)"/>
  <polygon points="99,50 101,50 102,60 98,60" fill="var(--ill-yellow)"/><polygon points="98,70 102,70 104,86 96,86" fill="var(--ill-yellow)"/><polygon points="96,98 104,98 107,124 93,124" fill="var(--ill-yellow)"/>
  <line x1="166" y1="100" x2="166" y2="52" stroke="var(--ill-gray)" stroke-width="3"/>
  <circle cx="166" cy="40" r="18" fill="var(--ill-white)" stroke="var(--ill-red)" stroke-width="5"/>
  <text x="166" y="46" text-anchor="middle" font-size="16" font-weight="900" fill="#2b2f36">30</text>
  <polygon points="34,124 42,96 50,124" fill="var(--ill-orange)"/><rect x="38" y="106" width="8" height="4" fill="var(--ill-white)"/>
  <polygon points="16,104 22,84 28,104" fill="var(--ill-orange)"/>`,
'12':SKY+GROUND+
 `<rect x="30" y="94" width="76" height="14" rx="3" fill="var(--ill-yellow)"/>${W(44,110,6)}${W(92,110,6)}
  <line x1="66" y1="94" x2="138" y2="46" stroke="var(--ill-yellow)" stroke-width="8" stroke-linecap="round"/>
  <line x1="66" y1="94" x2="138" y2="46" stroke="var(--ill-dark)" stroke-width="1" stroke-dasharray="3 5"/>
  <circle cx="148" cy="16" r="7" fill="#e3b58f"/><path d="M140 14 a8 8 0 0 1 16 0 z" fill="var(--ill-yellow)"/>
  <rect x="143" y="23" width="11" height="18" rx="3" fill="var(--ill-orange)"/>
  <path d="M154 30 q14 4 12 16" fill="none" stroke="var(--ill-red)" stroke-width="2.5"/>
  <rect x="122" y="44" width="52" height="16" fill="var(--ill-dark)"/>
  <line x1="122" y1="30" x2="174" y2="30" stroke="var(--ill-dark)" stroke-width="3"/>
  <line x1="122" y1="30" x2="122" y2="44" stroke="var(--ill-dark)" stroke-width="3"/><line x1="174" y1="30" x2="174" y2="44" stroke="var(--ill-dark)" stroke-width="3"/>
  <line x1="122" y1="37" x2="174" y2="37" stroke="var(--ill-dark)" stroke-width="1.5"/>
  <text x="44" y="40" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ill-dark)">&gt;1,8 m</text>
  <line x1="44" y1="48" x2="44" y2="86" stroke="var(--ill-dark)" stroke-width="1.5" stroke-dasharray="3 3"/>`,
'14':SKY+
 `<rect y="78" width="200" height="62" fill="var(--ill-water)"/>
  <path d="M60 92 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="var(--ill-water2)" stroke-width="3"/>
  <path d="M70 112 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="var(--ill-water2)" stroke-width="3"/>
  <polygon points="0,70 52,70 78,140 0,140" fill="var(--ill-ground)"/>
  <rect x="8" y="58" width="44" height="12" rx="3" fill="var(--ill-rock)"/>
  <line x1="18" y1="58" x2="18" y2="40" stroke="var(--ill-dark)" stroke-width="2"/><line x1="46" y1="58" x2="46" y2="40" stroke="var(--ill-dark)" stroke-width="2"/>
  <rect x="16" y="40" width="32" height="5" fill="var(--ill-red)"/><rect x="24" y="40" width="8" height="5" fill="var(--ill-white)"/><rect x="40" y="40" width="6" height="5" fill="var(--ill-white)"/>
  <circle cx="140" cy="100" r="18" fill="none" stroke="var(--ill-white)" stroke-width="10"/>
  <circle cx="140" cy="100" r="18" fill="none" stroke="var(--ill-red)" stroke-width="10" stroke-dasharray="14.14 14.14"/>
  <path d="M156 18 h12 l4 10 l4 -10 h12 l4 8 v32 h-40 v-32 z" fill="var(--ill-orange)" stroke="var(--ill-dark)" stroke-width="1.5"/>
  <rect x="152" y="40" width="40" height="5" fill="var(--ill-white)"/><line x1="172" y1="28" x2="172" y2="58" stroke="var(--ill-dark)" stroke-width="1.5"/>`,
'17':SKY+
 `<rect x="20" y="96" width="160" height="10" fill="var(--ill-gray)"/><line x1="40" y1="106" x2="40" y2="140" stroke="var(--ill-dark)" stroke-width="5"/><line x1="160" y1="106" x2="160" y2="140" stroke="var(--ill-dark)" stroke-width="5"/>
  <rect x="60" y="86" width="70" height="10" fill="var(--ill-rock2)"/>
  <line x1="150" y1="60" x2="102" y2="86" stroke="var(--ill-dark)" stroke-width="6" stroke-linecap="round"/>
  <polygon points="${star(100,86,15,5,8)}" fill="var(--ill-yellow)"/><circle cx="100" cy="86" r="4" fill="var(--ill-white)"/>
  <path d="M96 74 q-8 -10 2 -18 q10 -8 2 -18" fill="none" stroke="var(--ill-gray)" stroke-width="4" opacity=".8"/>
  <path d="M106 74 q8 -10 -2 -18 q-8 -8 4 -18" fill="none" stroke="var(--ill-gray)" stroke-width="3" opacity=".6"/>
  <polygon points="78,30 122,30 112,16 88,16" fill="var(--ill-yellow)" stroke="var(--ill-dark)" stroke-width="2"/>
  <rect x="94" y="0" width="12" height="16" fill="var(--ill-yellow)" stroke="var(--ill-dark)" stroke-width="2"/>
  <path d="M86 36 l4 -4 M114 36 l-4 -4" stroke="var(--ill-dark)" stroke-width="2"/>`

,'13':SKY+
 `<ellipse cx="92" cy="86" rx="62" ry="26" fill="var(--ill-gray)" stroke="var(--ill-dark)" stroke-width="3"/>
  <rect x="70" y="36" width="44" height="28" rx="4" fill="var(--ill-dark)"/>
  <rect x="82" y="22" width="20" height="16" fill="var(--ill-yellow)"/>
  <circle cx="92" cy="78" r="7" fill="#e3b58f"/>
  <rect x="84" y="85" width="16" height="16" rx="3" fill="var(--ill-orange)"/>
  <circle cx="156" cy="40" r="16" fill="var(--ill-white)" stroke="var(--ill-dark)" stroke-width="2"/>
  <text x="156" y="45" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ill-dark)">O₂</text>
  <rect x="128" y="96" width="52" height="16" rx="2" fill="var(--ill-white)" stroke="var(--ill-red)" stroke-width="2"/>
  <text x="154" y="107" text-anchor="middle" font-size="7" font-weight="800" fill="var(--ill-red)">PERMISO</text>`,
'15':SKY+GROUND+
 `<circle cx="74" cy="78" r="42" fill="var(--ill-dark)"/>
  <circle cx="74" cy="78" r="24" fill="var(--ill-gray)"/>
  <circle cx="74" cy="78" r="8" fill="var(--ill-yellow)"/>
  <circle cx="148" cy="52" r="26" fill="none" stroke="var(--ill-red)" stroke-width="3" stroke-dasharray="5 4"/>
  <text x="148" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ill-dark)">10 m</text>
  <rect x="124" y="98" width="56" height="12" rx="3" fill="var(--ill-yellow)" stroke="var(--ill-dark)" stroke-width="1.5"/>
  <line x1="152" y1="98" x2="108" y2="78" stroke="var(--ill-dark)" stroke-width="2"/>`,
'16':SKY+GROUND+
 `<line x1="28" y1="112" x2="28" y2="34" stroke="var(--ill-dark)" stroke-width="5"/>
  <line x1="172" y1="112" x2="172" y2="34" stroke="var(--ill-dark)" stroke-width="5"/>
  <rect x="28" y="46" width="144" height="12" fill="var(--ill-red)"/>
  <rect x="28" y="62" width="144" height="12" fill="var(--ill-yellow)"/>
  <rect x="28" y="78" width="144" height="12" fill="var(--ill-red)"/>
  <rect x="74" y="38" width="52" height="26" rx="3" fill="var(--ill-white)" stroke="var(--ill-dark)" stroke-width="1.5"/>
  <text x="100" y="55" text-anchor="middle" font-size="8" font-weight="800" fill="var(--ill-dark)">ETIQUETA</text>`,
'plan':SKY+
 `<rect x="46" y="16" width="108" height="112" rx="6" fill="var(--ill-white)" stroke="var(--ill-dark)" stroke-width="2"/>
  <rect x="46" y="16" width="108" height="24" fill="var(--ill-yellow)"/>
  <text x="100" y="33" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ill-dark)">EECC</text>
  ${[0,1,2,3].map(i=>`<rect x="60" y="${50+i*16}" width="12" height="12" rx="2" fill="none" stroke="var(--ill-dark)" stroke-width="1.5"/><path d="M62 ${56+i*16} l3 3 6-6" fill="none" stroke="var(--ill-orange)" stroke-width="2"/>`).join('')}
  <text x="118" y="116" text-anchor="middle" font-size="16" font-weight="900" fill="var(--ill-dark)">80%</text>`,
'riesgos':SKY+
 `<rect x="34" y="14" width="132" height="114" rx="6" fill="var(--ill-white)" stroke="var(--ill-dark)" stroke-width="2"/>
  <rect x="34" y="14" width="132" height="20" fill="var(--ill-red)"/>
  <text x="100" y="28" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">HPRC</text>
  ${[0,1,2,3,4,5,6,7,8].map(i=>{const c=i%3,r=(i/3)|0;return `<rect x="${46+c*38}" y="${42+r*26}" width="32" height="20" rx="3" fill="${i%2?'var(--ill-yellow)':'var(--ill-orange)'}"/>`;}).join('')}`

};


const DOCS = [
{id:'HPRC-01',grupo:'hprc',art:'01',codigo:'HPRC-01',titulo:'Tronaduras y uso de explosivos',rev:'Rev. marzo 2024',pdf:'HPRC-01.pdf',drive:'1ar5eP9ImQ3zFeRwH1ViUdgbmg2REVWJD',
 lead:'Controla el almacenamiento, transporte y uso de explosivos para que nadie quede expuesto a una detonación no planificada.',
 k:[['No fumar ni tener llama abierta a menos de 15 m de un vehículo con explosivos, de un polvorín o de detonadores','1.1.2'],['Polvorín vallado, cerrado y con inventario completo cada 7 días','1.2.1–1.2.2, 1.3.5'],['El patrón de voladura se valla, con banderolas y señalización, antes de usar explosivos','1.4.2'],['Guardias identificados y con radio bloquean el acceso a la zona de exclusión','1.6.6–1.6.7'],['Tormenta eléctrica a menos de 8 km del patrón: evacuar','1.9.2'],['Los tiros quedados se señalizan y se barricadan, también de noche','1.8.2'],['Los dinamiteros están certificados o autorizados por la autoridad local','3.2.5']],
 f:['Ingreso al patrón de voladura sin aprobación del responsable','Tiro quedado sin señalizar después de la inspección']},
{id:'HPRC-02',grupo:'hprc',art:'02',codigo:'HPRC-02',titulo:'Buses y transporte de personas',rev:'Rev. marzo 2024',pdf:'HPRC-02.pdf',drive:'1N1SH-5-s_ymQgcoBIBsZo6ttZg9PPaG5',
 lead:'Aplica a vehículos de 12 o más pasajeros. Busca que el bus resista un vuelco y que todos puedan evacuar.',
 k:[['Inspección diaria; con falla crítica queda fuera de servicio','1.2.1'],['Cabina con protección antivuelco ECE-R66 o equivalente, IVMS, ABS, ESC y TCS','2.1.1'],['Cinturón de 3 puntas para conductor y acompañante, y de al menos 2 puntas para cada pasajero','2.1.1'],['Neumáticos no recauchutados','2.1.1'],['Extintor, dispositivo para romper cristales, tres triángulos, chaleco y ruta de evacuación señalizada','2.1.1'],['En zona operativa: baliza y pértiga independientes del encendido, cámara de retroceso y 2 cuñas','2.2.1']],
 f:['Pasajeros sin cinturón','Bus estacionado sin cuñas']},
{id:'HPRC-03',grupo:'hprc',art:'03',codigo:'HPRC-03',titulo:'Grúas e izamientos',rev:'Rev. marzo 2024',pdf:'HPRC-03.pdf',drive:'1_8mIMyBU0xO0lR4Kb9gUNFU-Z7vvjcP2',
 lead:'Evita que una carga suspendida caiga o golpee a alguien, y que la grúa se vuelque.',
 k:[['Todo izaje tiene plan y evaluación de riesgos, o un procedimiento documentado si es rutinario','1.1.1'],['La carga se controla para que no oscile; el estándar cita vientos o cuerdas guía','1.1.2'],['Zona de exclusión con barricada bajo la carga, con radio de cola y trayectoria de caída','1.1.4–1.1.5'],['En grúa móvil, la demarcación interna queda a más de 2 m del radio del contrapeso','1.1.6'],['Nadie permanece en el radio del contrapeso más 2 m mientras la grúa se mueve','3.2.2'],['Grúas, aparejos y anclajes permanentes con certificado de inspección vigente','1.2.1'],['Izaje crítico: 80 % o más de una grúa móvil, 90 % o más de una fija, más de 100 t, varias grúas u otro caso de la definición','Def.'],['Estabilizadores totalmente desplegados sobre base estable, con esteras o maderos si hace falta','2.3.1–2.3.2'],['Pestillo de seguridad en todos los ganchos de la grúa','2.2.5'],['Nadie bajo una carga suspendida ni en la línea de fuego','3.2.1']],
 f:['Personas bajo la carga o dentro del radio del contrapeso más 2 m','Eslinga sin certificado o gancho sin pestillo']},
{id:'HPRC-04',grupo:'hprc',art:'04',codigo:'HPRC-04',titulo:'Perforación',rev:'Rev. marzo 2024',pdf:'HPRC-04.pdf',drive:'1Ql2nGMTsqo24eI4nUPx2wq2aAJiKIKjP',
 lead:'Protege al operador y al ayudante de partes en movimiento, mangueras de alta presión y caída de objetos en la perforadora.',
 k:[['Inspección al ingresar a faena y preoperacional diario','1.1'],['Bloqueo y etiquetado para intervenir el equipo','1.2'],['Zona de exclusión por mangueras y por caída de objetos','1.3'],['Nadie sube al mástil por encima de 1,8 m','1.5.1'],['Protecciones con enclavamiento y al menos 3 paradas de emergencia','2.1'],['Manguera hidráulica de alta presión con envoltura secundaria','2.2.1'],['Aire de alta presión y gran volumen con retenes de látigo de doble anclaje','2.2.3']],
 f:['Manguera de alta presión sin envoltura o sin retén de látigo','Guarda retirada o parada de emergencia que no corta']},
{id:'HPRC-05',grupo:'hprc',art:'05',codigo:'HPRC-05',titulo:'Trabajos eléctricos',rev:'Rev. marzo 2024',pdf:'HPRC-05.pdf',drive:'1VD4rfY0uEO3U5gPI_MNCn1TsVHM2j5xx',
 lead:'Evita el contacto con energía eléctrica: toda fuente se trata como energizada hasta que una prueba demuestra lo contrario y se aísla.',
 k:[['La fuente se trata como activa hasta probar que está desenergizada y aislarla','1.1.1'],['Trabajo con tensión solo con permiso, prueba y evaluación de riesgos','1.1.5'],['Prohibido puentear disyuntores, diferenciales o la protección del cable de arrastre','1.1.8'],['Distancias mínimas a líneas y conductores aéreos con tensión','1.1.10'],['Cables y equipos portátiles inspeccionados, con tierra o aislamiento comprobados, etiquetados y registrados','1.2.2'],['Protección diferencial (RCD o GFCI) en circuitos de tomas y en equipos portátiles','2.1.4, 2.2.3'],['Generadores y soldadoras conectados a tierra','2.2.5'],['Solo personal cualificado según la normativa local','3.1.1']],
 f:['Equipo portátil sin protección diferencial','Generador o soldadora sin conexión a tierra']},
{id:'HPRC-06',grupo:'hprc',art:'06',codigo:'HPRC-06',titulo:'Caída de objetos',rev:'Rev. marzo 2024',pdf:'HPRC-06.pdf',drive:'1jlEa3Y0Z1tiZKXo_HlDk8HNkRFz61HiZ',
 lead:'Evita que herramientas, materiales o cargas caigan sobre personas, desde altura o desde una gata.',
 k:[['Lo almacenado a más de 2 m del suelo va asegurado','1.1.4'],['Objetos de más de 5 kg en estanterías diseñadas o en el piso','1.1.5'],['Zona de exclusión con barricada bajo el trabajo en altura','1.2.2–1.2.4'],['La gata solo levanta: para trabajar bajo la carga hace falta un soporte secundario certificado','2.1.1'],['Plataformas elevadas con placas de protección y sin huecos de más de 25 mm','2.3.1'],['Herramientas y objetos amarrados para que no caigan a un nivel inferior','2.3.2–2.3.3'],['La carga queda asegurada durante el transporte y la descarga','2.4.1']],
 f:['Trabajo bajo un equipo apoyado solo en la gata','Material suelto en altura en bodega']},
{id:'HPRC-07',grupo:'hprc',art:'07',codigo:'HPRC-07',titulo:'Control del terreno',rev:'Rev. marzo 2024',pdf:'HPRC-07.pdf',drive:'1EdH0NMvz89TSIQD06tOJI4j5uUPnFFMQ',
 lead:'Protege de derrumbes y caída de rocas desde taludes, bancos y paredes del rajo.',
 k:[['Inspección geotécnica diaria y después de cada evento','1.2.1'],['Los resultados se comunican antes de iniciar','1.2.4'],['Zona de exclusión demarcada por encima y por debajo de taludes y muros altos','1.3.1'],['Activadores TARP definidos donde puede haber desprendimientos importantes','1.3.3'],['Bermas, pretiles, mallas o zanjas en la cresta, y barreras de acceso','1.4.1'],['Evaluación personal (por ejemplo Toma 5) del terreno inmediato y de lo que hay arriba y abajo','3.2.1']],
 f:['Equipo al pie de un talud sin la evaluación del turno','Pretil incompleto o bajo']},
{id:'HPRC-08',grupo:'hprc',art:'08',codigo:'HPRC-08',titulo:'Equipos móviles pesados',rev:'Rev. marzo 2024',pdf:'HPRC-08.pdf',drive:'18PKB8g6E4zWJKOBV4yUeZ56WOZ8WmqnK',
 lead:'Cargadores, excavadoras, motoniveladoras, bulldozers y rodillos. El equipo tiene que estar en condición y operarlo alguien autorizado.',
 k:[['Inspección diaria; con falla crítica queda fuera de servicio','1.2.1'],['ROPS y FOPS, doble freno, cinturón de 3 puntas y supresión de incendios','2.1.1'],['Acceso de 3 puntos de contacto y puntos de bloqueo','2.1.1'],['En zona operativa: detección de proximidad, baliza independiente de la llave y cámara de retroceso','2.2.1'],['Mínimo 2 cuñas si el equipo no tiene orugas','2.2.1'],['Operador capacitado, competente y autorizado en ese equipo','3.1.2']],
 f:['Equipo estacionado sin cuñas','Checklist firmado sin haber revisado el equipo']},
{id:'HPRC-09',grupo:'hprc',art:'09',codigo:'HPRC-09',titulo:'Aislamiento de energía peligrosa',rev:'Rev. marzo 2024',pdf:'HPRC-09.pdf',drive:'19B6R4kNIm0lQ-gMfhPWuA9xJ55ylS8Ri',
 lead:'Antes de intervenir un equipo, toda su energía queda aislada, bloqueada y comprobada en cero.',
 k:[['Identificar todas las fuentes y designar un dueño del aislamiento','1.1'],['Probar energía cero; quien llega después también verifica','1.1'],['Cada trabajador pone su candado personal, con llave única','1.1'],['Cada persona retira su propio candado','1.1'],['El aislamiento de circuito de control, incluido el remoto, no sirve para intervenir','1.4.1'],['Los equipos arrendados traen puntos de bloqueo','2.1.1']],
 f:['Intervención sin candado personal','Bloqueo hecho solo con la llave de contacto']},
{id:'HPRC-10',grupo:'hprc',art:'10',codigo:'HPRC-10',titulo:'Vehículos livianos',rev:'Rev. marzo 2024',pdf:'HPRC-10.pdf',drive:'1dy32lajhrcNDoyj9hoDpjNIbn6P2FjPw',
 lead:'Camionetas y vehículos menores: protección de los ocupantes y visibilidad frente a los equipos grandes.',
 k:[['Inspección diaria; con falla crítica queda fuera de servicio','1.2.1'],['5 estrellas Euro NCAP, o la calificación que indica el estándar, más IVMS, ABS, ESC y airbags','2.1.1'],['Neumáticos no recauchutados','2.1.1'],['Extintor, rompevidrios, triángulos y chaleco','2.1.1'],['En zona operativa: baliza, pértiga con luz, radio y alarma de retroceso','2.2.1'],['Dos cuñas en el vehículo, y se usan','2.2.1'],['Conductor con evaluación teórica y práctica','3.1.1']],
 f:['Camioneta estacionada sin cuñas aplicadas','Pértiga o baliza que no funciona']},
{id:'HPRC-11',grupo:'hprc',art:'11',codigo:'HPRC-11',titulo:'Entorno vial',rev:'Rev. marzo 2024',pdf:'HPRC-11.pdf',drive:'1r5FfeVCa7pSh0X-AJs3908SFHZVhr9QP',
 lead:'Reglas de tránsito dentro de la faena para separar equipos grandes, vehículos livianos y peatones.',
 k:[['Inspección previa documentada en cada turno','1.5.5'],['Estacionar marcha atrás; nunca en el ángulo muerto de un equipo pesado','1.5.8'],['Estacionar estable: drenaje en V, joroba o implemento al suelo; si no, cuñas','1.5.9'],['Observadores cuando un equipo pesado se mueve en talleres o zonas peatonales','1.5.10'],['Separación mínima de 50 m entre vehículos en movimiento en el mismo sentido','1.5.14'],['Prohibido usar el teléfono móvil mientras se conduce','1.5.15'],['Preferencia: emergencia, luego extracción, luego otros equipos pesados, luego livianos','1.5.13']],
 f:['Vehículo estacionado de frente fuera de un sector autorizado','Teléfono en la mano mientras se conduce']},
{id:'HPRC-12',grupo:'hprc',art:'12',codigo:'HPRC-12',titulo:'Trabajo en altura',rev:'Rev. marzo 2024',pdf:'HPRC-12.pdf',drive:'19sXITbRsA14_AGPC3AJL6qPWeK1T8mBc',
 lead:'Si no se elimina una caída de más de 1,8 m, el estándar exige protección. Incluye escaleras, andamios y plataformas elevadoras.',
 k:[['Controles de protección contra caídas cuando la exposición supera 1,8 m','1.1.2'],['Plan de rescate escrito y ensayado','1.4'],['Si hay que desplazarse en altura con anticaídas, amarre al 100 %: al menos una cola conectada','2.1.3'],['Anclajes de 2.300 kg (22,5 kN) por persona, diseñados por un ingeniero o por el fabricante','2.2.1'],['En plataforma elevadora de brazo, arnés de cuerpo entero sujeto al anclaje de la canasta','2.10.9'],['El operador de una plataforma móvil elevada tiene la licencia que corresponde','2.10.7'],['Andamio con tarjeta vigente e inspección diaria','2.12'],['La cinta de barrera no se considera barricada','Def.']],
 f:['Plataforma elevadora con el arnés sin conectar','Andamio sin tarjeta de inspección']},
{id:'HPRC-13',grupo:'hprc',art:'13',codigo:'HPRC-13',titulo:'Espacios confinados',rev:'Rev. 19 de noviembre de 2025',pdf:'HPRC-13.pdf',drive:'1InnT8sxflEIjlBestq3ttMx-rfLXFIgN',
 lead:'Gestiona la entrada a un espacio confinado: permiso, atmósfera segura, energías aisladas y rescate listo antes de entrar.',
 k:[['Programa de espacios confinados del sitio, con un responsable','1.1.1–1.1.2'],['Entrada solo con permiso vigente, aprobado por el supervisor de entradas','1.2.1'],['Evaluación de riesgos previa a la tarea, con el personal que entra','1.3.1'],['No se entra si no hay personal de rescate; el plan está publicado en el acceso','1.4.3–1.4.4'],['Las energías se aíslan y se verifican según el estándar de aislamiento, y eso queda en el permiso','1.5.1'],['La prueba atmosférica se hace desde afuera y el monitoreo sigue durante la entrada','1.6.1, 1.6.5'],['Si el espacio estuvo vacío 20 minutos o más, se repite la prueba antes de volver a entrar','1.6.4'],['Si la lectura supera el límite o suena la alarma, se evacúa','1.6.7']],
 f:['Entrada sin permiso, o con el permiso del turno anterior sin reautorizar','Monitor sin prueba de funcionamiento, o rescate que no fue avisado']},
{id:'HPRC-14',grupo:'hprc',art:'14',codigo:'HPRC-14',titulo:'Trabajos en el agua y alrededor del agua',rev:'Rev. 19 de noviembre de 2025',pdf:'HPRC-14.pdf',drive:'1svFXq1_4YyNJTU-tiZRZsKxP3EiEpPzo',
 lead:'Piscinas, relaves y tranques: evita que una persona o un equipo caiga al agua y se ahogue.',
 k:[['Procedimiento escrito y evaluación de riesgos antes de la tarea','1.1'],['Prohibido trabajar solo cuando hay riesgo de ahogamiento','1.2.1'],['El suelo lo evalúa una persona calificada antes de operar cerca del agua','1.5'],['Barreras para que los equipos no entren al agua','1.7'],['Persona de guardia con línea de vista y radio','1.8'],['Dispositivo de flotación personal, con silbato sin bolita en la capa exterior','2.5.1']],
 f:['Equipo junto a una piscina sin barrera','Trabajo en el borde del relave sin persona de guardia']},
{id:'HPRC-15',grupo:'hprc',art:'15',codigo:'HPRC-15',titulo:'Neumáticos y llantas',rev:'Rev. 27 de noviembre de 2025',pdf:'HPRC-15.pdf',drive:'1bIjtNvYtBNF6Y38CCTmaOOVOY0mgs-kW',
 lead:'Cubre neumáticos y llantas fuera de carretera con diámetro de llanta de 25 pulgadas (635 mm) o más. Busca evitar reventones, liberación de energía, incendio y movimiento incontrolado.',
 k:[['Procedimientos para todo el ciclo: reventón, pirólisis, incendio interno y movimiento incontrolado','1.1.1'],['No se manipula ni se transporta a la presión de operación','1.3.3'],['Un neumático de más de 1 m de diámetro exterior va sujeto','1.3.4'],['El equipo se inmoviliza y se acuñan las ruedas antes de sacar o instalar el conjunto','1.5.4'],['Inflar y desinflar a distancia: el operador queda fuera de la trayectoria y al menos a 10 m','1.7.1'],['Zona de exclusión y jaula o barrera de inflado, salvo un sistema de sujeción equivalente','1.7.2, 1.7.4'],['Prohibido soldar, cortar, calentar o esmerilar una llanta con el neumático montado','1.8.1'],['Solo personal formado, evaluado y competente','3.1.2']],
 f:['Alguien inflando al lado del flanco, dentro de los 10 m','Trabajo en caliente con el neumático todavía montado']},
{id:'HPRC-16',grupo:'hprc',art:'16',codigo:'HPRC-16',titulo:'Barricadas',rev:'Rev. 28 de noviembre de 2025',pdf:'HPRC-16.pdf',drive:'1EzxZVXJIM7TYr2GV253B44-DsEKJyeXn',
 lead:'Impide el ingreso no autorizado a una zona donde el peligro puede causar una lesión grave o la muerte. La barricada tiene que ser del tipo que corresponde, ir etiquetada y retirarse cuando ya no aplica.',
 k:[['La barricada cierra por completo el límite de la zona de control de riesgos','1.2.6'],['La rígida impide físicamente la entrada y tiene un punto de acceso controlado','1.3.1'],['La blanda no es el control principal si hay caída a otro nivel, excavación o abertura','1.4.2'],['No sirve la cinta sin marcar ni la cinta de topografía','1.4.4'],['Precaución: cinta amarilla con letras negras; se cruza después de leer la etiqueta','1.5.2'],['Peligro: cinta roja, o roja y blanca, con letras negras; nadie cruza sin permiso del dueño de la zona','1.6.2'],['Etiqueta en todos los lados: dueño y contacto, fecha y motivo','1.7.1'],['Si permanece más de 30 días, entra a la lista de zonas de larga duración','1.8.1'],['Una zona sin etiqueta o abandonada se trata como activa hasta que el dueño la retire','1.9.3']],
 f:['Cinta roja cruzada sin permiso del dueño de la zona','Barricada sin etiqueta, o cinta de precaución donde hay riesgo de caída']},
{id:'HPRC-17',grupo:'hprc',art:'17',codigo:'HPRC-17',titulo:'Humos metálicos de soldadura y procesos afines',rev:'Rev. 5 de septiembre de 2025',pdf:'HPRC-17.pdf',drive:'1ZM9QrAAPugdaq0VuZvHVjTVqHh0CiTe8',
 lead:'Reduce la exposición a humos metálicos al soldar, cortar o esmerilar, tanto de quien suelda como de quien está cerca. No cubre el resto de los riesgos de la soldadura.',
 k:[['La exposición la evalúa un higienista ocupacional o una persona cualificada','1.1.2'],['Zona de exclusión alrededor de la soldadura','1.2.1'],['Extracción localizada: 0,5 m/s en el arco','2.1'],['En interiores, abrir puertas o ventanas no reemplaza la extracción','2.1.13'],['La superficie se limpia de grasa y pintura antes de soldar','2.2'],['Respirador purificador de aire motorizado (PAPR) si la persona suelda más de 1 hora al día','2.3.3']],
 f:['Soldadura en taller sin extracción localizada','Personas cerca del arco, dentro del humo, sin protección respiratoria']},
{id:'plan-cumplimiento',grupo:'apoyo',art:'plan',codigo:'Plan EECC',titulo:'Plan de cumplimiento: listas de verificación HPRC',rev:'Febrero 2026 · Tamara Aguilera Zepeda',pdf:'plan-cumplimiento.pdf',drive:'1I32aIh75KVUwRRx2siYJOv32aQFLxzA9',
 nota:'El anexo 2 del PDF incluye el aviso de PowerPoint: «El contenido generado por IA puede ser incorrecto.»',
 lead:'Plan de verificación mensual de los HPRC en las empresas contratistas. No es un estándar: fija quién verifica, cuántas actividades corresponden y con qué formularios.',
 k:[['Cada empresa contratista verifica los HPRC que le aplican','Objetivo'],['Participan administrador de contrato, supervisores, jefes de terreno u operaciones, y asesores de seguridad','Participantes'],['La meta es el 80 % de los HPRC aplicables, verificados cada mes','Aspectos clave'],['Según dotación (menos de 25, de 25 a 100, más de 100): administrador de contrato 1, 2 o 3 actividades; supervisor o jefe 2, 4 o 6; asesores de seguridad 2, 4 o 6','Pág. 2'],['ACHS Servicios hace al menos dos verificaciones por cada EECC de su cartera; ACHS TMF y GPO tienen KPI 6 al mes','Pág. 2'],['El control de verificación lo hacen solo los asesores de seguridad, en acompañamiento','Anexo 1'],['Aplicabilidad: una vez por contrato, plazo 15 de noviembre. KPI: plazo 20 de noviembre, y se guarda en SharePoint','Anexo 1']],
 f:['Empresa sin formulario de aplicabilidad o sin formulario de KPI','Verificación registrada por alguien que no es asesor de seguridad','Mes cerrado bajo el 80 % de los HPRC aplicables']},
{id:'riesgos-criticos',grupo:'apoyo',art:'riesgos',codigo:'Afiche',titulo:'Riesgos críticos HPRC',rev:'Afiche de consulta · 2026',pdf:'riesgos-criticos.pdf',drive:'1EPAyJV6D7waLbB-34bvQSgTSaXMBKZjO',
 lead:'Lámina de una página: «Si te proteges y ayudas a proteger a las demás personas». Muestra los 17 estándares, cada uno con acceso a Documento y a Lista de verificación.',
 k:[['Recorre HPRC 01 a HPRC 17 en un solo mosaico','Afiche'],['Cada casilla separa «Documento» y «Lista / Verificación»','Afiche'],['Sirve de índice visual de esta biblioteca; el requisito está en el estándar, no en la lámina','Uso']],
 f:['Usarlo para ubicar el estándar y abrir el PDF','No reemplazar con el afiche la lectura de la cláusula']}
];
window.ASA_BIB = { ART, DOCS };
