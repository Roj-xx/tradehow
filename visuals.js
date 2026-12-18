(function () {
  const ICONS = {
    home: '<path d="M3.5 11 12 3.8 20.5 11"/><path d="M5.5 9.6V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9.6"/><path d="M10 20.5V15.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
    wallet: '<path d="M3.5 8A2.5 2.5 0 0 1 6 5.5h11a1.5 1.5 0 0 1 1.5 1.5v1.5"/><path d="M3.5 8v9.5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2H6A2.5 2.5 0 0 1 3.5 8z"/><path d="M16.5 14h.01"/>',
    tools: '<rect x="5" y="3" width="14" height="18" rx="3"/><rect x="8.5" y="6.5" width="7" height="3" rx="1"/><path d="M9 13.5h.01M12 13.5h.01M15 13.5h.01M9 17h.01M12 17h.01M15 17h.01" stroke-width="2.3"/>',
    ask: '<path d="M12 4C7.3 4 3.5 7.2 3.5 11.2c0 2.1 1 4 2.7 5.3L5.5 20l3.7-1.9c.9.2 1.8.3 2.8.3 4.7 0 8.5-3.2 8.5-7.2S16.7 4 12 4z"/><path d="M8.5 11.3h.01M12 11.3h.01M15.5 11.3h.01" stroke-width="2.3"/>',
    chart: '<path d="M4 5v13.5A1.5 1.5 0 0 0 5.5 20H20"/><path d="M7.5 15.5 11 11.5l3 2.5 4.5-6"/><path d="M15.5 7.8h3v3"/>',
    play: '<circle cx="12" cy="12" r="8.5"/><path d="m10.2 8.8 5 3.2-5 3.2z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    users: '<circle cx="9.5" cy="8.5" r="3.2"/><path d="M3.5 19.5c.4-3.2 2.8-5 6-5s5.6 1.8 6 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M17.5 14.5c2.2.2 3.6 1.7 4 4.5"/>',
    scale: '<path d="M12 4v15.5M7.5 19.5h9M5 7.5h14"/><path d="M5 7.5 2.5 13.5a2.5 2.5 0 0 0 5 0z"/><path d="M19 7.5l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
    alert: '<path d="M10.3 4.6 2.9 17.4a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>',
    shield: '<path d="M12 3.5 19 6v5.6c0 4.3-2.9 7.3-7 8.9-4.1-1.6-7-4.6-7-8.9V6z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><path d="M9.8 17V7.5h3a2.6 2.6 0 0 1 0 5.2H9.8"/><path d="M8 10h6.8M8 12h6.8" stroke-width="1.4"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.8"/><path d="M10.5 5.5h3M11 18.5h2"/>',
    key: '<circle cx="8" cy="15.5" r="3.8"/><path d="M10.8 12.7 19.5 4M16 7.5l2.5 2.5M13.5 10l2 2"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 15v2"/>',
    bank: '<path d="M4 8.5 12 3.7l8 4.8z"/><path d="M6.5 11.5v5.5M10.2 11.5v5.5M13.8 11.5v5.5M17.5 11.5v5.5M4.5 20h15"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.4 2.4 3.6 5.3 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.3-3.6-8.5s1.2-6.1 3.6-8.5z"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m20.5 15.5-4-3.7a1.5 1.5 0 0 0-2 0L7 19.5"/>',
    brain: '<path d="M12 5.5v13"/><path d="M12 5.5a3 3 0 0 0-5.3-1.6A3 3 0 0 0 4 8c0 .8.2 1.5.6 2.1A3.2 3.2 0 0 0 4.5 15.5 3 3 0 0 0 8 19a3 3 0 0 0 4-.5"/><path d="M12 5.5a3 3 0 0 1 5.3-1.6A3 3 0 0 1 20 8c0 .8-.2 1.5-.6 2.1a3.2 3.2 0 0 1 .1 5.4A3 3 0 0 1 16 19a3 3 0 0 1-4-.5"/><path d="M9 10c1.4 0 2.3-.6 3-1.5M15 10c-1.4 0-2.3-.6-3-1.5" stroke-width="1.4"/>',
    check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.2 12.4 2.7 2.7 5-5.6"/>',
    flag: '<path d="M5.5 21V4.5"/><path d="M5.5 5c3-1.5 5 1.5 8 0s4-.5 5-.5v8.5c-1 0-2 .5-5 .5s-5-1.5-8 0"/>',
    fire: '<path d="M12 3.5c.5 3.2 5.5 5.3 5.5 10.3a5.5 5.5 0 0 1-11 0c0-2.2 1-3.7 2.3-4.8.1 1.8.9 2.8 2 3.2C10.4 9.2 10.5 6.2 12 3.5z"/>',
    receipt: '<path d="M6 4.5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v16l-3-1.8-3 1.8-3-1.8-3 1.8z"/><path d="M9 8.5h6M9 12h6"/>',
    sources: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
  };
  const icon = (name, size = 24) => '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';

  // ---- art scenes: 200x150 flat illustrations. Classes (see visuals.css): a=tone, b=mid tint, c=light tint, w=card, n=neutral, k=ink, u=up, d=down, y=warn, o=on-tone; s+sX = strokes
  const CHK = (x, y, k = 1) => '<path class="s so" style="stroke-width:' + 2.5 * k + 'px" d="M' + x + ' ' + y + 'l' + 3 * k + ' ' + 3 * k + 'l' + 6 * k + ' ' + -6 * k + '"/>';
  const SCENES = {
    home: '<path class="a s sa w6" d="M52 76 100 38l48 38z"/><rect class="w" x="64" y="72" width="72" height="50" rx="6"/><rect class="a p" style="--d:2" x="91" y="92" width="18" height="30" rx="5"/><rect class="c" x="72" y="82" width="14" height="14" rx="4"/><rect class="c" x="114" y="82" width="14" height="14" rx="4"/><rect class="a" x="120" y="42" width="9" height="20" rx="2"/><g class="fl"><circle class="y" cx="152" cy="48" r="11"/><path class="s so w2" d="M147 48h10M152 43v10"/></g>',
    book: '<ellipse class="c" cx="100" cy="122" rx="62" ry="8"/><path class="w" d="M100 52C86 44 66 44 46 50v56c20-6 40-6 54 2z"/><path class="w" d="M100 52c14-8 34-8 54-2v56c-20-6-40-6-54 2z"/><path class="s sb w2" d="M100 52v56"/><g class="b"><rect x="56" y="60" width="34" height="4" rx="2"/><rect x="56" y="70" width="30" height="4" rx="2"/><rect x="56" y="80" width="34" height="4" rx="2"/><rect x="110" y="60" width="34" height="4" rx="2"/><rect x="110" y="70" width="26" height="4" rx="2"/></g><rect class="a" x="110" y="80" width="30" height="12" rx="4"/><path class="a p" style="--d:2" d="M126 22h16v34l-8-6-8 6z"/>',
    wallet: '<g class="p" style="--d:1" transform="rotate(-7 90 60)"><rect class="w" x="58" y="34" width="76" height="46" rx="8"/><rect class="b" x="58" y="46" width="76" height="9"/><rect class="c" x="66" y="64" width="26" height="5" rx="2.5"/></g><rect class="a" x="40" y="62" width="120" height="62" rx="14"/><rect class="b" x="120" y="82" width="40" height="24" rx="10"/><circle class="w" cx="134" cy="94" r="5"/><path class="s so w2" style="opacity:.35" d="M52 76h40"/><g class="fl"><circle class="y" cx="160" cy="46" r="14"/><circle class="s so w2" cx="160" cy="46" r="9"/><text class="o tx" x="160" y="47" style="font-size:13px">₱</text></g>',
    tools: '<rect class="w" x="64" y="26" width="72" height="100" rx="14"/><rect class="c" x="73" y="35" width="54" height="22" rx="6"/><path class="s sa w3" d="M80 48h14"/><circle class="a" cx="118" cy="46" r="3.5"/><g class="b"><rect x="74" y="68" width="16" height="12" rx="5"/><rect x="92" y="68" width="16" height="12" rx="5"/><rect x="110" y="68" width="16" height="12" rx="5"/><rect x="74" y="86" width="16" height="12" rx="5"/><rect x="92" y="86" width="16" height="12" rx="5"/><rect x="110" y="86" width="16" height="12" rx="5"/></g><rect class="a" x="74" y="104" width="34" height="12" rx="5"/><rect class="u" x="110" y="104" width="16" height="12" rx="5"/><g class="fl"><circle class="a" cx="150" cy="44" r="15"/><path class="s so w2" d="M144 50l12-12"/><circle class="o" cx="145" cy="39" r="2.5"/><circle class="o" cx="155" cy="49" r="2.5"/></g>',
    ask: '<g class="p" style="--d:1"><rect class="w" x="34" y="30" width="96" height="48" rx="18"/><path class="w" d="M52 74l-12 18 24-14z"/><circle class="b" cx="62" cy="54" r="5"/><circle class="b" cx="82" cy="54" r="5"/><circle class="a" cx="102" cy="54" r="5"/></g><g class="p" style="--d:3"><rect class="a" x="76" y="82" width="92" height="44" rx="18"/><path class="a" d="M150 122l12 16-24-12z"/><rect class="o" style="opacity:.9" x="90" y="96" width="56" height="5" rx="2.5"/><rect class="o" style="opacity:.55" x="90" y="108" width="36" height="5" rx="2.5"/></g><g class="s sb w2"><path d="M154 36v10M149 41h10"/></g>',
    chart: '<rect class="w" x="26" y="26" width="148" height="100" rx="14"/><path class="s sn w2" style="opacity:.55" d="M38 52h124M38 78h124M38 104h124"/><g class="s w2"><path class="su" d="M48 80v28M68 70v32M108 56v32M128 46v36M148 38v34"/><path class="sd" d="M88 66v30"/></g><rect class="u" x="43" y="88" width="10" height="16" rx="3"/><rect class="u" x="63" y="76" width="10" height="20" rx="3"/><rect class="d" x="83" y="76" width="10" height="14" rx="3"/><rect class="u" x="103" y="62" width="10" height="20" rx="3"/><rect class="u" x="123" y="52" width="10" height="20" rx="3"/><rect class="u" x="143" y="44" width="10" height="20" rx="3"/><path class="s sa w3 p" style="--d:3;stroke-dasharray:1 7" d="M40 102 156 40"/>',
    clock: '<circle class="bgd" cx="100" cy="76" r="58"/><circle class="w" cx="100" cy="76" r="44"/><circle class="s sa w6" cx="100" cy="76" r="44" style="stroke-dasharray:200 80;transform:rotate(-90deg);transform-origin:100px 76px"/><g class="s sb w3"><path d="M100 40v6M100 106v6M64 76h6M130 76h6"/></g><path class="s sa w4 p" style="--d:2" d="M100 76V52"/><path class="s sa w4 p" style="--d:3" d="M100 76l16 10"/><circle class="a" cx="100" cy="76" r="5"/><g class="fl"><circle class="y" cx="152" cy="34" r="10"/><path class="s so w2" d="M152 29v5l3 2"/></g>',
    users: '<circle class="bgd" cx="100" cy="76" r="60"/><g class="p" style="--d:1"><circle class="a" cx="52" cy="62" r="15"/><path class="a" d="M24 118c0-18 12-30 28-30s28 12 28 30z"/></g><g class="p" style="--d:2"><circle class="b" cx="148" cy="62" r="15"/><path class="b" d="M120 118c0-18 12-30 28-30s28 12 28 30z"/></g><g class="s w4"><path class="su" d="M84 64h30m-8-8 8 8-8 8"/><path class="sd" d="M116 90H86m8-8-8 8 8 8"/></g>',
    scale: '<ellipse class="c" cx="100" cy="124" rx="50" ry="7"/><path class="b" d="M70 122h60l-6-12H76z"/><rect class="b" x="96" y="38" width="8" height="74" rx="4"/><g class="rk"><path class="s sa w5" d="M54 54 146 40"/><path class="s sn w2" d="M54 54 38 88M54 54 70 88M146 40l-16 34M146 40l16 34"/><path class="a" d="M32 88h44a22 18 0 0 1-44 0z"/><path class="a" d="M124 74h44a22 18 0 0 1-44 0z"/><circle class="y" cx="48" cy="82" r="8"/><circle class="y" cx="64" cy="82" r="8"/><circle class="y" cx="146" cy="68" r="8"/></g><circle class="a" cx="100" cy="36" r="8"/><circle class="w" cx="100" cy="36" r="3"/>',
    alert: '<circle class="bgd" cx="100" cy="76" r="58"/><path class="a s sa w10" d="M100 36 54 114h92z"/><path class="s so w7" d="M100 66v26"/><circle class="o" cx="100" cy="103" r="4.5"/><g class="s sb w3 pl"><path d="M38 66q-8 14 0 28M24 58q-14 22 0 44M162 66q8 14 0 28M176 58q14 22 0 44"/></g>',
    shield: '<path class="s sn w2" style="opacity:.45" d="M24 34h152M24 62h152M24 90h152M24 118h152M40 20v118M80 20v118M120 20v118M160 20v118"/><path class="a" d="M100 24l46 16v36c0 28-18 46-46 56-28-10-46-28-46-56V40z"/><path class="b" d="M100 24l46 16v36c0 28-18 46-46 56z" style="opacity:.55"/><path class="s so w8 p" style="--d:2" d="m78 78 16 16 30-32"/><g class="s sb w2"><path d="M164 24v10M159 29h10M30 112v8M26 116h8"/></g>',
    coin: '<circle class="bgd" cx="100" cy="76" r="60"/><g class="p" style="--d:1"><path class="b" d="M26 112v10a28 10 0 0 0 56 0v-10z"/><ellipse class="a" cx="54" cy="112" rx="28" ry="10"/><path class="b" d="M26 100v10a28 10 0 0 0 56 0v-10z"/><ellipse class="a" cx="54" cy="100" rx="28" ry="10"/><path class="b" d="M26 88v10a28 10 0 0 0 56 0V88z"/><ellipse class="a" cx="54" cy="88" rx="28" ry="10"/></g><g class="fl"><circle class="y" cx="124" cy="68" r="38"/><circle class="s so w2" cx="124" cy="68" r="29"/><text class="o tx" x="124" y="70" style="font-size:40px">₱</text><path class="s sw w3" style="opacity:.5" d="M100 46a30 30 0 0 1 14-12"/></g>',
    phone: '<circle class="bgd" cx="100" cy="76" r="60"/><rect class="a" x="62" y="14" width="76" height="124" rx="16"/><rect class="w" x="67" y="19" width="66" height="114" rx="12"/><rect class="a" x="90" y="23" width="20" height="5" rx="2.5"/><rect class="b" x="74" y="34" width="26" height="5" rx="2.5"/><rect class="c p" style="--d:1" x="74" y="46" width="52" height="42" rx="9"/><rect class="n" x="80" y="52" width="22" height="4" rx="2"/><path class="s su w3" d="M80 80l9-8 8 4 10-12 10-1"/><rect class="u p" style="--d:3" x="74" y="98" width="52" height="24" rx="12"/><rect class="o" x="88" y="108" width="24" height="5" rx="2.5"/><g class="fl">@B(146,42,12,u)@</g>',
    key: '<circle class="bgd" cx="100" cy="76" r="58"/><circle class="s sb w5" cx="64" cy="48" r="22"/><g class="p fl"><circle class="a" cx="72" cy="78" r="26"/><circle class="w" cx="64" cy="78" r="8"/><rect class="a" x="90" y="72" width="64" height="12" rx="6"/><rect class="a" x="130" y="82" width="10" height="16" rx="3"/><rect class="a" x="146" y="82" width="10" height="11" rx="3"/></g><rect class="w" x="44" y="112" width="112" height="24" rx="12"/><g class="a"><circle cx="66" cy="124" r="4"/><circle cx="83" cy="124" r="4"/><circle cx="100" cy="124" r="4"/></g><g class="b"><circle cx="117" cy="124" r="4"/><circle cx="134" cy="124" r="4"/></g>',
    lock: '<circle class="bgd" cx="100" cy="76" r="58"/><path class="s sa w10" d="M76 62V48a24 24 0 0 1 48 0v14"/><rect class="a" x="58" y="60" width="84" height="56" rx="14"/><circle class="o" cx="100" cy="82" r="8"/><rect class="o" x="96.5" y="86" width="7" height="16" rx="3.5"/><rect class="w" x="48" y="124" width="104" height="20" rx="10"/><g class="a"><circle cx="70" cy="134" r="3.5"/><circle cx="85" cy="134" r="3.5"/><circle cx="100" cy="134" r="3.5"/></g><g class="b"><circle cx="115" cy="134" r="3.5"/><circle cx="130" cy="134" r="3.5"/></g>',
    bank: '<circle class="bgd" cx="100" cy="76" r="60"/><path class="a s sa w6" d="M100 30 40 58h120z"/><circle class="w" cx="100" cy="48" r="6"/><rect class="b" x="40" y="60" width="120" height="8" rx="3"/><g class="w"><rect x="50" y="72" width="16" height="38" rx="4"/><rect x="76" y="72" width="16" height="38" rx="4"/><rect x="108" y="72" width="16" height="38" rx="4"/><rect x="134" y="72" width="16" height="38" rx="4"/></g><rect class="b" x="40" y="110" width="120" height="8" rx="3"/><rect class="a" x="32" y="118" width="136" height="10" rx="4"/><g class="p fl" style="--d:3">@B(152,104,17,u)@</g>',
    globe: '<circle class="bgd" cx="100" cy="76" r="60"/><circle class="w" cx="100" cy="76" r="44"/><path class="a" d="M70 60C76 50 92 48 98 56c6 8-2 14-8 20-6 8 0 16-8 22-8-2-16-12-16-22 0-6 0-12 4-16zM110 62c10-4 22 2 24 12s-8 16-16 14c-8-4-12-18-8-26z"/><g class="s sa w2"><ellipse cx="100" cy="76" rx="18" ry="44"/><path d="M56 76h88"/></g><ellipse class="s sb w2" cx="100" cy="76" rx="68" ry="16" style="transform:rotate(-24deg);transform-origin:100px 76px;stroke-dasharray:2 7"/><g class="fl"><circle class="y" cx="152" cy="42" r="14"/><path class="s so w2" d="M152 34v8l5 3"/></g>',
    image: '<circle class="bgd" cx="100" cy="76" r="60"/><rect class="w" x="36" y="26" width="128" height="94" rx="14"/><rect class="c" x="46" y="36" width="108" height="62" rx="8"/><circle class="y" cx="70" cy="56" r="8"/><path class="a" d="M46 90 80 62l24 20 20-16 30 26v0a8 8 0 0 1-8 8H54a8 8 0 0 1-8-8z"/><rect class="b" x="48" y="106" width="44" height="5" rx="2.5"/><g class="p fl" style="--d:3"><circle class="a" cx="152" cy="116" r="19"/><circle class="s sw w3" cx="152" cy="116" r="19"/><path class="s so w2" d="m152 106 8 5v10l-8 5-8-5v-10z"/></g>',
    brain: '<circle class="bgd" cx="100" cy="76" r="60"/><path class="w" d="M70 128v-16C56 104 50 90 52 72c4-24 24-40 48-40 26 0 46 16 46 40 0 12-6 22-16 28v28z"/><path class="s sa w3" d="M70 128v-16C56 104 50 90 52 72c4-24 24-40 48-40 26 0 46 16 46 40 0 12-6 22-16 28v28" style="stroke-opacity:.9"/><path class="s sn w2" d="M100 44v56" style="stroke-dasharray:2 5"/><g class="s sb w3"><path d="M66 60q8-6 14 0t14 0M66 74q8-6 14 0t14 0M66 88q8-6 14 0t14 0"/></g><path class="d p" style="--d:2" d="m118 48-10 16h10l-8 20 20-26h-11l8-10z"/>',
    check: '<circle class="bgd" cx="100" cy="76" r="60"/><rect class="w" x="42" y="24" width="116" height="100" rx="14"/><g class="p" style="--d:1"><circle class="u" cx="64" cy="50" r="9"/>' + '<path class="s so w2" d="m60 50 3 3 6-6"/></g><g class="p" style="--d:2"><circle class="u" cx="64" cy="76" r="9"/><path class="s so w2" d="m60 76 3 3 6-6"/></g><circle class="s sn w2" cx="64" cy="102" r="8"/><g class="b"><rect x="82" y="47" width="56" height="6" rx="3"/><rect x="82" y="73" width="44" height="6" rx="3"/><rect x="82" y="99" width="50" height="6" rx="3"/></g><g class="p fl" style="--d:3">@B(152,116,18,a)@</g>',
    flag: '<circle class="bgd" cx="100" cy="76" r="60"/><path class="b" d="M34 126Q100 80 166 126z"/><rect class="a" x="95" y="26" width="6" height="86" rx="3"/><path class="a p" style="--d:2" d="M101 30h46l-10 16 10 16h-46z"/><path class="s so w2" style="opacity:.55" d="M110 46h22"/><ellipse class="a" cx="98" cy="114" rx="14" ry="4" style="opacity:.35"/><g class="s sb w2"><path d="M40 36v8M36 40h8M162 104v8M158 108h8"/></g>',
    fire: '<circle class="bgd" cx="100" cy="76" r="60"/><rect class="w" x="30" y="84" width="140" height="52" rx="14"/><path class="s sd w4 p" style="--d:2" d="M44 96l26 6 18-4 28 18 22-4 18 10"/><circle class="d" cx="154" cy="122" r="5"/><g transform="translate(100 18) scale(.84) translate(-100 -20)" class="fl"><path class="a" d="M100 20c6 18 30 30 28 52-2 20-16 28-28 28S72 90 72 72c0-14 10-20 14-32 6 6 8 10 8 16 4-10 4-24 6-36z"/><path class="b" d="M100 56c4 10 14 16 12 26-1 10-6 14-12 14s-11-6-11-14c0-8 7-14 11-26z"/></g>',
    receipt: '<circle class="bgd" cx="100" cy="76" r="60"/><g transform="rotate(-4 100 76)"><path class="w" d="M56 22h88v100l-7 8-7-8-7 8-7-8-7 8-7-8-7 8-7-8-7 8-7-8-7 8-7-8z"/><g class="b"><rect x="68" y="42" width="38" height="5" rx="2.5"/><rect x="68" y="56" width="30" height="5" rx="2.5"/><rect x="68" y="70" width="34" height="5" rx="2.5"/></g><g class="a" style="opacity:.55"><rect x="118" y="42" width="14" height="5" rx="2.5"/><rect x="118" y="56" width="14" height="5" rx="2.5"/><rect x="118" y="70" width="14" height="5" rx="2.5"/></g><path class="s sn w2" d="M68 88h64" style="stroke-dasharray:3 5"/><rect class="a" x="68" y="98" width="28" height="8" rx="4"/><rect class="a" x="112" y="98" width="20" height="8" rx="4"/></g><g class="fl"><circle class="y" cx="150" cy="38" r="14"/><text class="o tx" x="150" y="39" style="font-size:15px">₱</text></g>',
    sources: '<circle class="bgd" cx="100" cy="76" r="60"/><g transform="rotate(8 100 70)"><rect class="b" x="74" y="24" width="68" height="88" rx="10"/></g><rect class="w" x="48" y="34" width="68" height="92" rx="10"/><rect class="a" x="58" y="46" width="30" height="7" rx="3.5"/><g class="b"><rect x="58" y="62" width="48" height="5" rx="2.5"/><rect x="58" y="74" width="40" height="5" rx="2.5"/><rect x="58" y="86" width="46" height="5" rx="2.5"/></g><g class="p fl" style="--d:3"><circle class="a" cx="136" cy="104" r="22"/><circle class="s sw w3" cx="136" cy="104" r="22"/><g class="s so w2" transform="translate(136 104) scale(1.1) translate(-12 -12)">' + 'ICON_SOURCES</g></g>'
  };
  SCENES.sources = SCENES.sources.replace('ICON_SOURCES', ICONS.sources);
  SCENES.fallback = SCENES.chart;
  // badge: a check on calm tones; a "!" (warning colours) on red and orange so scam cards never read as "safe"
  // other ticks (shield, checklist rows) also become a "!" / dashes on warning tones
  const warnFix = (t, tone) => tone === 'red' || tone === 'orange' ? t.replace('d="m78 78 16 16 30-32"', 'd="M100 60v28M100 104h.01"').replace(/d="m60 (50|76) 3 3 6-6"/g, 'd="M60 $1h8"') : t;
  const scene = (name, tone) => '<svg class="scene" viewBox="0 0 200 150" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + warnFix(SCENES[name] || SCENES.fallback, tone).replace(/@B\((\d+),(\d+),(\d+),(\w)\)@/g, (m, x, y, r, c) => {
    const k = r / 12, w = 'style="stroke-width:' + (2 * k).toFixed(1) + 'px"', warn = tone === 'red' || tone === 'orange', f = warn ? (tone === 'red' ? 'style="fill:var(--downBadge)"' : 'class="y"') : 'class="' + c + '"';
    return '<circle ' + f + ' cx="' + x + '" cy="' + y + '" r="' + r + '"/><circle class="s sw w3" cx="' + x + '" cy="' + y + '" r="' + r + '"/>' +
      (warn ? '<path class="s so" ' + w + ' d="M' + x + ' ' + (y - r * .42) + 'v' + r * .5 + 'M' + x + ' ' + (+y + r * .4) + 'h.01"/>' : '<path class="s so" ' + w + ' d="m' + (x - 5.5 * k) + ' ' + y + ' ' + 4 * k + ' ' + 4 * k + ' ' + 7 * k + ' ' + -8 * k + '"/>');
  }) + '</svg>';

  // motion helpers: transform/opacity only, every one a no-op under prefers-reduced-motion
  const calm = () => typeof matchMedia === 'undefined' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const NUM = /\d[\d,]*(?:\.\d+)?/g;
  const fx = {
    calm,
    in(el) { if (!calm() && el && el.animate) el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }); },
    out(el, done) {
      if (calm() || !el.animate) return done();
      let f = 0; const fin = () => { if (!f) { f = 1; done(); } };
      el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(24px)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).onfinish = fin; setTimeout(fin, 300);
    },
    // tween every number in el from the ones in oldText (el's text before it was rewritten); needs the same count of numbers
    count(el, oldText) {
      if (!el) return;
      const id = el._fx = (el._fx || 0) + 1; el.removeAttribute('aria-busy');
      const nodes = [], w = document.createTreeWalker(el, 4); while (w.nextNode()) nodes.push(w.currentNode);
      const fin = nodes.map(n => n.data), a = (oldText || '').match(NUM) || [], nb = fin.reduce((n, t) => n + (t.match(NUM) || []).length, 0);
      if (calm() || !nb || a.length !== nb) return;
      let q = 0; // parse once: per text node, its literal pieces and its numbers (from, change, decimals, grouping)
      const parts = fin.map(t => { const lit = t.split(NUM), nums = (t.match(NUM) || []).map(b => { const from = parseFloat(a[q++].replace(/,/g, '')), to = parseFloat(b.replace(/,/g, '')); return { from, d: to - from, f: (b.split('.')[1] || '').length, g: b.includes(',') }; }); return { lit, nums }; });
      if (parts.every(p => p.nums.every(m => !m.d))) return;
      const t0 = performance.now(); el.setAttribute('aria-busy', 'true'); // keeps screen readers quiet until the final value
      const step = now => {
        if (el._fx !== id) return;
        const k = Math.min(1, (now - t0) / 280), e = 1 - Math.pow(1 - k, 3);
        nodes.forEach((n, i) => { n.data = k >= 1 ? fin[i] : parts[i].lit.reduce((r, l, x) => { const m = parts[i].nums[x - 1]; return r + (m ? (m.from + m.d * e).toLocaleString('en-US', { minimumFractionDigits: m.f, maximumFractionDigits: m.f, useGrouping: m.g }) : '') + l; }); });
        if (k < 1) requestAnimationFrame(step); else el.removeAttribute('aria-busy');
      };
      requestAnimationFrame(step);
    }
  };

  // update dst in place to match src (same markup shape): text, classes and styles change, nodes stay, so bar transforms transition
  function morph(dst, src) {
    if (dst.childNodes.length !== src.childNodes.length) { dst.innerHTML = src.innerHTML; return; }
    for (let i = 0; i < src.childNodes.length; i++) {
      const d = dst.childNodes[i], n = src.childNodes[i];
      if (d.nodeName !== n.nodeName) { dst.innerHTML = src.innerHTML; return; }
      if (n.nodeType === 3) { if (d.data !== n.data) d.data = n.data; continue; }
      if (d.className !== n.className) d.className = n.className;
      if (d.getAttribute('style') !== n.getAttribute('style')) d.setAttribute('style', n.getAttribute('style') || '');
      morph(d, n);
    }
  }

  const P = n => '₱' + Number(n).toLocaleString('en-PH', { maximumFractionDigits: 2 });
  const PP = n => '₱' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const S = n => (n < 0 ? '−' : '+') + P(Math.abs(n));
  const sgn = n => n < 0 ? 'neg' : 'pos';
  const lb = (t, x, y, a = 'c', cls = '') => '<span class="lb a' + a + ' ' + cls + '" style="left:' + x + '%;top:' + y + '%">' + t + '</span>';
  const line = (pts, cls = '') => '<svg class="ln ' + cls + '" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts.map(p => p.join(',')).join(' ') + '"/></svg>';
  const dot = (x, y, cls = '') => '<i class="dot ' + cls + '" style="left:' + x + '%;top:' + y + '%"></i>';
  const seg = (items, active) => '<div class="seg" role="group">' + items.map(([v, t]) => '<button type="button" data-seg="' + v + '" aria-pressed="' + (v === active) + '">' + t + '</button>').join('') + '</div>';
  const pane = (v, active, html) => '<div data-pane="' + v + '"' + (v === active ? '' : ' hidden') + '>' + html + '</div>';
  const slider = (id, label, min, max, step, val, extra = '') => '<div class="ctl"><label for="' + id + '">' + label + '</label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" ' + extra + '></div>';
  const wrap = (key, inner, attrs = '') => '<div class="viz viz-' + key + '" ' + attrs + '>' + inner + '</div>';
  const sq = (n, win) => Array.from({ length: n }, (_, i) => '<i class="sq ' + (i < win ? 'w' : 'l') + '"></i>').join('');

  // one candle: wick + body positioned as % of the min..max price range
  const cndl = (o, h, l, c, lo, hi) => {
    const y = v => ((hi - v) / (hi - lo)) * 100;
    return '<i class="wk" style="top:' + y(h) + '%;height:' + (y(l) - y(h)) + '%"></i><i class="bd" style="top:' + y(Math.max(o, c)) + '%;height:' + Math.max(1.5, Math.abs(y(o) - y(c))) + '%"></i>';
  };
  const CANDLES = [[100.2, 101.8, 99.6, 101.4], [101.4, 102.0, 100.1, 100.6], [100.6, 103.2, 100.4, 102.9], [102.9, 104.1, 101.7, 102.1], [102.1, 104.6, 101.9, 104.2], [104.2, 106.0, 103.4, 105.5], [105.5, 105.8, 103.0, 103.6], [103.6, 107.1, 103.3, 106.6]];
  const candleInfo = (i) => {
    const [o, h, l, c] = CANDLES[i], up = c >= o;
    return '<span class="pill ' + (up ? 'badge-up' : 'badge-down') + '">' + (up ? 'Up day' : 'Down day') + '</span> <b>Day ' + (i + 1) + '</b><div class="small">Opened ' + PP(o) + ', closed ' + PP(c) + '. High ' + PP(h) + ', low ' + PP(l) + '.</div>';
  };

  const smooth = pts => { // Catmull-Rom to cubic bezier path (viewBox units)
    let d = 'M' + pts[0].join(',');
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += 'C' + [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]].join(',');
    }
    return d;
  };
  const noise = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) - 0.5; };
  const rising = (n, amp) => Array.from({ length: n }, (_, i) => { const x = (i / (n - 1)) * 100; return [x, Math.min(94, Math.max(6, 82 - x * 0.62 + noise(i + n) * amp))]; });

  // outputs of interactive visuals: pure functions of numbers -> html
  const slide = p => 'transform:translateX(-' + (100 - Math.min(100, p)).toFixed(2) + '%)'; // bars move by transform so they glide
  const OUT = {
    scoreboard(v) {
      const wins = Math.round(v.win / 10), res = wins * v.rr * 100 - (10 - wins) * 100;
      return '<div class="sqs">' + sq(10, wins) + '</div><div class="small muted">' + wins + (wins === 1 ? ' win, ' : ' wins, ') + (10 - wins) + (wins === 9 ? ' loss' : ' losses') + ' · risking ' + P(100) + ' per trade</div><div class="big ' + sgn(res) + '">After 10 trades: ' + S(res) + '</div>';
    },
    onepct(v) {
      const r = (p) => v.acct * Math.pow(1 - p, 10), a = r(0.01), b = r(0.1);
      const bar = (lbl, val, cls) => '<div class="bar"><div class="small">' + lbl + '</div><div class="trk"><i class="' + cls + '" style="' + slide(val / v.acct * 100) + '"></i></div><div class="small num"><b>' + P(Math.round(val)) + '</b> left (' + Math.round(val / v.acct * 100) + '%)</div></div>';
      return '<div class="big">1% = ' + P(v.acct * 0.01) + ' per trade</div><div class="small muted">After 10 losses in a row:</div>' + bar('Risk 1% per trade', a, 'up') + bar('Risk 10% per trade', b, 'dn');
    },
    leverage(v) {
      const x = 100 / v.lev;
      return '<div class="big">' + v.lev + '×</div><div class="trk tall"><i class="' + (v.lev > 10 ? 'dn' : 'up') + '" style="' + slide(x) + '"></i></div><div class="msg">' + (v.lev === 1 ? 'Your coin would have to go to zero to wipe you out.' : 'A move of ' + (x % 1 ? x.toFixed(1) : x) + '% against you wipes out your money.') + '</div>';
    },
    loan(v) {
      const owe = v.amount * (1 + v.rate / 100 * v.months / 12), left = v.amount * (1 - Math.min(v.loss, 100) / 100), gap = owe - left;
      return '<div class="rows"><div><span class="muted">You\'ll owe</span><b class="num">' + P(Math.round(owe)) + '</b></div><div><span class="muted">You\'ll have</span><b class="num">' + P(Math.round(left)) + '</b></div><div class="gap"><span>Gap</span><b class="num">' + P(Math.round(gap)) + '</b></div></div>';
    }
  };
  const LEV = [1, 2, 5, 10, 20, 50, 100];
  const readers = {
    scoreboard: el => ({ win: +el.querySelector('[data-k=win]').value, rr: +el.querySelector('[data-k=rr]').value }),
    onepct: el => ({ acct: +el.querySelector('[data-k=acct]').value }),
    leverage: el => ({ lev: LEV[+el.querySelector('[data-k=lev]').value] || 1 }),
    loan: el => { const g = k => Math.max(0, parseFloat(el.querySelector('[data-k=' + k + ']').value) || 0); return { amount: g('amount'), rate: g('rate'), months: g('months'), loss: g('loss') }; }
  };
  const readouts = {
    scoreboard: (el, v) => { el.querySelector('[data-o=win]').textContent = v.win + '%'; el.querySelector('[data-o=rr]').textContent = '1 : ' + v.rr; },
    leverage: (el, v) => el.querySelector('[data-k=lev]').setAttribute('aria-valuetext', v.lev + 'x'),
    onepct: (el, v) => { el.querySelector('[data-o=acct]').textContent = P(v.acct); }
  };


  // ---- trend lab: candles drawn from small hard-coded price series (waypoints + seeded noise), labelled in place. Prices are made up and unlabelled.
  const wp = (pts, amp = 1) => Array.from({ length: pts[pts.length - 1][0] + 1 }, (_, i) => { // waypoints stay exact
    const k = pts.findIndex(p => p[0] >= i), b = pts[k]; if (b[0] === i) return b[1];
    const a = pts[k - 1]; return +(a[1] + (b[1] - a[1]) * (i - a[0]) / (b[0] - a[0]) + noise(i * 1.7 + a[1]) * amp).toFixed(2);
  });
  const flip = s => s.map(p => +(200 - p).toFixed(2));
  // d: {s: closes, n: slots (default length), vis: candles drawn, line: line instead of candles, pr: extra prices to fit, vol: [heights %],
  //     ann: ['l',i1,p1,i2,p2,cls,dash] line | ['b',i1,i2,p1,p2,cls] shaded box | ['p',[[i,p]..],cls,dash] polyline | ['d',i,p,cls] dot | ['t',i,p,text,anchor,cls,dyPx] label}
  const cv = d => {
    const s = d.s, n = d.n || s.length, vis = d.vis || s.length, all = s.concat(d.pr || []);
    let hi = Math.max(...all), lo = Math.min(...all); const pad = (hi - lo) * .14; hi += pad; lo -= pad;
    const X = i => (i + .5) / n * 100, Y = p => (hi - p) / (hi - lo) * 100, r = v => +v.toFixed(2), bw = 100 / n * .6;
    let back = '', g = '', h = '';
    if (d.line) g += '<polyline class="px" points="' + s.slice(0, vis).map((p, i) => r(X(i)) + ',' + r(Y(p))).join(' ') + '"/>';
    else s.slice(0, vis).forEach((c, i) => {
      const o = i ? s[i - 1] : c - (s[1] - c) * .4, w = (.3 + Math.abs(noise(i * 3 + 5))) * (hi - lo) * .02, top = Math.max(o, c), bot = Math.min(o, c);
      g += '<g class="' + (c >= o ? 'up' : 'dn') + '"><line x1="' + r(X(i)) + '" x2="' + r(X(i)) + '" y1="' + r(Y(top + w)) + '" y2="' + r(Y(bot - w)) + '"/><rect x="' + r(X(i) - bw / 2) + '" y="' + r(Y(top)) + '" width="' + r(bw) + '" height="' + r(Math.max(.9, Y(bot) - Y(top))) + '" rx=".4"/></g>';
    });
    (d.ann || []).forEach(a => {
      if (a[0] === 'b') back += '<rect class="bx ' + a[5] + '" x="' + r(X(a[1])) + '" y="' + r(Y(a[4])) + '" width="' + r(X(a[2]) - X(a[1])) + '" height="' + r(Y(a[3]) - Y(a[4])) + '"/>';
      else if (a[0] === 'l') g += '<line class="' + a[5] + (a[6] ? ' dash' : '') + '" x1="' + r(X(a[1])) + '" y1="' + r(Y(a[2])) + '" x2="' + r(X(a[3])) + '" y2="' + r(Y(a[4])) + '"/>';
      else if (a[0] === 'p') g += '<polyline class="' + a[2] + (a[3] ? ' dash' : '') + '" points="' + a[1].map(q => r(X(q[0])) + ',' + r(Y(q[1]))).join(' ') + '"/>';
      else if (a[0] === 'd') h += dot(r(X(a[1])), r(Y(a[2])), a[3]);
      else if (a[0] === 'e') { const x = X(a[1]); h += '<span class="lb edge a' + (x < 22 ? 'l' : x > 78 ? 'r' : 'c') + ' ' + a[3] + '" style="left:' + r(x) + '%;' + (a[4] === 'top' ? 'top:5px' : 'bottom:5px') + '">' + a[2] + '</span>'; } // pinned to the top or bottom edge, where price never reaches
      else if (a[0] === 't') { const x = X(a[1]), al = a[4] === 'c' ? (x < 20 ? 'l' : x > 80 ? 'r' : 'c') : a[4]; h += '<span class="lb a' + al + ' ' + (a[5] || '') + '" style="left:' + r(x) + '%;top:' + r(Y(a[2])) + '%;margin-top:' + (a[6] || 0) + 'px">' + a[3] + '</span>'; }
    });
    const vol = d.vol ? '<div class="vrow" style="--n:' + n + '">' + d.vol.map((v, i) => '<i class="' + (s[i] >= (i ? s[i - 1] : s[0]) ? 'up' : 'dn') + '" style="height:' + v + '%"></i>').join('') + '</div>' : '';
    return '<div class="cvw"><div class="plot cvp"><svg class="cv" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + back + g + '</svg>' + h + '</div>' + vol + '</div>';
  };
  const hl = (p, c = 'mid', n) => ['l', -.5, p, n - .5, p, c, 1]; // full-width level; n = slot count
  const UP = wp([[0, 100], [4, 106], [8, 102], [13, 114], [17, 108], [22, 121], [25, 117]]), DN = flip(UP), SD = wp([[0, 100], [4, 108], [8, 101], [13, 108.5], [17, 100.5], [22, 108], [25, 104]]);
  const TL = [[0, 100], [3, 107], [6, 103], [11, 115], [14, 111], [19, 123], [22, 119]], TLU = wp(TL.concat([[27, 130], [29, 128]])), TLB = wp(TL.concat([[25, 127], [27, 120], [29, 112]]));
  const SRF = wp([[0, 98], [4, 109], [7, 102], [11, 109.6], [14, 103], [18, 109.8], [21, 105], [24, 117], [29, 110.8], [35, 122]]);
  const BRK = [[0, 100], [4, 109], [7, 103], [11, 109.4], [14, 104], [17, 108.5]], BR1 = wp(BRK.concat([[19, 114], [23, 111], [27, 120]])), BR2 = wp(BRK.concat([[19, 112.5], [20, 108], [24, 101], [27, 96]]));
  const RG1 = wp([[0, 100], [3, 107.5], [6, 100.5], [10, 107.8], [13, 100.3], [17, 107.6], [20, 100.6], [24, 107.4], [27, 101], [29, 104]]), RG2 = wp([[0, 100], [3, 107.5], [6, 101], [10, 106.8], [13, 101.8], [17, 106.3], [20, 102.6], [23, 105.5], [25, 104.8], [27, 111], [29, 115]]);
  const DT = wp([[0, 100], [6, 112], [10, 105], [15, 112.3], [19, 104], [21, 101], [26, 96], [29, 93]]), DB = flip(DT), HS = wp([[0, 100], [5, 110], [9, 104], [14, 120], [19, 104.5], [24, 110.5], [28, 104.2], [31, 98], [33, 94]]);
  const BF = wp([[0, 100], [8, 120], [11, 115], [13, 117.5], [16, 112.5], [18, 114.5], [21, 110.5], [23, 118], [29, 128]]), AT = wp([[0, 100], [4, 114.8], [8, 106], [12, 114.9], [15, 109.5], [19, 114.8], [21, 112.5], [23, 119], [29, 128]]), ST = wp([[0, 100], [3, 113], [6, 104], [9, 111], [12, 106], [15, 109.8], [17, 107.2], [19, 109], [22, 112.5], [29, 120]]);
  const VB = [[0, 100], [4, 103], [8, 101], [12, 104], [16, 102]], VS = wp(VB.concat([[17, 108], [18, 111], [20, 113], [23, 116]])), VW = wp(VB.concat([[17, 107.5], [18, 108.5], [20, 105], [23, 101]]));
  const WK = wp([[0, 100], [4, 108], [7, 104], [12, 121], [15, 114], [20, 138], [22, 129], [25, 127]]), DY = wp([[0, 138], [4, 134.5], [7, 136.5], [12, 129], [15, 131], [19, 126], [22, 128], [25, 127]]);
  const LAB = {
    trendstruct: [
      { v: 'up', l: 'Uptrend', d: { s: UP, ann: [['p', [4, 13, 22].map(i => [i, UP[i]]), 'up', 1], ['p', [8, 17].map(i => [i, UP[i]]), 'up', 1], ...[4, 13, 22].map(i => ['d', i, UP[i], 'up']), ...[8, 17].map(i => ['d', i, UP[i], 'up']), ['t', 22, UP[22], 'Higher high', 'r', 'up', -16], ['t', 17, UP[17], 'Higher low', 'c', 'up', 18]] }, cap: 'Each peak and each dip is higher than the one before. Buyers keep winning ground.' },
      { v: 'down', l: 'Downtrend', d: { s: DN, ann: [['p', [8, 17].map(i => [i, DN[i]]), 'dn', 1], ['p', [4, 13, 22].map(i => [i, DN[i]]), 'dn', 1], ...[4, 13, 22, 8, 17].map(i => ['d', i, DN[i], 'dn']), ['t', 17, DN[17], 'Lower high', 'c', 'dn', -16], ['t', 22, DN[22], 'Lower low', 'r', 'dn', 18]] }, cap: 'Each peak and each dip is lower than the one before. Sellers keep winning ground.' },
      { v: 'side', l: 'Sideways', d: { s: SD, pr: [96.5, 111.5], ann: [hl(108.3, 'mid', 26), hl(100.5, 'mid', 26), ['e', 0, 'Ceiling', 'mid', 'top'], ['e', 0, 'Floor', 'mid', 'bot'], ['e', 15, 'No higher highs or lower lows', 'mid', 'bot']] }, cap: 'Price bounces between a floor and a ceiling. No side is winning, so there is no trend to follow.' }],
    trendline: [
      { v: 'line', l: 'Trendline', d: { s: TLU, pr: [97], ann: [['l', 6, 103, 29.5, 126.5, 'acc'], ...[6, 14, 22].map(i => ['d', i, TLU[i], 'acc']), ...[6, 14, 22].map(i => ['t', i, TLU[i], 'Touch', 'c', 'acc', 18])] }, cap: 'The line touches three dips that held. Each touch makes more traders watch it.' },
      { v: 'chan', l: 'Channel', d: { s: TLU, pr: [97, 133.5], ann: [['l', 6, 103, 29.5, 126.5, 'acc'], ['l', 3, 107, 29.5, 133.5, 'acc', 1], ['e', 0, 'Channel top', 'acc', 'top'], ['e', 29, 'Trendline', 'acc', 'bot']] }, cap: 'A parallel line along the highs makes a channel. Price often moves between the two lines.' },
      { v: 'brk', l: 'Break', d: { s: TLB, pr: [97], ann: [['l', 6, 103, 29.5, 126.5, 'acc'], ['d', 27, TLB[27], 'dn'], ['t', 27, TLB[27], 'Closes below<br>the line', 'r', 'dn', 28]] }, cap: 'A close below the line warns the uptrend may be over. It can also be a fake. Wait for confirmation.' }],
    srflip: [
      { v: 'a', l: 'Holds as resistance', d: { s: SRF, n: 36, vis: 21, ann: [['b', -.5, 35.5, 108.8, 111.2, 'dn'], ['t', 0, 111.2, 'Resistance: sellers turn price back', 'l', 'dn', -14], ...[4, 11, 18].map(i => ['d', i, SRF[i], 'dn'])] }, cap: 'Three times price reached this level and turned back. Sellers defend it.' },
      { v: 'b', l: 'Breaks out', d: { s: SRF, n: 36, vis: 26, ann: [['b', -.5, 35.5, 108.8, 111.2, 'dn'], ['d', 24, SRF[24], 'up'], ['t', 24, SRF[24], 'Closes above', 'r', 'up', -18]] }, cap: 'Price closes clearly above the old ceiling. Buyers have won this level, for now.' },
      { v: 'c', l: 'Becomes support', d: { s: SRF, n: 36, ann: [['b', -.5, 35.5, 108.8, 111.2, 'up'], ['t', 0, 111.2, 'Old resistance', 'l', 'mid', -14], ['d', 29, SRF[29], 'up'], ['e', 29, 'Retest holds', 'up', 'bot']] }, cap: 'Price comes back to the old ceiling and bounces. The ceiling has become a floor.' }],
    breakout: [
      { v: 'real', l: 'Real breakout', d: { s: BR1, ann: [hl(110, 'mid', 28), ['t', 0, 110, 'Resistance', 'l', 'mid', -14], ['d', 19, BR1[19], 'up'], ['t', 19, BR1[19], 'Closes above', 'r', 'up', -18], ['d', 23, BR1[23], 'up'], ['e', 23, 'Retest holds', 'up', 'bot']] }, cap: 'Price closes above the level, dips back to test it, holds, and keeps rising.' },
      { v: 'fake', l: 'Fake breakout', d: { s: BR2, ann: [hl(110, 'mid', 28), ['t', 0, 110, 'Resistance', 'l', 'mid', -14], ['d', 19, BR2[19], 'warn'], ['t', 19, BR2[19], 'Pokes above', 'r', 'warn', -18], ['d', 20, BR2[20], 'dn'], ['e', 20, 'Closes back inside', 'dn', 'bot']] }, cap: 'Price pokes through, then closes back inside. Traders who bought the break are trapped.' }],
    range: [
      { v: 'in', l: 'Inside the range', d: { s: RG1, ann: [['b', -.5, 29.5, 100.4, 107.6, 'mid'], ['t', 15, 107.6, 'Range top: sellers step in', 'c', 'dn', -15], ['t', 15, 100.4, 'Range bottom: buyers step in', 'c', 'up', 16]] }, cap: 'Price keeps bouncing between the same floor and ceiling. The middle is a poor place to trade.' },
      { v: 'out', l: 'Range ends', d: { s: RG2, ann: [['b', -.5, 29.5, 100.8, 107.4, 'mid'], ['d', 27, RG2[27], 'up'], ['t', 27, RG2[27], 'Closes above<br>the top', 'r', 'up', -26]] }, cap: 'Swings often shrink before the break. It can go up or down, and early breaks are often fake.' }],
    reversal: [
      { v: 'dt', l: 'Double top', d: { s: DT, ann: [['l', 10, 105, 29.5, 105, 'warn', 1], ['d', 6, DT[6], 'dn'], ['d', 15, DT[15], 'dn'], ['t', 6, DT[6], 'Top', 'c', 'dn', -15], ['t', 15, DT[15], 'Top', 'c', 'dn', -15], ['t', 28, 105, 'Neckline', 'r', 'warn', -14], ['d', 19, DT[19], 'dn'], ['e', 19, 'Neckline breaks', 'dn', 'bot']] }, cap: 'Price fails twice at the same high. When it closes below the dip between, sellers have taken over.' },
      { v: 'db', l: 'Double bottom', d: { s: DB, ann: [['l', 10, 95, 29.5, 95, 'warn', 1], ['d', 6, DB[6], 'up'], ['d', 15, DB[15], 'up'], ['t', 6, DB[6], 'Bottom', 'c', 'up', 15], ['t', 15, DB[15], 'Bottom', 'c', 'up', 15], ['t', 28, 95, 'Neckline', 'r', 'warn', 14], ['d', 19, DB[19], 'up'], ['e', 19, 'Neckline breaks', 'up', 'top']] }, cap: 'Price fails twice at the same low. A close above the rally between suggests buyers are taking over.' },
      { v: 'hs', l: 'Head and shoulders', d: { s: HS, ann: [['l', 9, 104.3, 33.5, 104.3, 'warn', 1], ['d', 5, HS[5], 'dn'], ['d', 14, HS[14], 'dn'], ['d', 24, HS[24], 'dn'], ['t', 0, HS[5], 'Left shoulder', 'l', 'dn', -16], ['t', 14, HS[14], 'Head', 'c', 'dn', -15], ['t', 24, HS[24], 'Right shoulder', 'c', 'dn', -15], ['t', 20, 104.3, 'Neckline', 'c', 'warn', 14], ['d', 29, HS[29], 'dn'], ['t', 29, HS[29], 'Break', 'c', 'dn', 18]] }, cap: 'A peak, a higher peak, then a lower one. A close below the neckline is the signal traders wait for.' }],
    continuation: [
      { v: 'flag', l: 'Bull flag', d: { s: BF, pr: [96], ann: [['l', 8, 120, 21.5, 113.2, 'acc'], ['l', 11, 115, 21.5, 110.2, 'acc'], ['e', 0, 'Pole: sharp rise', 'mid', 'top'], ['t', 15, 106, 'Flag: small drift down', 'c', 'acc'], ['d', 23, BF[23], 'up'], ['t', 23, BF[23], 'Breakout', 'r', 'up', -18]] }, cap: 'A sharp rise, a small pause that drifts down, then a break upward. The pause is the flag.' },
      { v: 'asc', l: 'Ascending triangle', d: { s: AT, pr: [96], ann: [['l', 4, 115, 22.5, 115, 'dn'], ['l', 8, 106, 22.5, 112.8, 'up'], ['t', 12, 115, 'Flat top', 'c', 'dn', -15], ['t', 14, 106, 'Rising lows', 'c', 'up', 18], ['d', 23, AT[23], 'up'], ['t', 23, AT[23], 'Breakout', 'r', 'up', -18]] }, cap: 'Sellers hold a flat ceiling while buyers pay more each dip. Pressure builds under the ceiling.' },
      { v: 'sym', l: 'Symmetrical triangle', d: { s: ST, pr: [96], ann: [['l', 3, 113, 21.5, 108.3, 'dn'], ['l', 6, 104, 21.5, 108.5, 'up'], ['t', 7, 113, 'Highs fall', 'c', 'dn', -14], ['t', 9, 103, 'Lows rise', 'c', 'up', 14], ['d', 22, ST[22], 'up'], ['t', 22, ST[22], 'Breakout', 'r', 'up', -18]] }, cap: 'Highs fall and lows rise until price is squeezed. It can break either way. Wait for a close outside.' }],
    volconfirm: [
      { v: 'hi', l: 'Big volume', d: { s: VS, vol: [28, 22, 26, 20, 24, 28, 22, 26, 20, 24, 28, 22, 26, 20, 24, 28, 30, 100, 82, 60, 52, 44, 40, 36], ann: [hl(105.2, 'mid', 24), ['d', 17, VS[17], 'up'], ['t', 16, VS[17], 'Breakout on big volume:<br>many traders agree', 'r', 'up', -22]] }, cap: 'The jump above the range comes with far more trading than usual. More traders joined the move.' },
      { v: 'lo', l: 'Thin volume', d: { s: VW, vol: [28, 22, 26, 20, 24, 28, 22, 26, 20, 24, 28, 22, 26, 20, 24, 28, 30, 34, 26, 24, 24, 26, 30, 32], ann: [hl(105.2, 'mid', 24), ['d', 17, VW[17], 'warn'], ['t', 16, VW[17], 'Breakout on thin volume:<br>few traders agree', 'r', 'warn', -22]] }, cap: 'The same jump with little trading behind it. It faded and price fell back into the range.' }],
    mtf: [
      { v: 'w', l: 'Weekly chart', d: { s: WK, pr: [152], ann: [['b', 19.5, 25.5, 124, 141, 'warn'], ['e', 0, 'Big picture: higher highs,<br>higher lows', 'up', 'top'], ['t', 22.5, 141, 'Zoom in here', 'r', 'warn', -12]] }, cap: 'Zoomed out, the trend is up. The last few weeks are just a dip inside it.' },
      { v: 'd', l: 'Zoomed in (daily)', d: { s: DY, ann: [['p', [7, 15, 22].map(i => [i, DY[i]]), 'dn', 1], ['p', [4, 12, 19].map(i => [i, DY[i]]), 'dn', 1], ['t', 15, DY[15], 'Lower highs,<br>lower lows', 'c', 'dn', -24]] }, cap: 'Up close the same weeks look like a downtrend. Only the bigger chart shows it is a pullback.' }]
  };
  const labViz = k => wrap(k, seg(LAB[k].map(m => [m.v, m.l]), LAB[k][0].v) + LAB[k].map(m => pane(m.v, LAB[k][0].v, cv(m.d) + '<p class="small cap">' + m.cap + '</p>')).join(''));
  // moving averages: price + two averages, slider sets the fast period (slow = 2.5x), crossovers marked
  const MAD = wp([[0, 135], [30, 118], [56, 96], [88, 142], [102, 132], [119, 100]], 3);
  const sma = (s, k) => s.map((_, i) => i < k - 1 ? null : s.slice(i - k + 1, i + 1).reduce((a, b) => a + b, 0) / k);
  OUT.ma = v => {
    const f = v.fast, sl = Math.round(f * 2.5), a = sma(MAD, f), b = sma(MAD, sl), pts = m => m.map((p, i) => p == null ? null : [i, p]).filter(Boolean), ann = [['p', pts(b), 'warn'], ['p', pts(a), 'acc']];
    let last = 0, n = 0;
    for (let i = 1; i < MAD.length; i++) {
      if (a[i] == null || b[i] == null || a[i - 1] == null || b[i - 1] == null || (a[i] > b[i]) === (a[i - 1] > b[i - 1])) continue;
      const up = a[i] > b[i], seg2 = MAD.slice(last, i + 1), t = last + seg2.indexOf(up ? Math.min(...seg2) : Math.max(...seg2)); n++; last = i;
      ann.push(['d', t, MAD[t], 'mid'], ['d', i, a[i], up ? 'up' : 'dn'], ['e', i, up ? 'Crossed up (late)' : 'Crossed down (late)', up ? 'up' : 'dn', up ? 'bot' : 'top']);
    }
    return cv({ s: MAD, line: 1, ann }) + '<div class="small"><span class="key acc"></span> ' + f + '-day average (fast) <span class="key warn"></span> ' + sl + '-day average (slow) <span class="key mid"></span> real turn</div><p class="small cap">' + (n ? 'The averages crossed ' + n + (n > 1 ? ' times' : ' time') + ', each well after the real turn. ' : 'No cross with these settings. ') + (f > 15 ? 'Slower averages are smoother, but later.' : 'Faster averages react sooner, but give more false alarms.') + '</p>';
  };

  const R = {
    art(c) {
      const t = { blue: 'accent', green: 'up', red: 'down', orange: 'warn', gray: 'ink2' }[c.tone] || 'ink2';
      return wrap('art', '<div class="artbox" style="--tone:var(--' + t + ')">' + scene(c.icon, c.tone) + '</div>');
    },
    stat(c) {
      const n = String(c.n), sz = n.length <= 6 ? 'l' : n.length <= 11 ? 'm' : 's';
      const pc = (n.match(/\d+(?:\.\d+)?(?=\s*(?:%|–\d+%))/g) || []).map(Number).filter(v => v <= 100);
      const neg = /^[−-]/.test(n), cx = 48, ring = (r, v, cls, w = 10) => '<circle class="trk" cx="' + cx + '" cy="' + cx + '" r="' + r + '" stroke-width="' + w + '"/><circle class="arc ' + cls + '" cx="' + cx + '" cy="' + cx + '" r="' + r + '" stroke-width="' + w + '" pathLength="100" style="--v:' + v + '"/>';
      let g;
      if (pc.length === 1) g = ring(38, pc[0], neg ? 'dn' : '');
      else if (pc.length === 2) g = n.includes('–') ? ring(38, Math.max(...pc), 'lite') + ring(38, Math.min(...pc), '') : '';
      else g = '<circle class="trk" cx="48" cy="48" r="38" stroke-width="10"/><g transform="translate(24 24)" class="mid">' + icon(/\d\/\d/.test(n) ? 'clock' : 'coin', 48) + '</g>';
      if (g === '' ) { // two plain percentages: two rings side by side, each labelled with its own number
        const one = (v, cls) => '<div class="rg"><svg class="ring" viewBox="0 0 96 96" width="88" height="88" aria-hidden="true">' + ring(38, v, cls) + '</svg><b class="num">' + v + '%</b></div>';
        return wrap('stat', '<div class="statbox"><div class="rings">' + one(pc[0], '') + '<span class="small muted">vs</span>' + one(pc[1], 'mid') + '</div></div>');
      }
      return wrap('stat', '<div class="statbox"><svg class="ring" viewBox="0 0 96 96" width="88" height="88" aria-hidden="true">' + g + '</svg><div class="statn num ' + sz + '">' + n + '</div></div>');
    },
    quiz(c) {
      return wrap('quiz', '<p class="qq">' + c.q + '</p><div class="opts">' + c.o.map((o, i) => '<button type="button" class="opt" data-qo="' + i + '">' + o + '</button>').join('') + '</div><div class="qres" aria-live="polite" hidden><span class="pill"></span> <span class="why">' + c.why + '</span></div>', 'data-a="' + c.a + '"');
    },
    candles() {
      const cols = CANDLES.map((d, i) => '<button type="button" class="cd ' + (d[3] >= d[0] ? 'up' : 'dn') + '" data-cd="' + i + '" aria-label="Day ' + (i + 1) + ', ' + (d[3] >= d[0] ? 'up' : 'down') + '" aria-pressed="' + (i === 5) + '">' + cndl(...d, 99, 108) + '</button>').join('');
      return wrap('candles', '<div class="plot cds">' + cols + '</div><div class="info" aria-live="polite">' + candleInfo(5) + '</div><div class="tiny muted">Sample chart · 1 candle = 1 day</div>');
    },
    anatomy() {
      const a = (t, d, y) => '<div class="ann" style="top:' + y + '%"><i></i><span><b>' + t + '</b> <span class="muted">' + d + '</span></span></div>';
      return wrap('anatomy', '<div class="anat"><div class="plot"><div class="big-c up"><i class="wk" style="top:8%;height:84%"></i><i class="bd" style="top:26%;height:44%"></i></div>' + a('High', 'highest price', 8) + a('Close', 'body top', 26) + a('Open', 'body bottom', 70) + a('Low', 'lowest price', 92) + '</div><div class="side"><div class="mini-c dn"><i class="wk" style="top:5%;height:90%"></i><i class="bd" style="top:25%;height:45%"></i></div><div class="tiny muted">On a red candle, open is at the top</div></div></div>');
    },
    trend() {
      const up = [[0, 82], [14, 56], [26, 68], [46, 36], [58, 50], [80, 16], [100, 28]];
      const dn = up.map(p => [p[0], 100 - p[1]]);
      const sw = [[0, 62], [12, 30], [26, 68], [40, 30], [54, 68], [68, 30], [82, 68], [100, 40]];
      return wrap('trend', seg([['up', 'Up'], ['down', 'Down'], ['side', 'Sideways']], 'up') +
        pane('up', 'up', '<div class="plot">' + line(up, 'up') + lb('Higher high', 80, 6, 'c', 'up') + lb('Higher low', 52, 72, 'c', 'dn') + dot(46, 36, 'up') + dot(80, 16, 'up') + dot(26, 68, 'dn') + dot(58, 50, 'dn') + '</div>') +
        pane('down', 'up', '<div class="plot">' + line(dn, 'dn') + lb('Lower high', 28, 8, 'c', 'dn') + lb('Lower low', 70, 90, 'c', 'dn') + dot(46, 64, 'dn') + dot(80, 84, 'dn') + dot(26, 32, 'up') + dot(58, 50, 'up') + '</div>') +
        pane('side', 'up', '<div class="plot"><i class="hl" style="top:30%"></i><i class="hl" style="top:68%"></i>' + line(sw, 'mid') + lb('Range: price bounces sideways', 50, 50, 'c', 'mid') + '</div>'));
    },
    sr() {
      const pts = [[0, 55], [10, 30], [20, 14], [30, 45], [40, 82], [50, 56], [60, 20], [70, 14], [80, 52], [90, 84], [100, 62]];
      return wrap('sr', '<div class="plot"><i class="band res"></i><i class="band sup"></i>' + line(pts, 'mid') + lb('Resistance: sellers step in', 3, 8, 'l', 'dn tag') + lb('Support: buyers step in', 97, 92, 'r', 'up tag') + '</div>');
    },
    timeframe() {
      const mk = (n, a) => '<div class="plot">' + line(rising(n, a), 'up') + '</div>';
      return wrap('timeframe', seg([['h', '1 hour'], ['d', '1 day'], ['w', '1 week']], 'd') + pane('h', 'd', mk(70, 38)) + pane('d', 'd', mk(30, 16)) + pane('w', 'd', mk(10, 4)) + '<div class="tiny muted">Same market, three zoom levels. Zoom out and the noise fades.</div>');
    },
    volume() {
      const d = [[100, 101, 99.5, 100.6], [100.6, 101.2, 99.8, 100.2], [100.2, 101.4, 100, 101.1], [101.1, 101.8, 100.6, 100.9], [100.9, 102.2, 100.7, 101.9], [101.9, 102.4, 101, 101.3], [101.3, 102.6, 101.1, 102.4], [102.4, 102.8, 101.6, 101.9], [101.9, 102.9, 101.5, 102.7], [102.7, 106.2, 102.5, 105.9], [105.9, 107, 105.2, 106.5], [106.5, 107.2, 105.4, 105.8]];
      const vol = [30, 24, 34, 26, 38, 28, 40, 26, 36, 100, 62, 44];
      const col = (x, i) => '<div class="vc' + (i === 9 ? ' hi' : '') + '"><div class="cdl ' + (x[3] >= x[0] ? 'up' : 'dn') + '">' + cndl(...x, 99, 107.5) + '</div><div class="vb"><i class="' + (x[3] >= x[0] ? 'up' : 'dn') + '" style="height:' + vol[i] + '%"></i></div></div>';
      return wrap('volume', '<div class="vol">' + d.map(col).join('') + lb('Breakout on high volume', 2, 4, 'l', 'up') + '</div><div class="tiny muted">Top: price candles · Bottom: volume (how much was traded)</div>');
    },
    scoreboard() {
      return wrap('scoreboard', slider('viz-sb-win', 'Win rate: <b data-o="win">40%</b>', 10, 90, 10, 40, 'data-k="win"') + slider('viz-sb-rr', 'Risk : reward <b data-o="rr">1 : 2</b>', 0.5, 4, 0.5, 2, 'data-k="rr"') + '<div class="out">' + OUT.scoreboard({ win: 40, rr: 2 }) + '</div>');
    },
    twotraders() {
      const row = (n, wins, loses, w, l, tot) => '<div class="tr"><div><b>' + n + '</b> <span class="small muted nw">' + wins + ' wins of ' + S(w) + '</span> <span class="small muted nw">' + loses + ' loss' + (loses > 1 ? 'es' : '') + ' of ' + S(l) + '</span></div><div class="sqs">' + sq(10, wins) + '</div><div class="big ' + sgn(tot) + '">' + S(tot) + '</div></div>';
      return wrap('twotraders', row('Trader A', 4, 6, 300, -100, 600) + row('Trader B', 9, 1, 50, -600, -150) + '<div class="tiny muted">Winning more often is not the same as making money.</div>');
    },
    onepct() {
      return wrap('onepct', slider('viz-op-acct', 'Your account: <b data-o="acct">' + P(5000) + '</b>', 1000, 50000, 500, 5000, 'data-k="acct"') + '<div class="out">' + OUT.onepct({ acct: 5000 }) + '</div>');
    },
    recovery() {
      const rows = [10, 25, 50, 75, 90].map(l => { const need = Math.round(l / (100 - l) * 100); return '<div class="rr"><b class="small">−' + l + '%</b><div class="bars"><i class="dn" style="width:' + l / 9 + '%"></i><i class="up" style="width:' + need / 9 + '%"></i></div><b class="small up num">+' + need + '%</b></div>'; }).join('');
      return wrap('recovery', rows + '<div class="tiny muted"><span class="key dn"></span> loss <span class="key up"></span> gain needed to get back to even</div>');
    },
    leverage() {
      return wrap('leverage', slider('viz-lev', 'Leverage', 0, 6, 1, 0, 'data-k="lev" aria-valuetext="1x"') + '<div class="out">' + OUT.leverage({ lev: 1 }) + '</div>');
    },
    spread() {
      return wrap('spread', '<div class="lad"><div class="rowp buy"><span>Buy at</span><b class="num">' + PP(102.5) + '</b></div><div class="gapb"><b>Spread ' + PP(1) + '</b><span class="small"> — you start ₱1 behind</span></div><div class="rowp sell"><span>Sell at</span><b class="num">' + PP(101.5) + '</b></div></div><div class="tiny muted">Buy and sell prices differ slightly. That gap is a cost you pay on every trade.</div>');
    },
    pair() {
      const box = (c, r) => '<div class="cur"><b>' + c + '</b><span class="tiny muted">' + r + '</span></div>';
      const price = (p, cls, note) => '<div class="pp"><div class="big num">1 EUR = ' + p + ' USD</div><div class="small ' + cls + '">' + note + '</div></div>';
      return wrap('pair', '<div class="pairrow">' + box('EUR', 'Base') + '<span class="arr" aria-hidden="true">→</span>' + box('USD', 'Quote') + '</div>' +
        pane('base', 'base', price('1.0800', 'muted', 'Pick a move below')) + pane('up', 'base', price('1.0850', 'up', 'Price up: you need more USD to buy 1 EUR')) + pane('down', 'base', price('1.0750', 'dn', 'Price down: you need fewer USD to buy 1 EUR')) +
        '<div class="seg" role="group"><button type="button" data-seg="up" aria-pressed="false">Euro gets stronger</button><button type="button" data-seg="down" aria-pressed="false">Euro gets weaker</button></div>');
    },
    sessions() {
      const seg = (s, e, cls, t) => '<i class="blk ' + cls + '" style="left:' + s / 24 * 100 + '%;width:' + (e - s) / 24 * 100 + '%">' + (t ? '<span>' + t + '</span>' : '') + '</i>';
      const row = (name, parts) => '<div class="srow"><div class="trk24">' + parts + '</div></div>';
      const ticks = [[0, '12am'], [6, '6am'], [12, '12pm'], [18, '6pm'], [24, '12am']].map(([h, t]) => '<span style="left:' + h / 24 * 100 + '%">' + t + '</span>').join('');
      return wrap('sessions', '<div class="sess"><div class="ovl"><i style="left:0;width:' + 100 / 24 + '%"></i><i style="left:' + 21 / 24 * 100 + '%;width:' + 300 / 24 + '%"></i></div>' +
        row('Sydney', seg(6, 15, 'a', 'Sydney')) + row('Tokyo', seg(8, 17, 'b', 'Tokyo')) + row('London', seg(16, 24, 'c', 'London') + seg(0, 1, 'c')) + row('New York', seg(21, 24, 'd') + seg(0, 6, 'd', 'New York')) +
        '<div class="axis">' + ticks + '</div>' + lb('Busiest', 87.5, -1, 'c', 'busy') + '</div><div class="tiny muted">Philippine time. Approximate; shifts 1 hour when the US and Europe change clocks.</div>');
    },
    emotions() {
      const pts = [[0, 66], [12, 56], [25, 42], [40, 28], [52, 50], [60, 58], [75, 78], [88, 62], [100, 48]];
      const mark = [[12, 56], [25, 42], [40, 28], [60, 58], [75, 78], [88, 62]];
      return wrap('emotions', '<div class="plot"><svg class="ln mid" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="' + smooth(pts) + '"/></svg>' + mark.map(p => dot(p[0], p[1], 'mid')).join('') +
        lb('Hope', 12, 70, 'c') + lb('Excitement', 22, 34, 'r') + lb('<b>Greed</b><br>I can\'t miss this', 40, 11, 'c') + lb('Denial', 63, 46, 'l') + lb('<b>Panic</b><br>Sell everything', 75, 91, 'c') + lb('Hope again', 99, 34, 'r') + '</div>');
    },
    loan() {
      const f = (k, l, v) => '<div class="ctl"><label for="viz-loan-' + k + '">' + l + '</label><input type="number" inputmode="decimal" min="0" id="viz-loan-' + k + '" data-k="' + k + '" value="' + v + '"></div>';
      return wrap('loan', '<div class="grid2">' + f('amount', 'Borrowed (₱)', 50000) + f('rate', 'Interest per year (%)', 20) + f('months', 'Months', 12) + f('loss', '% lost while learning', 50) + '</div><div class="out">' + OUT.loan({ amount: 50000, rate: 20, months: 12, loss: 50 }) + '</div><div class="tiny muted">Most beginners lose money at first. Never trade money you borrowed.</div>');
    }
  };

  Object.keys(LAB).forEach(k => { R[k] = () => labViz(k); });
  R.ma = () => wrap('ma', slider('viz-ma-fast', 'Fast average: <b data-o="fast">20</b> days · slow: <b data-o="slow">50</b>', 5, 30, 1, 20, 'data-k="fast"') + '<div class="out">' + OUT.ma({ fast: 20 }) + '</div>', 'data-raw="1"');
  readers.ma = el => ({ fast: +el.querySelector('[data-k=fast]').value });
  readouts.ma = (el, v) => { el.querySelector('[data-o=fast]').textContent = v.fast; el.querySelector('[data-o=slow]').textContent = Math.round(v.fast * 2.5); };

  const keyOf = el => (el.className.match(/viz-(\w+)/) || [])[1];
  function mount(root) {
    if (!root || root.dataset.kvMounted) return;
    root.dataset.kvMounted = '1';
    root.addEventListener('click', e => {
      const viz = e.target.closest('.viz'); if (!viz) return;
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.seg) {
        viz.querySelectorAll('[data-seg]').forEach(x => x.setAttribute('aria-pressed', x === b));
        viz.querySelectorAll('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== b.dataset.seg; });
      } else if (b.dataset.cd !== undefined) {
        viz.querySelectorAll('[data-cd]').forEach(x => x.setAttribute('aria-pressed', x === b));
        const inf = viz.querySelector('.info'); inf.innerHTML = candleInfo(+b.dataset.cd); fx.in(inf);
      } else if (b.dataset.qo !== undefined) {
        const ok = +b.dataset.qo === +viz.dataset.a;
        viz.querySelectorAll('[data-qo]').forEach(x => x.classList.remove('right', 'wrong'));
        void b.offsetWidth; b.classList.add(ok ? 'right' : 'wrong'); // reflow so a repeat tap replays the pop or shake
        const r = viz.querySelector('.qres'), p = r.querySelector('.pill');
        r.hidden = false; p.textContent = ok ? 'Correct' : 'Not quite'; p.className = 'pill ' + (ok ? 'badge-up' : 'badge-down');
      }
    });
    root.addEventListener('input', e => {
      const viz = e.target.closest('.viz'); if (!viz || !e.target.dataset.k || viz._raf) return;
      viz._raf = requestAnimationFrame(() => { // one update per frame, whatever the input rate
        viz._raf = 0;
        const k = keyOf(viz), v = readers[k](viz);
        if (readouts[k]) readouts[k](viz, v);
        const out = viz.querySelector('.out');
        if (viz.dataset.raw) { out.innerHTML = OUT[k](v); return; } // charts: redrawn whole (morph only handles plain HTML)
        const old = out.textContent, t = document.createElement('div');
        t.innerHTML = OUT[k](v); morph(out, t); fx.count(out, old);
      });
    });
  }

  window.KitaVisuals = {
    ICONS, icon, mount, fx,
    render: card => (card && R[card.v]) ? R[card.v](card) : '<div class="viz viz-unknown"><div class="artbox" style="--tone:var(--ink2)">' + icon('chart', 64) + '</div></div>'
  };
})();
