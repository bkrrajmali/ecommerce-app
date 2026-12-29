// Every product picture is drawn here. Each one stands on the line y = 200.
const stops = (list) => list.map(([at, colour]) => `<stop offset="${at}" stop-color="${colour}"/>`).join('');
const metal = (id, list) => `<linearGradient id="${id}">${stops(list)}</linearGradient>`;

export const defs = `<svg style="position:absolute;width:0;height:0" aria-hidden="true"><defs>
${metal('steel', [[0, '#7f8f98'], [0.14, '#dfe8ec'], [0.3, '#a3b2ba'], [0.55, '#f6fafb'], [0.78, '#a9b8bf'], [1, '#6b7b84']])}
${metal('steel-dark', [[0, '#5c6b74'], [0.3, '#9eadb5'], [0.6, '#7b8b94'], [1, '#4c5b64']])}
${metal('brass', [[0, '#8a5a0c'], [0.16, '#e9b949'], [0.32, '#bf8718'], [0.55, '#ffe39a'], [0.78, '#c98f1c'], [1, '#7a4d08']])}
${metal('brass-dark', [[0, '#6b4307'], [0.4, '#b98018'], [1, '#5c3905']])}
${metal('bronze', [[0, '#6e3f14'], [0.18, '#c98a45'], [0.4, '#a0642a'], [0.6, '#efc083'], [0.8, '#a4682d'], [1, '#5e340f']])}
${metal('iron', [[0, '#1d2326'], [0.25, '#4b555a'], [0.5, '#30383c'], [0.7, '#616c71'], [1, '#1a1f22']])}
${metal('stone', [[0, '#4d5557'], [0.3, '#8d9798'], [0.6, '#727c7e'], [1, '#434a4c']])}
${metal('glaze', [[0, '#c9c8bd'], [0.25, '#ffffff'], [0.65, '#f1f0e8'], [1, '#b9b8ab']])}
${metal('glaze-brown', [[0, '#4d2410'], [0.28, '#a3592d'], [0.6, '#7c3d1c'], [1, '#421d0c']])}
${metal('wood', [[0, '#5a2f17'], [0.4, '#a5673a'], [1, '#532a13']])}
${metal('tea', [[0, '#8d4a17'], [0.4, '#d08a45'], [1, '#8a4513']])}
</defs></svg>`;

const steelCup = (y, h) => `
  <rect x="62" y="${y}" width="76" height="${h}" rx="5" fill="url(#steel)"/>
  <rect x="59" y="${y - 3}" width="82" height="7" rx="3.5" fill="url(#steel)"/>
  <rect x="62" y="${y + 4}" width="76" height="2" fill="#5c6b74" opacity=".45"/>`;

const chaiGlass = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0 0h44l-6 70a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#e8f6f7" opacity=".75"/>
  <path d="M1.4 16h41.2l-4.5 52a4 4 0 0 1-4 3H10a4 4 0 0 1-4-3z" fill="url(#tea)"/>
  <ellipse cx="22" cy="16" rx="20.6" ry="3" fill="#dda469"/>
  <path d="M10 20l3 49M18 20l1.4 50M26 20l-1.4 50M34 20l-3 49" stroke="#fff" stroke-width="2" opacity=".35"/>
  <path d="M6 6l4.6 60" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>
  <ellipse cx="22" cy="0" rx="22" ry="3" fill="none" stroke="#fff" stroke-width="2"/></g>`;

const tier = (y) => `
  <rect x="55" y="${y}" width="90" height="36" rx="6" fill="url(#steel)"/>
  <rect x="52" y="${y - 2}" width="96" height="6" rx="3" fill="url(#steel)"/>
  <rect x="55" y="${y + 4}" width="90" height="2" fill="#4c5b64" opacity=".4"/>`;

const spice = (x, y, colour) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="8" fill="url(#steel-dark)"/><ellipse cx="${x}" cy="${y + 1}" rx="14" ry="6" fill="${colour}"/>`;

const pictures = {
  'coffee-filter': `
    ${steelCup(128, 72)}${steelCup(66, 60)}
    <path d="M62 62c2-12 18-18 38-18s36 6 38 18z" fill="url(#steel)"/>
    <rect x="96" y="33" width="8" height="12" fill="url(#steel-dark)"/>
    <circle cx="100" cy="30" r="8" fill="url(#steel)"/>`,

  'davara-set': `
    <path d="M70 84h60l-7 92H77z" fill="url(#brass)"/>
    <ellipse cx="100" cy="84" rx="33" ry="6" fill="url(#brass)"/>
    <ellipse cx="100" cy="84" rx="27" ry="4" fill="#f7ecdc"/>
    <path d="M78 84c4-8 11-5 14-9 5-5 13-3 15 1 5-2 13 2 15 8z" fill="#fffaf0"/>
    <path d="M42 150h116l-10 42a10 10 0 0 1-10 8H62a10 10 0 0 1-10-8z" fill="url(#brass)"/>
    <rect x="35" y="145" width="130" height="8" rx="4" fill="url(#brass)"/>
    <path d="M43 153h114l-1 4H44z" fill="#5c3905" opacity=".35"/>`,

  'chai-kettle': `
    <path d="M56 96C50 32 150 32 144 96" fill="none" stroke="url(#steel-dark)" stroke-width="6"/>
    <rect x="76" y="42" width="48" height="12" rx="6" fill="url(#wood)"/>
    <path d="M144 166c18-4 22-40 38-62l10 4c-8 32-20 72-50 80z" fill="url(#steel-dark)"/>
    <path d="M50 102h100c10 28 10 66 0 90a12 12 0 0 1-11 8H61a12 12 0 0 1-11-8c-10-24-10-62 0-90z" fill="url(#steel)"/>
    <path d="M56 102c4-14 20-20 44-20s40 6 44 20z" fill="url(#steel)"/>
    <rect x="46" y="99" width="108" height="6" rx="3" fill="url(#steel-dark)"/>
    <circle cx="100" cy="77" r="7" fill="url(#wood)"/>
    <path d="M43 172h114" stroke="#5c6b74" stroke-width="2" opacity=".4"/>`,

  'chai-glasses': `${chaiGlass(54, 98, 0.92)}${chaiGlass(106, 98, 0.92)}${chaiGlass(22, 116, 1.14)}${chaiGlass(76, 116, 1.14)}`,

  'tiffin-carrier': `
    <path d="M46 196V50c0-34 108-34 108 0v146" fill="none" stroke="url(#steel-dark)" stroke-width="6"/>
    ${tier(162)}${tier(122)}${tier(82)}
    <path d="M56 80c3-13 20-18 44-18s41 5 44 18z" fill="url(#steel)"/>
    <rect x="93" y="54" width="14" height="9" rx="4" fill="url(#steel-dark)"/>
    <rect x="42" y="92" width="9" height="26" rx="3" fill="url(#steel)"/><rect x="149" y="92" width="9" height="26" rx="3" fill="url(#steel)"/>`,

  'masala-dabba': `
    <path d="M24 138v44c0 24 152 24 152 0v-44z" fill="url(#steel)"/>
    <ellipse cx="100" cy="138" rx="76" ry="33" fill="url(#steel)"/>
    <ellipse cx="100" cy="139" rx="70" ry="29" fill="#8b9aa2"/>
    ${spice(100, 119, '#e2a313')}${spice(62, 128, '#b3261b')}${spice(138, 128, '#8a5a2b')}
    ${spice(100, 138, '#3d2a1d')}${spice(62, 148, '#c9b27a')}${spice(138, 148, '#5f7a2f')}${spice(100, 158, '#d9622b')}
    <path d="M30 176c20 16 120 16 140 0" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>`,

  'pickle-jar': `
    <path d="M58 92h84c16 14 20 40 16 72-2 22-10 36-22 36H64c-12 0-20-14-22-36-4-32 0-58 16-72z" fill="url(#glaze)"/>
    <path d="M58 92h84c10 9 15 22 17 36H41c2-14 7-27 17-36z" fill="url(#glaze-brown)"/>
    <path d="M60 128v10M84 128v16M118 128v9M138 128v13" stroke="#7c3d1c" stroke-width="7" stroke-linecap="round"/>
    <rect x="62" y="76" width="76" height="18" fill="url(#glaze-brown)"/>
    <path d="M56 78c0-16 20-22 44-22s44 6 44 22z" fill="url(#glaze-brown)"/>
    <rect x="90" y="46" width="20" height="12" rx="6" fill="url(#glaze-brown)"/>
    <path d="M56 142c-3 16-1 32 4 44" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>`,

  'water-pot': `
    <path d="M78 74h44v14c34 8 54 32 54 60 0 34-30 52-76 52s-76-18-76-52c0-28 20-52 54-60z" fill="url(#brass)"/>
    <path d="M58 60h84c-4 10-12 16-20 18H78c-8-2-16-8-20-18z" fill="url(#brass)"/>
    <ellipse cx="100" cy="60" rx="43" ry="6" fill="url(#brass-dark)"/>
    <path d="M27 134c30 10 116 10 146 0M25 144c30 10 120 10 150 0" fill="none" stroke="#6b4307" stroke-width="2" opacity=".55"/>
    <path d="M52 116c-10 10-14 22-13 36" fill="none" stroke="#fff6d8" stroke-width="6" stroke-linecap="round" opacity=".75"/>`,

  'iron-kadai': `
    <path d="M34 136c-24-2-26-28-2-28M166 136c24-2 26-28 2-28" fill="none" stroke="#2a3134" stroke-width="8" stroke-linecap="round"/>
    <path d="M22 122h156c-4 48-36 78-78 78s-74-30-78-78z" fill="url(#iron)"/>
    <ellipse cx="100" cy="122" rx="78" ry="17" fill="#495357"/>
    <ellipse cx="100" cy="123" rx="71" ry="13" fill="#1d2326"/>
    <path d="M42 126c18 9 60 11 86 8" fill="none" stroke="#6f7b80" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,

  uruli: `
    <path d="M10 146h180c0 14-6 22-16 26-12 20-36 28-74 28s-62-8-74-28c-10-4-16-12-16-26z" fill="url(#bronze)"/>
    <ellipse cx="100" cy="146" rx="90" ry="17" fill="url(#bronze)"/>
    <ellipse cx="100" cy="147" rx="77" ry="12" fill="#5e340f"/>
    <ellipse cx="100" cy="150" rx="68" ry="8" fill="#f4e3c1"/>
    <circle cx="76" cy="149" r="4" fill="#c97a2b"/><circle cx="112" cy="152" r="4" fill="#c97a2b"/><circle cx="96" cy="147" r="3" fill="#7e9a3c"/><circle cx="128" cy="148" r="3" fill="#7e9a3c"/>
    <path d="M28 172c30 12 114 12 144 0" fill="none" stroke="#5e340f" stroke-width="2" opacity=".5"/>`,

  'idli-steamer': `
    <path d="M36 134H22v18h14M164 134h14v18h-14" fill="none" stroke="url(#steel-dark)" stroke-width="7" stroke-linejoin="round"/>
    <rect x="34" y="100" width="132" height="100" rx="12" fill="url(#steel)"/>
    <rect x="29" y="94" width="142" height="10" rx="5" fill="url(#steel)"/>
    <rect x="34" y="104" width="132" height="2.500" fill="#4c5b64" opacity=".4"/>
    <path d="M34 94c4-30 32-40 66-40s62 10 66 40z" fill="url(#steel)"/>
    <rect x="86" y="42" width="28" height="12" rx="6" fill="url(#wood)"/>
    <circle cx="136" cy="76" r="4" fill="#4c5b64"/>
    <path d="M36 176h128" stroke="#5c6b74" stroke-width="2" opacity=".4"/>`,

  'stone-mortar': `
    <path d="M118 128L150 36c4-12 24-6 20 7l-28 90z" fill="url(#stone)"/>
    <path d="M36 118h128c2 36-12 58-34 64l6 18H64l6-18c-22-6-36-28-34-64z" fill="url(#stone)"/>
    <ellipse cx="100" cy="118" rx="64" ry="14" fill="#8d9798"/>
    <ellipse cx="100" cy="119" rx="52" ry="10" fill="#3b4244"/>
    <path d="M112 126L126 88l24 8-12 32c-8 3-18 2-26-2z" fill="url(#stone)"/>
    <path d="M58 146h.1M74 162h.1M92 150h.1M116 164h.1M134 148h.1M104 174h.1M80 184h.1M122 186h.1M68 134h.1M146 136h.1" stroke="#2f3638" stroke-width="3.500" stroke-linecap="round" opacity=".5"/>
    <path d="M66 154h.1M86 172h.1M108 156h.1M128 158h.1M98 138h.1" stroke="#dfe5e5" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
};

export const art = (slug) => `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${pictures[slug] ?? '<path d="M50 120h100l-12 80H62z" fill="url(#steel)"/>'}</svg>`;
