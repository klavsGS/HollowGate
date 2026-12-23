/* ===================== DATA ===================== */
const GRADES=['C-','C','C+','B-','B','B+','A-','A','A+','S-','S','S+','SS','SSS'];
const GMULT=[.70,.75,.80,.85,.90,.95,1.0,1.06,1.12,1.20,1.28,1.37,1.52,1.78];
const GW=[14,14,12,10,9,8,7,6,5,4,3,2.2,1.1,.35];

const RAR=[
 {n:'Common',      w:46,   c:'#a9b1cc', p:1,    sell:8,     sg:0,    idx:10},
 {n:'Uncommon',    w:27,   c:'#5fd68a', p:1.6,  sell:20,    sg:0,    idx:15},
 {n:'Rare',        w:15,   c:'#4aa8ff', p:2.6,  sell:55,    sg:0,    idx:25},
 {n:'Epic',        w:7.5,  c:'#b36bff', p:4.3,  sell:150,   sg:5,    idx:40},
 {n:'Legendary',   w:3,    c:'#ffc23d', p:7.4,  sell:450,   sg:20,   idx:80},
 {n:'Mythic',      w:1,    c:'#ff4d8d', p:12.5, sell:1200,  sg:50,   idx:150},
 {n:'Divine',      w:.35,  c:'#fff1b8', p:21,   sell:3000,  sg:120,  idx:300},
 {n:'Celestial',   w:.12,  c:'#7df0ff', p:36,   sell:7500,  sg:300,  idx:600},
 {n:'Transcendent',w:.025, c:'#ff7ad9', p:62,   sell:18000, sg:800,  idx:1200},
 {n:'Secret',      w:.005, c:'#f2f2f2', p:110,  sell:45000, sg:2000, idx:2500},
 {n:'Primordial',  w:.0008,c:'#8affc1', p:200,  sell:120000,sg:5000, idx:5000}];

const ROLES={
 vanguard:{n:'Vanguard',d:.72,h:1.65,c:5, cd:1.5,s:1.5,aggro:3.2,tip:'Tank. Enemies attack Vanguards far more often.'},
 striker: {n:'Striker', d:1.15,h:1.0,c:10,cd:1.7,s:1.2,aggro:1.1,tip:'Melee damage. Hits the front enemy.'},
 ranger:  {n:'Ranger',  d:1.05,h:.8, c:14,cd:1.8,s:1.0,aggro:.7, tip:'Ranged damage. Picks off the weakest enemy.'},
 mage:    {n:'Mage',    d:1.1, h:.75,c:8, cd:1.6,s:1.4,aggro:.7, tip:'Area damage. Abilities hit several enemies.'},
 support: {n:'Support', d:.7,  h:1.0,c:6, cd:1.5,s:1.3,aggro:1,  tip:'Heals, shields and buffs the team.'}};

/* mutations */
const MUT={
 frenzied: {n:'Frenzied', w:34,d:1.25,col:'#ff8a50',tip:'+25% damage'},
 colossal: {n:'Colossal', w:22,h:1.35,col:'#5fe0a0',tip:'+35% HP'},
 swift:    {n:'Swift',    w:18,s:.85,col:'#55d6ff',tip:'Attacks 15% faster'},
 spectral: {n:'Spectral', w:8, dodge:15,col:'#c8d4ff',tip:'+15% dodge chance'},
 golden:   {n:'Golden',   w:6, gold:30,col:'#ffd24a',tip:'+30% gold from battles'},
 crimson:  {n:'Crimson',  w:8, cr:15,cdA:.3,col:'#ff5577',tip:'+15% crit chance, +0.3x crit damage'},
 prismatic:{n:'Prismatic',w:3, all:1.2,col:'#d994ff',tip:'+20% to every stat'},
 void:     {n:'Void',     w:1, all:1.5,cdr:.8,col:'#b9a4ff',tip:'+50% to every stat, abilities recharge 20% faster'}};
const MKEYS=Object.keys(MUT);
const MUT_CHANCE=.10;

/* traits; tier 6 Monarch = 0.01% */
const TIERS=[
 {n:'Common',w:40,c:'#a9b1cc'},{n:'Uncommon',w:28,c:'#5fd68a'},{n:'Rare',w:17,c:'#4aa8ff'},
 {n:'Epic',w:9.5,c:'#b36bff'},{n:'Legendary',w:4.5,c:'#ffc23d'},{n:'Mythic',w:.99,c:'#ff4d8d'},{n:'Monarch',w:.01,c:'#ffd76a'}];
const TR=[
 {k:'sturdy',n:'Sturdy',t:0,h:.10},{k:'sharp',n:'Sharp',t:0,d:.10},{k:'nimble',n:'Nimble',t:0,s:.08},
 {k:'vigorous',n:'Vigorous',t:1,h:.18,d:.05},{k:'deadeye',n:'Deadeye',t:1,cr:6,cdm:.1},{k:'fierce',n:'Fierce',t:1,d:.18},
 {k:'berserker',n:'Berserker',t:2,d:.28,s:.04},{k:'bulwark',n:'Bulwark',t:2,h:.35,d:.08},{k:'tempest',n:'Tempest',t:2,s:.15,d:.10},
 {k:'warlord',n:'Warlord',t:3,d:.45,h:.15},{k:'assassin',n:'Assassin',t:3,cr:12,cdm:.35,d:.2},{k:'titanborn',n:'Titanborn',t:3,h:.70,d:.2},
 {k:'ascendant',n:'Ascendant',t:4,d:.7,h:.4,s:.08},{k:'reaper',n:'Reaper',t:4,cr:18,cdm:.7,d:.4},
 {k:'sovereign',n:'Sovereign',t:5,d:1.2,h:.8,cr:10,cdm:.6,s:.15},{k:'eternal',n:'Eternal',t:5,d:.9,h:1.5,s:.12},
 {k:'monarch',n:'Monarch',t:6,d:3,h:1,cr:20,cdm:1,s:.25},
 // v3.3 "Bloodlines" (append only; stored by key). ls lifesteal %, dg dodge %, pc armor pierce %, hs skill haste % (battle only, like gear)
 {k:'thirsty',n:'Thirsty',t:0,d:.05,ls:2,nw:'v3.3'},{k:'elusive',n:'Elusive',t:1,h:.10,dg:5,nw:'v3.3'},
 {k:'piercing',n:'Piercing',t:2,d:.18,pc:15,nw:'v3.3'},{k:'spellweaver',n:'Spellweaver',t:2,d:.12,hs:10,nw:'v3.3'},
 {k:'vampiric',n:'Vampiric',t:3,d:.3,h:.2,ls:6,nw:'v3.3'},
 {k:'phantom',n:'Phantom',t:4,d:.5,h:.3,s:.06,dg:10,nw:'v3.3'},{k:'archmage',n:'Archmage',t:4,d:.55,h:.3,hs:20,nw:'v3.3'},
 {k:'dragonheart',n:'Dragonheart',t:5,d:1,h:1.1,cr:8,cdm:.5,ls:8,pc:15,nw:'v3.3'}];
const TRM={};TR.forEach(t=>TRM[t.k]=t);

/* ---------- heroes ----------
 art: sk skin, hs hair style, hc hair color, ey eye style, ec eye color, mo mouth,
      o outfit, m main, a accent, hd headgear[], w weapons[main, offhand], bk back[], fx effects[] */
const CH=[];
function H(n,r,role,ab,ps,evo,ep,lore,art,extra){CH.push(Object.assign({n,r,role,ab,ps,evo,ep,lore,art},extra||{}))}
// ---- Common
H('Mossling Scout',0,'ranger',{nm:'Moss Arrow',t:'strike',cd:7,v:2.2},[{t:'lifesteal',v:4}],'Mossking Ranger',{t:'dropFind',v:8},'Scrapes by on luck and moss.',
 {sk:'#f4cfa8',hs:'messy',hc:'#6b8f3a',ey:'normal',ec:'#3d9a4a',mo:'smile',o:'tunic',m:'#4f7d3a',a:'#c9a25a',hd:['hood'],w:['bow'],bk:['quiver'],fx:['leaves']});
H('Ash Squire',0,'striker',{nm:'Cinder Fury',t:'rage',cd:9,v:.5},[{t:'ironSkin',v:5}],'Ashen Knight',{t:'critAura',v:4},'Still smells like the forge.',
 {sk:'#ffe0c7',hs:'spiky',hc:'#c2562b',ey:'sharp',ec:'#e0702a',mo:'grin',o:'armor',m:'#7a5a4a',a:'#e08a3a',hd:[],w:['sword'],bk:[],fx:['embers']});
H('Tide Apprentice',0,'support',{nm:'Rinse',t:'heal',cd:10,v:8},[{t:'dropFind',v:6}],'Tide Sage',{t:'regen',v:.3},'Collects shiny things off the shore.',
 {sk:'#ffe0c7',hs:'bob',hc:'#4aa3c9',ey:'normal',ec:'#2aa8d8',mo:'smile',o:'robe',m:'#2f6f9a',a:'#9fe3ff',hd:['circlet'],w:['staff'],bk:[],fx:['bubbles']});
H('Gravel Brute',0,'vanguard',{nm:'Rock Bash',t:'stun',cd:9,v:1},[{t:'fortify',v:6}],'Granite Warlord',{t:'ironSkin',v:10},'Hits first, asks later.',
 {sk:'#b0a48e',hs:'mohawk',hc:'#5a4a3a',ey:'sharp',ec:'#ffb347',mo:'fang',o:'plate',m:'#7a7468',a:'#b8a27a',hd:['horns'],w:['hammer'],bk:[],fx:[]});
H('Lantern Imp',0,'mage',{nm:'Spark Toss',t:'chain',cd:7,v:1.2},[{t:'critAura',v:3}],'Lantern Archfiend',{t:'dmgAura',v:5},'Leads travellers somewhere. Not always out.',
 {sk:'#e88a5a',hs:'wild',hc:'#3a2a2a',ey:'glow',ec:'#ffd24a',mo:'fang',o:'tunic',m:'#5a2f5a',a:'#ffb347',hd:['horns'],w:['lantern'],bk:['tail'],fx:['embers']});
H('Cobble Knight',0,'vanguard',{nm:'Shield Bash',t:'stun',cd:9,v:1.2},[{t:'ironSkin',v:7}],'Bastion Knight',{t:'fortify',v:8},'Sworn to a wall that fell down.',
 {sk:'#ffe0c7',hs:'none',hc:'#8a6a4a',ey:'normal',ec:'#4a6aa8',mo:'neutral',o:'plate',m:'#8d97ad',a:'#3a6ad8',hd:['helm'],w:['sword','shield'],bk:['cape'],fx:[]});
H('Pip the Pickpocket',0,'striker',{nm:'Quick Cut',t:'barrage',cd:8,v:.5},[{t:'goldFind',v:15}],'Pip, Prince of Thieves',{t:'goldFind',v:20},'Your purse was heavier a moment ago.',
 {sk:'#f4cfa8',hs:'messy',hc:'#a8743a',ey:'happy',ec:'#6a4a2a',mo:'grin',o:'coat',m:'#5a5a3a',a:'#e8c25a',hd:['bandana'],w:['dual'],bk:[],fx:[]});
// ---- Uncommon
H('Ember Archer',1,'ranger',{nm:'Arc Volley',t:'chain',cd:7,v:1.5},[{t:'critAura',v:4}],'Ember Huntress',{t:'cdmgAura',v:.2},'Her arrows leave scorch marks.',
 {sk:'#ffe0c7',hs:'pony',hc:'#e8562a',ey:'sharp',ec:'#ff8a3a',mo:'smirk',o:'coat',m:'#8a2f2a',a:'#ffb347',hd:[],w:['bow'],bk:['quiver'],fx:['embers']});
H('Frostwarden',1,'vanguard',{nm:'Rime Ward',t:'shield',cd:10,v:12},[{t:'ironSkin',v:8}],'Glacial Sentinel',{t:'fortify',v:8},'Has not felt cold in years.',
 {sk:'#e6f0ff',hs:'long',hc:'#d8f0ff',ey:'normal',ec:'#6ad0ff',mo:'neutral',o:'plate',m:'#5a8ab0',a:'#cfefff',hd:['circlet'],w:['spear','shield'],bk:[],fx:['snow']});
H('Thornback',1,'vanguard',{nm:'Rot Dart',t:'poison',cd:8,v:.5},[{t:'thorns',v:15}],'Briar Behemoth',{t:'thorns',v:15},'Do not hug the Thornback.',
 {sk:'#9bc77a',hs:'wild',hc:'#4a6a2a',ey:'sharp',ec:'#d8ff6a',mo:'fang',o:'gi',m:'#5a7a3a',a:'#a86a3a',hd:['horns'],w:['axe'],bk:['tail'],fx:['leaves']});
H('Duskblade',1,'striker',{nm:'Dusk Slash',t:'strike',cd:8,v:3},[{t:'executioner',v:25}],'Nightfall Blade',{t:'critAura',v:6},'Arrives when the fight is nearly over.',
 {sk:'#f4cfa8',hs:'slick',hc:'#3a2a5a',ey:'cool',ec:'#b38bff',mo:'neutral',o:'coat',m:'#2a2440',a:'#8b7bff',hd:['mask'],w:['katana'],bk:['scarf'],fx:[]});
H('Sunpetal Healer',1,'support',{nm:'Petal Bloom',t:'heal',cd:8,v:12},[{t:'regen',v:.2}],'Sunbloom Priestess',{t:'regen',v:.3},'Carries a garden in her sleeves.',
 {sk:'#ffe0c7',hs:'twin',hc:'#ffd96a',ey:'happy',ec:'#e8a03a',mo:'smile',o:'dress',m:'#ffe7a0',a:'#ff9ac0',hd:['flower'],w:['wand'],bk:[],fx:['petals']});
H('Brann the Prospector',1,'striker',{nm:'Gold Rush',t:'rage',cd:9,v:.6},[{t:'goldFind',v:20}],'Brann, Gold Baron',{t:'goldFind',v:25},'Has never once struck gold. Keeps swinging.',
 {sk:'#d9a777',hs:'messy',hc:'#6a4a2a',ey:'normal',ec:'#3a2a1a',mo:'grin',o:'tunic',m:'#8a6a3a',a:'#ffd24a',hd:['cap','beard'],w:['pickaxe'],bk:[],fx:[]});
// ---- Rare
H('Iri, Stormcaller',2,'mage',{nm:'Thunderfall',t:'cleave',cd:8,v:1.7},[{t:'haste',v:6}],'Iri, Tempest Queen',{t:'haste',v:6},'Keeps lightning in a jar.',
 {sk:'#ffe0c7',hs:'long',hc:'#7ab8ff',ey:'glow',ec:'#bfe6ff',mo:'smile',o:'robe',m:'#2f4f9a',a:'#ffe27a',hd:['circlet'],w:['staff'],bk:[],fx:['lightning']});
H('Warden Oksa',2,'vanguard',{nm:'Bulwark Song',t:'shield',cd:9,v:20},[{t:'fortify',v:10}],'High Warden Oksa',{t:'ironSkin',v:10},'Sings the walls back up.',
 {sk:'#a86f45',hs:'bun',hc:'#2a2a2a',ey:'normal',ec:'#2ad8b0',mo:'smile',o:'plate',m:'#2a7a6a',a:'#ffd24a',hd:['helm'],w:['spear','shield'],bk:['cape'],fx:[]});
H('Vex Bloodsong',2,'striker',{nm:'Crimson Draught',t:'drain',cd:8,v:3},[{t:'lifesteal',v:10}],'Vex, Blood Diva',{t:'lifesteal',v:8},'Drinks deep, sings sweet.',
 {sk:'#f0d6e0',hs:'long',hc:'#2a1a2a',ey:'sharp',ec:'#ff3a5a',mo:'fang',o:'dress',m:'#5a1020',a:'#ff4d6d',hd:['horns'],w:['dagger'],bk:['batwings'],fx:[]});
H('Kaito, Windblade',2,'striker',{nm:'Gale Barrage',t:'barrage',cd:8,v:.7},[{t:'critAura',v:5}],'Kaito, Storm Ronin',{t:'cdmgAura',v:.25},'Cuts the wind into smaller wind.',
 {sk:'#ffe0c7',hs:'spiky',hc:'#2a3a4a',ey:'sharp',ec:'#4ad8ff',mo:'neutral',o:'gi',m:'#e8eef8',a:'#2a6ad8',hd:['bandana'],w:['katana'],bk:['scarf'],fx:['wind']});
H('Morrigan Hexweaver',2,'mage',{nm:'Hex of Rot',t:'poison',cd:7,v:1},[{t:'dmgAura',v:6}],'Morrigan, Coven Mother',{t:'dmgAura',v:6},'Knits curses into scarves.',
 {sk:'#e6dcf0',hs:'long',hc:'#5a2a6a',ey:'cool',ec:'#c070ff',mo:'smirk',o:'robe',m:'#3a1a4a',a:'#8aff6a',hd:['witch'],w:['wand','book'],bk:[],fx:['runes']});
H('Rook Gearwright',2,'support',{nm:'Weak Point',t:'mark',cd:8,v:.35},[{t:'dropFind',v:10}],'Rook, Master Artificer',{t:'dropFind',v:10},'Can fix anything except his sleep schedule.',
 {sk:'#f4cfa8',hs:'messy',hc:'#c88a4a',ey:'normal',ec:'#4a8ab8',mo:'grin',o:'coat',m:'#6a4a2a',a:'#e8b04a',hd:['goggles'],w:['wrench'],bk:['gears'],fx:['steam']});
// ---- Epic
H('Calyx Sunforged',3,'support',{nm:'Dawn Mend',t:'heal',cd:9,v:20},[{t:'regen',v:.6}],'Calyx, Solar Saint',{t:'dmgAura',v:8},'Burns bright enough to mend bone.',
 {sk:'#d9a777',hs:'long',hc:'#fff0b0',ey:'glow',ec:'#ffe27a',mo:'smile',o:'robe',m:'#f0f0ff',a:'#ffc23d',hd:['halo'],w:['staff'],bk:[],fx:['sunrays']});
H('Nyx, Hollow Blade',3,'striker',{nm:"Reaper's Edge",t:'execute',cd:8,v:3.5},[{t:'critAura',v:8}],'Nyx, Eclipse Reaper',{t:'executioner',v:30},'A blade with a person-shaped hole.',
 {sk:'#d8d0e8',hs:'bob',hc:'#1a1a2a',ey:'glow',ec:'#c58bff',mo:'neutral',o:'coat',m:'#1a1428',a:'#c58bff',hd:['mask'],w:['scythe'],bk:['cape'],fx:['void']});
H('Brass Colossus',3,'vanguard',{nm:'Piston Slam',t:'stun',cd:10,v:2.5},[{t:'ironSkin',v:20}],'Titan Colossus Mk II',{t:'fortify',v:12},'Wound up by a long-dead clockmaker.',
 {sk:'#c89a5a',hs:'none',hc:'#000',ey:'glow',ec:'#4af0ff',mo:'neutral',o:'plate',m:'#b8862a',a:'#4af0ff',hd:['visor'],w:['hammer'],bk:['gears'],fx:['steam']});
H('Lysandra Frostflame',3,'mage',{nm:'Rime Inferno',t:'cleave',cd:8,v:2.4},[{t:'haste',v:8}],'Lysandra, Twin Cataclysm',{t:'cdmgAura',v:.3},'Cold on the left hand, hot on the right.',
 {sk:'#ffe0c7',hs:'twin',hc:'#7ad8ff',ey:'normal',ec:'#ff6a3a',mo:'smirk',o:'dress',m:'#3a5aa8',a:'#ff6a3a',hd:['circlet'],w:['staff'],bk:[],fx:['flames','snow']});
H('Ignis Magmaheart',3,'vanguard',{nm:'Magma Quake',t:'quake',cd:9,v:1.8},[{t:'fortify',v:14}],'Ignis, Volcano King',{t:'thorns',v:20},'Sleeps on volcanoes for the warmth.',
 {sk:'#c8704a',hs:'wild',hc:'#ff6a2a',ey:'sharp',ec:'#ffd24a',mo:'grin',o:'plate',m:'#4a2a2a',a:'#ff6a2a',hd:['horns'],w:['hammer'],bk:[],fx:['flames']});
H('Fenn Foxfire',3,'ranger',{nm:'Foxfire Rain',t:'meteor',cd:8,v:1.4},[{t:'dodge',v:15}],'Fenn, Nine-Tailed',{t:'dodge',v:10},'Never in the same place twice.',
 {sk:'#ffe0c7',hs:'messy',hc:'#ff9a4a',ey:'happy',ec:'#ffb347',mo:'grin',o:'gi',m:'#c83a2a',a:'#fff0d0',hd:['foxears'],w:['bow'],bk:['foxtail'],fx:['foxfire']},
 {evoArt:{bk:['ninetails']}});
// ---- Legendary
H('Seraph Auriel',4,'support',{nm:'Radiant Hymn',t:'heal',cd:10,v:35},[{t:'dmgAura',v:20}],'Auriel, Archangel',{t:'regen',v:.8},'Her hymn makes the dead stand up straighter.',
 {sk:'#ffe8d8',hs:'long',hc:'#fff4c8',ey:'normal',ec:'#ffb52a',mo:'smile',o:'dress',m:'#ffffff',a:'#ffc23d',hd:['halo'],w:['wand'],bk:['wings'],fx:['feathers','sparkle']});
H('Dragonlord Kharn',4,'striker',{nm:'Dragonfall',t:'cleave',cd:9,v:3.5},[{t:'bossSlayer',v:60}],'Kharn, Elder Wyrm',{t:'berserk',v:40},'Has eaten three kings and one sky.',
 {sk:'#d9a777',hs:'wild',hc:'#2a1a1a',ey:'sharp',ec:'#ff5a2a',mo:'fang',o:'plate',m:'#5a1a1a',a:'#ffb347',hd:['dragonhorns'],w:['axe'],bk:['dragonwings'],fx:['flames']});
H('Sable of the Moonveil',4,'ranger',{nm:'Lunar Chain',t:'chain',cd:7,v:4},[{t:'cdmgAura',v:.5}],'Sable, Moon Sovereign',{t:'dodge',v:15},'Moves between one blink and the next.',
 {sk:'#e8e0f0',hs:'long',hc:'#c8c8ff',ey:'cool',ec:'#8a9aff',mo:'neutral',o:'coat',m:'#24204a',a:'#c8d8ff',hd:['hood'],w:['dual'],bk:['cape'],fx:['moon']});
H('Valkyrie Brynhild',4,'striker',{nm:'Spear of Dawn',t:'barrage',cd:8,v:1.1},[{t:'critAura',v:14}],'Brynhild, Allmother',{t:'dmgAura',v:10},'Chooses who is worth saving. Often everyone.',
 {sk:'#ffe0c7',hs:'pony',hc:'#ffe08a',ey:'normal',ec:'#4aa8ff',mo:'smile',o:'armor',m:'#d8e0f0',a:'#ffc23d',hd:['wingedhelm'],w:['spear','shield'],bk:['wings'],fx:[]});
H('Archmage Thessaly',4,'mage',{nm:'Arcane Collapse',t:'quake',cd:9,v:3},[{t:'dmgAura',v:15}],'Thessaly, Arcanum Prime',{t:'haste',v:10},'Has footnotes for her footnotes.',
 {sk:'#ffe0c7',hs:'long',hc:'#e8e8f0',ey:'glow',ec:'#8a7bff',mo:'smirk',o:'robe',m:'#2a2a6a',a:'#ffd24a',hd:['witch'],w:['staff','book'],bk:[],fx:['runes','orbs']});
H('Gorrak Ironhide',4,'vanguard',{nm:'War Cry',t:'warcry',cd:10,v:40},[{t:'ironSkin',v:25}],'Gorrak, Warchief',{t:'fortify',v:20},'Shouts so loud the enemy forgets its lines.',
 {sk:'#7aa86a',hs:'mohawk',hc:'#2a2a2a',ey:'sharp',ec:'#ff4a2a',mo:'tusks',o:'plate',m:'#5a4a3a',a:'#c8a24a',hd:[],w:['axe','shield'],bk:['cape'],fx:[]});
// ---- Mythic
H('Chronos, Warden of Hours',5,'support',{nm:'Stasis Surge',t:'haste',cd:8,v:50},[{t:'haste',v:15},{t:'phoenix',v:50}],'Chronos, Time Eternal',{t:'cdmgAura',v:.4},'Keeps every hour in a locked drawer.',
 {sk:'#f0e8d8',hs:'long',hc:'#d8d8d8',ey:'glow',ec:'#4af0d0',mo:'neutral',o:'robe',m:'#1a4a4a',a:'#ffd24a',hd:['crown'],w:['staff'],bk:['clock'],fx:['sparkle']});
H('Zhal, Eclipse Empress',5,'mage',{nm:'Total Eclipse',t:'cleave',cd:8,v:6},[{t:'dmgAura',v:35},{t:'lifesteal',v:15}],'Zhal, Black Sun',{t:'critAura',v:10},'The sun asked permission to rise.',
 {sk:'#7a4a3e',hs:'long',hc:'#1a0a1a',ey:'glow',ec:'#ff4d8d',mo:'smirk',o:'dress',m:'#2a0a2a',a:'#ffd24a',hd:['crown'],w:['orb'],bk:['cape'],fx:['eclipse','sparkle']});
H('Genesis, First Flame',5,'striker',{nm:'Genesis Burn',t:'execute',cd:9,v:8},[{t:'bossSlayer',v:100},{t:'executioner',v:60}],'Genesis, Primordial Blaze',{t:'berserk',v:60},'The spark that came before the gate.',
 {sk:'#ffe0c7',hs:'spiky',hc:'#ff7a2a',ey:'glow',ec:'#fff0a0',mo:'grin',o:'armor',m:'#8a1a0a',a:'#ffd24a',hd:[],w:['greatsword'],bk:['flamewings'],fx:['flames','embers']});
H('Ouroboros, Endless Coil',5,'vanguard',{nm:'Endless Feast',t:'drain',cd:7,v:7},[{t:'lifesteal',v:18},{t:'regen',v:1}],'Ouroboros, World Serpent',{t:'ironSkin',v:20},'Finishes every meal, including itself.',
 {sk:'#9bd6a8',hs:'long',hc:'#1a4a2a',ey:'sharp',ec:'#d8ff4a',mo:'fang',o:'coat',m:'#1a3a2a',a:'#d8c84a',hd:['hood'],w:['scythe'],bk:['serpent'],fx:['orbs']});
H('Solaris, Sunbreaker',5,'striker',{nm:'Sunfall',t:'cleave',cd:8,v:6.5},[{t:'dmgAura',v:25},{t:'critAura',v:10}],'Solaris, Supernova',{t:'bossSlayer',v:80},'Dawn arrives when he says so.',
 {sk:'#d9a777',hs:'spiky',hc:'#ffd24a',ey:'glow',ec:'#ffffff',mo:'grin',o:'armor',m:'#f0c040',a:'#ff7a2a',hd:['crown'],w:['greatsword'],bk:['cape'],fx:['sunrays','sparkle']});
// ---- Divine
H('Aurelia, Dawn Incarnate',6,'support',{nm:'First Light',t:'revive',cd:11,v:50},[{t:'dmgAura',v:45},{t:'regen',v:1.5}],'Aurelia, Eternal Dawn',{t:'phoenix',v:60},'Every morning is her apology.',
 {sk:'#fff0e0',hs:'long',hc:'#ffe8a0',ey:'glow',ec:'#fff3b0',mo:'smile',o:'dress',m:'#fffaf0',a:'#ffc23d',hd:['halo','crown'],w:['staff'],bk:['wings'],fx:['sunrays','feathers','sparkle']});
H('Malachar the Unbound',6,'striker',{nm:'Chains Undone',t:'execute',cd:8,v:14},[{t:'executioner',v:100},{t:'lifesteal',v:20}],'Malachar, Chainbreaker God',{t:'berserk',v:80},'Broke every vow on the way out.',
 {sk:'#c8b8d8',hs:'wild',hc:'#2a0a3a',ey:'glow',ec:'#ff7bff',mo:'fang',o:'plate',m:'#1a0a2a',a:'#ff7bff',hd:['dragonhorns'],w:['scythe'],bk:['batwings','chains'],fx:['void','flames']});
H('Kirin, Thunder Sovereign',6,'ranger',{nm:"Heaven's Judgment",t:'meteor',cd:8,v:5},[{t:'haste',v:20},{t:'critAura',v:15}],'Kirin, Heaven Emperor',{t:'cdmgAura',v:.6},'Rides the storm the way others ride horses.',
 {sk:'#ffe0c7',hs:'pony',hc:'#e8f4ff',ey:'glow',ec:'#6af0ff',mo:'smirk',o:'gi',m:'#f0f4ff',a:'#4ac8ff',hd:['dragonhorns'],w:['bow'],bk:['clouds'],fx:['lightning']});
// ---- Celestial
H('Astraea Starweaver',7,'mage',{nm:'Starfall',t:'quake',cd:8,v:10},[{t:'haste',v:25},{t:'critAura',v:20}],'Astraea, Galaxy Loom',{t:'dmgAura',v:40},'Threads constellations through the dark.',
 {sk:'#e8f0ff',hs:'long',hc:'#2a3a8a',ey:'glow',ec:'#ffffff',mo:'smile',o:'dress',m:'#1a1a4a',a:'#7df0ff',hd:['circlet','halo'],w:['staff'],bk:['starcape'],fx:['stars','runes']});
H('Nihilus, the Quiet Star',7,'mage',{nm:'Silent Collapse',t:'cleave',cd:8,v:12},[{t:'bossSlayer',v:150},{t:'dmgAura',v:40}],'Nihilus, Event Horizon',{t:'cdmgAura',v:.8},'The sound a sun makes when it stops.',
 {sk:'#2a2a3a',hs:'none',hc:'#000',ey:'glow',ec:'#b9a4ff',mo:'none',o:'robe',m:'#0a0a1a',a:'#b9a4ff',hd:['hood','halo'],w:['orb'],bk:['void'],fx:['void','stars']});
H('Leonis, Celestial Lion',7,'vanguard',{nm:'Star Roar',t:'warcry',cd:10,v:80},[{t:'ironSkin',v:30},{t:'fortify',v:30}],'Leonis, Constellation King',{t:'dmgAura',v:30},'His mane is made of last light.',
 {sk:'#ffe0c7',hs:'wild',hc:'#ffc23d',ey:'sharp',ec:'#7df0ff',mo:'grin',o:'plate',m:'#f0e0b0',a:'#7df0ff',hd:['crown'],w:['greatsword','shield'],bk:['starcape'],fx:['stars']});
// ---- Transcendent
H('Omnia, Heart of the Gate',8,'support',{nm:'Gate Eternal',t:'barrage',cd:7,v:5},[{t:'dmgAura',v:80},{t:'haste',v:30},{t:'phoenix',v:100}],'Omnia, All That Is',{t:'regen',v:2},'What the gate was built to hold.',
 {sk:'#fff4fb',hs:'long',hc:'#ff7ad9',ey:'glow',ec:'#ffffff',mo:'smile',o:'dress',m:'#fff0fa',a:'#7df0ff',hd:['halo','crown'],w:['orb','wand'],bk:['wings','gate'],fx:['rainbow','sparkle','orbs']});
H('Ixion, Hollow Sovereign',8,'striker',{nm:'Crown of Ruin',t:'execute',cd:8,v:25},[{t:'bossSlayer',v:250},{t:'executioner',v:100},{t:'cdmgAura',v:1}],'Ixion, Crownless God',{t:'dmgAura',v:60},'The king who answered instead of ruling.',
 {sk:'#d8c8e8',hs:'long',hc:'#0a0a14',ey:'glow',ec:'#e0b8ff',mo:'smirk',o:'plate',m:'#140a20',a:'#e0b8ff',hd:['crown'],w:['greatsword'],bk:['batwings','cape'],fx:['void','flames']});
// ---- Secret
H('Glitch.exe',9,'mage',{nm:'Stack Overflow',t:'meteor',cd:7,v:20},[{t:'dmgAura',v:120},{t:'dropFind',v:50}],'Glitch.exe [ROOT]',{t:'goldFind',v:100},'It was not supposed to be summonable.',
 {sk:'#c8ffd8',hs:'bob',hc:'#00ff9a',ey:'glow',ec:'#00ff9a',mo:'grin',o:'coat',m:'#0a0a0a',a:'#00ff9a',hd:['visor'],w:['orb'],bk:[],fx:['glitch']});
H('Eon, the Watcher Beyond',9,'support',{nm:'Final Witness',t:'quake',cd:8,v:18},[{t:'dmgAura',v:100},{t:'haste',v:40},{t:'phoenix',v:100}],'Eon, Who Was Always Here',{t:'critAura',v:30},'It has watched every summon you have ever made.',
 {sk:'#14141e',hs:'none',hc:'#000',ey:'cyclops',ec:'#ffffff',mo:'none',o:'robe',m:'#0a0a10',a:'#ffffff',hd:['halo'],w:['orb'],bk:['eyes'],fx:['void','stars']});

// ---- Tower banner exclusives (earned with Tokens in Tower Defense)
H('Nell, Slingshot Scout',1,'ranger',{nm:'Pebble Storm',t:'barrage',cd:7,v:.6},[{t:'critAura',v:4}],'Nell, Sharpshot Captain',{t:'cdmgAura',v:.2},'Never misses a tin can. Rarely misses a goblin.',
 {sk:'#f4cfa8',hs:'pony',hc:'#c86a3a',ey:'happy',ec:'#5a8a3a',mo:'grin',o:'tunic',m:'#6a8a4a',a:'#e8c25a',hd:['bandana'],w:['bow'],bk:['quiver'],fx:['leaves']},{td:1});
H('Barricade Bram',1,'vanguard',{nm:'Brace!',t:'stun',cd:9,v:1.2},[{t:'ironSkin',v:10}],'Bram, Living Wall',{t:'fortify',v:10},'Built the wall. Then became it.',
 {sk:'#d9a777',hs:'none',hc:'#5a3a1a',ey:'sharp',ec:'#7a4a2a',mo:'neutral',o:'plate',m:'#7a6a4a',a:'#c8a24a',hd:['helm','beard'],w:['hammer','shield'],bk:[],fx:[]},{td:1});
H('Mortar Maeve',2,'mage',{nm:'Shell Barrage',t:'meteor',cd:8,v:1.3},[{t:'dmgAura',v:6}],'Maeve, Siege Queen',{t:'critAura',v:6},'Measures distance in craters.',
 {sk:'#ffe0c7',hs:'bob',hc:'#3a3a3a',ey:'normal',ec:'#ff8a3a',mo:'smirk',o:'coat',m:'#5a6a3a',a:'#ff8a3a',hd:['goggles'],w:['wrench'],bk:['gears'],fx:['steam']},{td:1});
H('Quartermaster Quill',2,'support',{nm:'Resupply',t:'warcry',cd:9,v:25},[{t:'goldFind',v:15}],'Quill, Grand Provisioner',{t:'dmgAura',v:8},'Has a receipt for everything, including you.',
 {sk:'#a86f45',hs:'messy',hc:'#2a2a2a',ey:'normal',ec:'#3a5a8a',mo:'smile',o:'coat',m:'#3a4a7a',a:'#e8c25a',hd:['cap'],w:['wand','book'],bk:[],fx:[]},{td:1});
H('Hawkeye Harlan',3,'ranger',{nm:'Headshot',t:'execute',cd:7,v:4},[{t:'critAura',v:8}],'Harlan, Ghost Sniper',{t:'cdmgAura',v:.4},'Saw you coming last Tuesday.',
 {sk:'#f4cfa8',hs:'slick',hc:'#5a4a3a',ey:'cool',ec:'#8ad86a',mo:'smirk',o:'coat',m:'#3a4a3a',a:'#a8c86a',hd:['hood'],w:['bow'],bk:['cape'],fx:[]},{td:1});
H('Vera Voltcoil',4,'mage',{nm:'Tesla Arc',t:'chain',cd:6,v:4.5},[{t:'haste',v:12}],'Vera, Storm Engine',{t:'dmgAura',v:15},'Her hair has not been flat since the accident.',
 {sk:'#ffe0c7',hs:'twin',hc:'#ffe14a',ey:'glow',ec:'#7af0ff',mo:'grin',o:'dress',m:'#2a3a6a',a:'#4ad8ff',hd:['goggles'],w:['staff'],bk:['gears'],fx:['lightning']},{td:1});
H('Commander Aria Bastion',5,'support',{nm:'Rally the Line',t:'warcry',cd:9,v:70},[{t:'dmgAura',v:30},{t:'critAura',v:10}],'Aria, Warden of the Wall',{t:'haste',v:15},'No one gets past the line. She is the line.',
 {sk:'#ffe0c7',hs:'long',hc:'#c8302a',ey:'sharp',ec:'#4aa8ff',mo:'neutral',o:'armor',m:'#e0e4f0',a:'#c8302a',hd:['wingedhelm'],w:['spear','shield'],bk:['cape'],fx:['sparkle']},{td:1});
H('Orbital Ophelia',7,'mage',{nm:'Orbital Strike',t:'meteor',cd:7,v:11},[{t:'bossSlayer',v:120},{t:'dmgAura',v:35}],'Ophelia, Skyfall Array',{t:'cdmgAura',v:.7},'Fires from somewhere above the clouds. Way above.',
 {sk:'#e8f0ff',hs:'bob',hc:'#e8e8ff',ey:'glow',ec:'#7df0ff',mo:'smile',o:'dress',m:'#1a2a4a',a:'#7df0ff',hd:['visor','halo'],w:['orb'],bk:['gears','starcape'],fx:['stars','orbs']},{td:1});
// ---- Patch 1.3 heroes
H('Torchbearer Tilly',0,'ranger',{nm:'Flare Shot',t:'strike',cd:7,v:2.4},[{t:'detect',v:1}],'Tilly, Beacon Keeper',{t:'critAura',v:4},'Nothing hides from Tilly. Not for long.',
 {sk:'#f4cfa8',hs:'bob',hc:'#e8a03a',ey:'normal',ec:'#e86a2a',mo:'smile',o:'tunic',m:'#8a4a2a',a:'#ffd24a',hd:['bandana'],w:['lantern'],bk:[],fx:['embers']});
H('Owlwatch Orrin',1,'support',{nm:'Spotter Mark',t:'mark',cd:8,v:.3},[{t:'detect',v:1},{t:'critAura',v:3}],'Orrin, Night Oracle',{t:'dmgAura',v:6},'Sleeps all day. Sees everything at night.',
 {sk:'#e8dcc8',hs:'messy',hc:'#8a7a6a',ey:'cool',ec:'#ffd24a',mo:'neutral',o:'robe',m:'#5a4a3a',a:'#c8a26a',hd:['hood'],w:['staff'],bk:['wings'],fx:['feathers']});
H('Skyhook Sienna',2,'ranger',{nm:'Flak Barrage',t:'barrage',cd:8,v:.75},[{t:'antiAir',v:60}],'Sienna, Sky Breaker',{t:'critAura',v:5},'If it flies, it falls.',
 {sk:'#d9a777',hs:'pony',hc:'#2a2a3a',ey:'sharp',ec:'#4ab0ff',mo:'smirk',o:'coat',m:'#3a5a7a',a:'#e8c25a',hd:['goggles'],w:['bow'],bk:['scarf'],fx:['wind']});
H('Doctor Corvus',3,'mage',{nm:'Miasma',t:'poison',cd:6,v:1.6},[{t:'dmgAura',v:10}],'Corvus, Plague Lord',{t:'executioner',v:40},'His bedside manner is mostly smoke.',
 {sk:'#e8e0d8',hs:'none',hc:'#000',ey:'glow',ec:'#9aff6a',mo:'none',o:'coat',m:'#1a1a22',a:'#6aff8a',hd:['plaguemask','witch'],w:['lantern'],bk:['cape'],fx:['void']});
H('Ragnar Stormfist',4,'striker',{nm:'Thunderclap',t:'quake',cd:9,v:3.2},[{t:'critAura',v:12},{t:'antiAir',v:40}],'Ragnar, Storm Jarl',{t:'berserk',v:50},'Punches lightning back into the sky.',
 {sk:'#f4cfa8',hs:'wild',hc:'#d86a2a',ey:'sharp',ec:'#7ad8ff',mo:'grin',o:'armor',m:'#4a5a7a',a:'#7ad8ff',hd:['wingedhelm','beard'],w:['hammer'],bk:['cape'],fx:['lightning']});
H('Seren, the Tidecaller',5,'mage',{nm:'Maelstrom',t:'quake',cd:8,v:5},[{t:'dmgAura',v:30},{t:'haste',v:12}],'Seren, Abyssal Queen',{t:'cdmgAura',v:.5},'The sea owes her a favour. Several, actually.',
 {sk:'#dff4ff',hs:'long',hc:'#2ab8d8',ey:'glow',ec:'#9ff6ff',mo:'smile',o:'dress',m:'#1a4a6a',a:'#9ff6ff',hd:['circlet','crown'],w:['staff'],bk:[],fx:['bubbles','orbs']});
H('Ignara, Phoenix Queen',6,'striker',{nm:'Rebirth Flame',t:'cleave',cd:8,v:8},[{t:'phoenix',v:100},{t:'dmgAura',v:40}],'Ignara, Undying Sun',{t:'antiAir',v:100},'Has died eleven times. Hated every one.',
 {sk:'#ffe0c7',hs:'wild',hc:'#ff5a2a',ey:'glow',ec:'#ffe27a',mo:'smirk',o:'dress',m:'#a82a1a',a:'#ffd24a',hd:['crown'],w:['greatsword'],bk:['flamewings'],fx:['flames','embers']});
H('Sentry Bot S-7',3,'ranger',{nm:'Overclock',t:'barrage',cd:6,v:1},[{t:'detect',v:1},{t:'antiAir',v:30}],'S-7 Omega',{t:'haste',v:10},'Beep. Target acquired. Beep.',
 {sk:'#b8c8d8',hs:'none',hc:'#000',ey:'glow',ec:'#ff4a4a',mo:'none',o:'plate',m:'#5a6a7a',a:'#ff4a4a',hd:['visor'],w:['wrench'],bk:['gears'],fx:['steam']},{td:1});
H('Grand Marshal Valen',6,'support',{nm:'Total Offensive',t:'warcry',cd:9,v:110},[{t:'dmgAura',v:50},{t:'detect',v:1}],'Valen, Lord of the Ramparts',{t:'critAura',v:20},'Has never lost a siege. Has never left one early, either.',
 {sk:'#d9a777',hs:'slick',hc:'#e8e8e8',ey:'sharp',ec:'#ffd24a',mo:'neutral',o:'armor',m:'#2a2a4a',a:'#ffd24a',hd:['crown'],w:['spear','shield'],bk:['cape'],fx:['sparkle']},{td:1});

// ---- v2.0 heroes (appended so old saves keep their indexes)
H('Bellamy the Bard',0,'support',{nm:'Rousing Tune',t:'haste',cd:10,v:15},[{t:'critAura',v:2}],'Bellamy, Maestro of Tides',{t:'haste',v:6},'Knows three chords. Two of them well.',
 {sk:'#ffe0c7',hs:'messy',hc:'#8a5a2a',ey:'happy',ec:'#3a7ad8',mo:'grin',o:'tunic',m:'#3a6ac8',a:'#ffd24a',hd:['beret'],w:['lute'],bk:['scarf'],fx:['bubbles']},{el:'water'});
H('Kiko Catpaw',1,'striker',{nm:'Pounce',t:'execute',cd:8,v:2.2},[{t:'dodge',v:10}],'Kiko, Shadow Prowler',{t:'critAura',v:6},'Lands on her feet. Usually on yours.',
 {sk:'#ffe6d6',hs:'bob',hc:'#2a2a3a',ey:'sharp',ec:'#e0c030',mo:'fang',o:'gi',m:'#3a2a4a',a:'#c04aff',hd:['catears'],w:['dual'],bk:['tail'],fx:[]},{el:'shadow'});
H('Marisol Brine',2,'ranger',{nm:'Broadside',t:'barrage',cd:8,v:.7},[{t:'goldFind',v:12}],'Captain Marisol',{t:'cdmgAura',v:.2},'Sank four navies. Kept the hats.',
 {sk:'#d8a27a',hs:'long',hc:'#5a2a1a',ey:'normal',ec:'#2a9ab8',mo:'smirk',o:'coat',m:'#8a1a2a',a:'#ffd24a',hd:['tricorn'],w:['pistol'],bk:['cape'],fx:['bubbles']},{el:'water'});
H('Mei Lin, Fanblade',3,'striker',{nm:'Typhoon Fan',t:'cleave',cd:7,v:2.6},[{t:'haste',v:8},{t:'dodge',v:8}],'Mei Lin, Storm Dancer',{t:'dmgAura',v:10},'Every fight is a dance. She leads.',
 {sk:'#ffe6d6',hs:'bun',hc:'#1a1a2a',ey:'normal',ec:'#d83a5a',mo:'smile',o:'gi',m:'#c83a4a',a:'#ffd24a',hd:['flower'],w:['fan'],bk:['scarf'],fx:['wind','petals']},{el:'storm'});
H('Hrolf Frostbeard',4,'vanguard',{nm:'Glacier Wall',t:'shield',cd:10,v:30},[{t:'ironSkin',v:20},{t:'thorns',v:25}],'Hrolf, Winter King',{t:'fortify',v:15},'Has not been warm since the third winter war. Prefers it.',
 {sk:'#f4cfb8',hs:'wild',hc:'#e8eef8',ey:'sharp',ec:'#5ad7ff',mo:'neutral',o:'plate',m:'#4a6a9a',a:'#9ae6ff',hd:['horns','beard'],w:['axe','shield'],bk:['cape'],fx:['snow']},{el:'water'});
H('Lunaria, Moon Rabbit',5,'mage',{nm:'Lunar Tide',t:'meteor',cd:7,v:6.5},[{t:'dmgAura',v:25},{t:'gemFind',v:15}],'Lunaria, Moon Empress',{t:'cdmgAura',v:.5},'Fell off the moon once. Climbed back up out of spite.',
 {sk:'#fff0f4',hs:'long',hc:'#f4f0ff',ey:'glow',ec:'#c89aff',mo:'smile',o:'dress',m:'#5a4a9a',a:'#ffe9a0',hd:['bunnyears'],w:['orb'],bk:['starcape'],fx:['moon','stars']},{el:'light'});
H('Aurelion, Dawn Dragon',7,'striker',{nm:'Solar Breath',t:'cleave',cd:7,v:12},[{t:'dmgAura',v:60},{t:'bossSlayer',v:80}],'Aurelion, Sky Tyrant',{t:'critAura',v:20},'The sun rises because he allows it.',
 {sk:'#ffe0c7',hs:'spiky',hc:'#ffb43a',ey:'glow',ec:'#ffcf3a',mo:'fang',o:'plate',m:'#b8401a',a:'#ffd24a',hd:['dragonhorns'],w:['greatsword'],bk:['dragonwings'],fx:['flames','sunrays']},{el:'fire'});
H('Thalassa, the Drowned Star',8,'mage',{nm:'Abyssal Gate',t:'quake',cd:7,v:14},[{t:'dmgAura',v:90},{t:'haste',v:25}],'Thalassa, Ocean Absolute',{t:'cdmgAura',v:1},'Every ocean is one ocean, and it answers to her.',
 {sk:'#d8f4ff',hs:'long',hc:'#1a4a8a',ey:'glow',ec:'#4af0ff',mo:'neutral',o:'robe',m:'#0a2a5a',a:'#4af0ff',hd:['circlet'],w:['staff'],bk:['serpent'],fx:['bubbles','orbs']},{el:'water'});
H('Cannoneer Cog',2,'mage',{nm:'Big Bertha',t:'meteor',cd:8,v:2.2},[{t:'bossSlayer',v:30}],'Cog, Siege Master',{t:'dmgAura',v:8},'Measures twice. Fires nine times.',
 {sk:'#c89a6a',hs:'messy',hc:'#3a2a1a',ey:'normal',ec:'#e08a3a',mo:'grin',o:'armor',m:'#6a5a3a',a:'#e0701a',hd:['goggles'],w:['cannon'],bk:['gears'],fx:['steam']},{td:1,el:'fire'});
H('Tess Iceline',4,'support',{nm:'Cryo Field',t:'stun',cd:9,v:1.4},[{t:'detect',v:1},{t:'haste',v:12}],'Tess, Absolute Zero',{t:'critAura',v:10},'Keeps the line cold and the coffee colder.',
 {sk:'#fff0f4',hs:'pony',hc:'#bfe8ff',ey:'cool',ec:'#4ab8ff',mo:'smirk',o:'coat',m:'#2a5a8a',a:'#bff0ff',hd:['visor'],w:['wand'],bk:['scarf'],fx:['snow']},{td:1,el:'water'});
H('Warlord Zenji',5,'striker',{nm:'Thousand Cuts',t:'barrage',cd:6,v:1.6},[{t:'antiAir',v:50},{t:'critAura',v:15}],'Zenji, Storm Shogun',{t:'berserk',v:60},'Has never drawn his sword twice. Never needed to.',
 {sk:'#f4cfa8',hs:'slick',hc:'#1a1a1a',ey:'sharp',ec:'#ffe04a',mo:'neutral',o:'armor',m:'#2a2a3a',a:'#ffe04a',hd:['helm'],w:['katana'],bk:['cape'],fx:['lightning']},{td:1,el:'storm'});


// ---- v2.5 heroes (appended so old saves keep their indexes)
H('Juniper Sprout',1,'support',{nm:'Seedling Mend',t:'heal',cd:10,v:14},[{t:'regen',v:.4}],'Juniper, Grove Warden',{t:'fortify',v:8},'Talks to plants. They mostly agree with her.',
 {sk:'#ffe6d6',hs:'twin',hc:'#7ac943',ey:'happy',ec:'#3d9a4a',mo:'smile',o:'dress',m:'#4f8a3a',a:'#ffd24a',hd:['flower'],w:['staff'],bk:[],fx:['leaves','petals']},{el:'nature'});
H('Dex Ricochet',2,'ranger',{nm:'Bank Shot',t:'chain',cd:7,v:1.4},[{t:'critAura',v:4}],'Dex, Trick-Shot Legend',{t:'cdmgAura',v:.25},'Never hits the target first. Always hits it last.',
 {sk:'#d8a27a',hs:'spiky',hc:'#ffd23a',ey:'cool',ec:'#ffd23a',mo:'smirk',o:'coat',m:'#2a3a5a',a:'#ffd23a',hd:['goggles'],w:['pistol'],bk:['scarf'],fx:['lightning']},{el:'storm'});
H('Saffron Spellblade',3,'striker',{nm:'Ember Edge',t:'cleave',cd:7,v:2.8},[{t:'lifesteal',v:10},{t:'critAura',v:5}],'Saffron, Blade of Pyres',{t:'dmgAura',v:12},'Lights her candles with her sword. Has burned down two libraries.',
 {sk:'#ffe0c7',hs:'bun',hc:'#ff7a3d',ey:'sharp',ec:'#ff7a3d',mo:'smirk',o:'gi',m:'#8a2a1a',a:'#ffb347',hd:['bandana'],w:['katana'],bk:['scarf'],fx:['embers','flames']},{el:'fire'});
H('Kael Emberwing',4,'ranger',{nm:'Phoenix Volley',t:'barrage',cd:8,v:1.1},[{t:'phoenix',v:40},{t:'critAura',v:8}],'Kael, Reborn Sun',{t:'dmgAura',v:15},'Has died four times. Gets more annoying each time.',
 {sk:'#f4cfa8',hs:'wild',hc:'#ff4a1a',ey:'glow',ec:'#ffb347',mo:'grin',o:'armor',m:'#6a1a0a',a:'#ffb347',hd:['crest'],w:['bow'],bk:['flamewings'],fx:['feathers','embers']},{el:'fire'});
H('Seraphine Tidecaller',6,'support',{nm:'Tidal Grace',t:'heal',cd:9,v:50},[{t:'dmgAura',v:35},{t:'regen',v:1.2},{t:'haste',v:15}],'Seraphine, Ocean Saint',{t:'fortify',v:25},'The tide comes in when she asks politely.',
 {sk:'#fff0f4',hs:'long',hc:'#4ab8ff',ey:'glow',ec:'#9ae6ff',mo:'smile',o:'dress',m:'#1a4a8a',a:'#bff0ff',hd:['halo','circlet'],w:['staff'],bk:['wings'],fx:['bubbles','sparkle']},{el:'water'});
H('Paradox, the Clockless',9,'mage',{nm:'Time Fracture',t:'quake',cd:7,v:22},[{t:'dmgAura',v:110},{t:'haste',v:45}],'Paradox, Endless Instant',{t:'critAura',v:30},'Will be summoned yesterday.',
 {sk:'#e8f0ff',hs:'slick',hc:'#ffffff',ey:'glow',ec:'#7df0ff',mo:'smirk',o:'coat',m:'#0a1a2a',a:'#7df0ff',hd:['tophat'],w:['staff'],bk:['clock'],fx:['glitch','lightning']},{el:'storm'});
H('Ymira, Mother of Stars',10,'mage',{nm:'Genesis Nova',t:'meteor',cd:7,v:30},[{t:'dmgAura',v:160},{t:'critAura',v:25},{t:'gemFind',v:40}],'Ymira, Firstborn of Light',{t:'cdmgAura',v:1.5},'Before the first star was lit, she was humming the song it would sing.',
 {sk:'#fff4e8',hs:'long',hc:'#fff3b0',ey:'glow',ec:'#8affc1',mo:'smile',o:'dress',m:'#1a1040',a:'#8affc1',hd:['halo','crown'],w:['orb'],bk:['starcape','energywings'],fx:['stars','orbs','sparkle']},{el:'light'});
H('Vorthax the Worldeater',10,'striker',{nm:'Last Bite',t:'execute',cd:7,v:40},[{t:'bossSlayer',v:300},{t:'lifesteal',v:25},{t:'dmgAura',v:120}],'Vorthax, End of All Things',{t:'berserk',v:150},'Ate the world before this one. Still hungry.',
 {sk:'#7a6a90',hs:'wild',hc:'#2a1a3a',ey:'glow',ec:'#8affc1',mo:'fang',o:'plate',m:'#3a2060',a:'#8affc1',hd:['dragonhorns'],w:['scythe'],bk:['dragonwings','chains'],fx:['void','flames']},{el:'shadow'});
H('Gaian, the First Mountain',10,'vanguard',{nm:'Continental Shift',t:'quake',cd:8,v:26},[{t:'fortify',v:60},{t:'thorns',v:120},{t:'ironSkin',v:40},{t:'dmgAura',v:80}],'Gaian, Heart of the World',{t:'regen',v:3},'Every mountain is one of his old footprints.',
 {sk:'#8a9a6a',hs:'mohawk',hc:'#4a8a3a',ey:'glow',ec:'#8affc1',mo:'neutral',o:'plate',m:'#3a4a2a',a:'#8affc1',hd:['horns','crown'],w:['hammer','shield'],bk:['cape'],fx:['leaves','sparkle']},{el:'nature'});
H('Sapper Sparks',3,'mage',{nm:'Tesla Trap',t:'chain',cd:7,v:1.8},[{t:'detect',v:1}],'Sparks, Grid Master',{t:'critAura',v:6},'Rewired the castle. Nobody knows which switch does what anymore.',
 {sk:'#c89a6a',hs:'messy',hc:'#ffd23a',ey:'normal',ec:'#ffd23a',mo:'grin',o:'armor',m:'#4a4a2a',a:'#ffd23a',hd:['goggles'],w:['wrench'],bk:['gears'],fx:['lightning','steam']},{td:1,el:'storm'});
H('Admiral Ironhull',6,'ranger',{nm:'Full Broadside',t:'barrage',cd:7,v:1.4},[{t:'antiAir',v:60},{t:'bossSlayer',v:60}],'Ironhull, Fleet Eternal',{t:'dmgAura',v:20},'Has never lost a ship. Has lost several harbours.',
 {sk:'#d8a27a',hs:'none',hc:'#e8eef8',ey:'sharp',ec:'#4ab8ff',mo:'neutral',o:'coat',m:'#1a2a4a',a:'#ffd24a',hd:['tricorn','beard'],w:['cannon'],bk:['cape'],fx:['bubbles','steam']},{td:1,el:'water'});

// ---- v3.1 Winter Festival heroes (appended; ev:'winter' keeps them out of the normal summon pools)
H('Holly Frostbell',4,'support',{nm:'Mistletoe Mend',t:'heal',cd:9,v:34},[{t:'regen',v:.6},{t:'gemFind',v:10}],'Holly, Spirit of Midwinter',{t:'dmgAura',v:15},'Rings a bell, and the snow stops to listen.',
 {sk:'#ffe6d6',hs:'twin',hc:'#f4e6c0',ey:'happy',ec:'#3d9a4a',mo:'smile',o:'dress',m:'#2f7a4a',a:'#e0303f',hd:['santa'],w:['wand'],bk:['scarf'],fx:['snow','sparkle']},{el:'nature',ev:'winter'});
H('Borealis, the Winter Queen',5,'mage',{nm:'Aurora Veil',t:'quake',cd:8,v:6.5},[{t:'dmgAura',v:30},{t:'haste',v:12}],'Borealis, Eternal Polar Night',{t:'cdmgAura',v:.5},'Hangs the northern lights out to dry every evening.',
 {sk:'#eef6ff',hs:'long',hc:'#cfeeff',ey:'glow',ec:'#8affe0',mo:'smirk',o:'dress',m:'#1a3a6a',a:'#8affe0',hd:['crown'],w:['staff'],bk:['starcape'],fx:['snow','stars']},{el:'water',ev:'winter'});
// ---- v3.8 Hollow Rift exclusives (appended; ev:'rift' keeps them out of the summon pools; sold in the Rift Shop)
H('Sable, Riftwalker',4,'striker',{nm:'Rift Step',t:'execute',cd:7,v:6},[{t:'critAura',v:12},{t:'executioner',v:30}],'Sable, Between Worlds',{t:'cdmgAura',v:.4},'Steps out of one room and into another. They are a mile apart.',
 {sk:'#e8dcf4',hs:'messy',hc:'#1a1a2e',ey:'sharp',ec:'#5ce1e6',mo:'smirk',o:'coat',m:'#1e1a3a',a:'#5ce1e6',hd:['hood'],w:['dual'],bk:['scarf'],fx:['void','sparkle']},{el:'shadow',ev:'rift'});
H('Lumen, the Shardbound',5,'support',{nm:'Prism Ward',t:'warcry',cd:8,v:55},[{t:'dmgAura',v:30},{t:'regen',v:.8}],'Lumen, Heart of the Rift',{t:'haste',v:15},'Every shard in her crown is a door she closed.',
 {sk:'#f4f0ff',hs:'long',hc:'#bff6ff',ey:'glow',ec:'#5ce1e6',mo:'smile',o:'robe',m:'#e8f4ff',a:'#5ce1e6',hd:['halo','circlet'],w:['staff'],bk:['gate'],fx:['runes','sparkle']},{el:'light',ev:'rift'});
H('Varkhul, Breaker of Gates',6,'vanguard',{nm:'Gatebreaker',t:'quake',cd:9,v:7},[{t:'ironSkin',v:25},{t:'fortify',v:25},{t:'bossSlayer',v:120}],'Varkhul, the Unbarred',{t:'dmgAura',v:35},'The Rift Lord built a gate to keep him out. Once.',
 {sk:'#c89a7a',hs:'wild',hc:'#2a1a1a',ey:'glow',ec:'#ff7a3d',mo:'fang',o:'plate',m:'#3a1e1e',a:'#ff7a3d',hd:['dragonhorns'],w:['hammer'],bk:['cape','chains'],fx:['embers','flames']},{el:'fire',ev:'rift'});
// ---- v4.0 heroes (appended; in the normal summon pools). They fill the thin high rarities and the rarer elements and roles.
H('Thornwarden Sylva',5,'vanguard',{nm:'Briar Lock',t:'stun',cd:9,v:2},[{t:'ironSkin',v:20},{t:'thorns',v:25}],'Sylva, Warden of the Old Wood',{t:'fortify',v:20},'The forest sent her to hold the line. The line has not moved since.',
 {sk:'#e8d8b8',hs:'long',hc:'#3a6a2a',ey:'sharp',ec:'#9aff6a',mo:'neutral',o:'armor',m:'#2f5a2a',a:'#c8e86a',hd:['flower','circlet'],w:['spear','shield'],bk:['cape'],fx:['leaves','petals']},{el:'nature'});
H('Zephyr, Gale Archer',5,'ranger',{nm:'Tempest Volley',t:'barrage',cd:7,v:1.6},[{t:'critAura',v:15},{t:'haste',v:12}],'Zephyr, Eye of the Storm',{t:'cdmgAura',v:.5},'Fires with the wind at her back. The wind does not get a say.',
 {sk:'#ffe0c7',hs:'pony',hc:'#e8f0ff',ey:'normal',ec:'#7ad8ff',mo:'smile',o:'gi',m:'#3a6a8a',a:'#ffe14a',hd:['circlet'],w:['bow'],bk:['scarf','quiver'],fx:['wind','lightning']},{el:'storm'});
H('Verdantia, World Tree\'s Heart',6,'support',{nm:'Sap of Ages',t:'heal',cd:9,v:55},[{t:'dmgAura',v:40},{t:'regen',v:1.4}],'Verdantia, Eternal Bloom',{t:'haste',v:20},'Every forest you have ever walked through grew from one of her seeds.',
 {sk:'#d8f0c8',hs:'long',hc:'#6ad35a',ey:'glow',ec:'#c8ff8a',mo:'smile',o:'dress',m:'#2a5a2a',a:'#ffd24a',hd:['flower','halo'],w:['staff'],bk:['wings'],fx:['leaves','petals','sparkle']},{el:'nature'});
H('Raijin, Storm Herald',6,'striker',{nm:'Thunder Drum',t:'chain',cd:7,v:6},[{t:'critAura',v:18},{t:'antiAir',v:60}],'Raijin, Lord of the Sixth Sky',{t:'berserk',v:70},'Beats the clouds like drums. The rain dances.',
 {sk:'#f4cfa8',hs:'wild',hc:'#ffe14a',ey:'glow',ec:'#7af0ff',mo:'grin',o:'gi',m:'#2a2a5a',a:'#ffe14a',hd:['horns','bandana'],w:['dual'],bk:['clouds'],fx:['lightning','wind']},{el:'storm'});
H('Lyra, Starlit Huntress',7,'ranger',{nm:'Constellation Rain',t:'barrage',cd:7,v:2.4},[{t:'critAura',v:25},{t:'cdmgAura',v:.6},{t:'haste',v:15}],'Lyra, the Last Constellation',{t:'dmgAura',v:40},'Each arrow she looses becomes a star. She is running out of sky.',
 {sk:'#f4f0ff',hs:'twin',hc:'#e8e0ff',ey:'glow',ec:'#ffe27a',mo:'smirk',o:'coat',m:'#2a2a5a',a:'#ffe27a',hd:['circlet','foxears'],w:['bow'],bk:['starcape','quiver'],fx:['stars','sparkle']},{el:'light'});
H('Gaia, the First Garden',8,'vanguard',{nm:'Worldroot',t:'quake',cd:8,v:12},[{t:'ironSkin',v:40},{t:'fortify',v:50},{t:'regen',v:2}],'Gaia, Mother of Worlds',{t:'dmgAura',v:60},'Before the gate, before the hollow, there was a garden. She was the garden.',
 {sk:'#c89a6a',hs:'long',hc:'#8a4a22',ey:'glow',ec:'#c8ff8a',mo:'smile',o:'robe',m:'#3a5a2a',a:'#ffd24a',hd:['crown','flower'],w:['hammer'],bk:['wings'],fx:['leaves','petals','sunrays']},{el:'nature'});

// ---- v5.7 "Tide & Ember" heroes (appended; in the normal summon pools). They fill the roles each top rarity lacked:
// Divine vanguard and mage, Celestial support, Transcendent ranger, Secret vanguard, Primordial support. 'trident' is a new weapon art value.
H('Coralind, Reef Paladin',6,'vanguard',{nm:'Reefwall',t:'shield',cd:9,v:45},[{t:'ironSkin',v:30},{t:'thorns',v:40}],'Coralind, Bastion of the Deep',{t:'fortify',v:25},'Built her armour one coral at a time. It took four hundred years. It was worth it.',
 {sk:'#f4d8c8',hs:'long',hc:'#ff8a7a',ey:'sharp',ec:'#4af0ff',mo:'neutral',o:'plate',m:'#1a5a7a',a:'#ff8a7a',hd:['crest'],w:['trident','shield'],bk:['cape'],fx:['bubbles']},{el:'water'});
H('Pyrrha, Cinder Oracle',6,'mage',{nm:'Ashfall',t:'meteor',cd:7,v:8},[{t:'dmgAura',v:40},{t:'critAura',v:15}],'Pyrrha, Voice of the Caldera',{t:'cdmgAura',v:.6},'Reads the future in the embers. It is mostly fire.',
 {sk:'#ffe0c7',hs:'wild',hc:'#ff6a2a',ey:'glow',ec:'#ffd24a',mo:'smirk',o:'robe',m:'#6a1a1a',a:'#ffb347',hd:['circlet'],w:['staff'],bk:['flamewings'],fx:['embers','flames']},{el:'fire'});
H('Maelis, Tide of Mercy',7,'support',{nm:'Mercy Tide',t:'heal',cd:9,v:70},[{t:'dmgAura',v:55},{t:'regen',v:1.8},{t:'haste',v:20}],'Maelis, the Endless Shore',{t:'fortify',v:35},'Every wave that reaches the shore is her, coming back to check you are all right.',
 {sk:'#e8f6ff',hs:'twin',hc:'#9ae6ff',ey:'glow',ec:'#4af0ff',mo:'smile',o:'robe',m:'#0a3a6a',a:'#bff0ff',hd:['flower','crown'],w:['orb'],bk:['starcape'],fx:['bubbles','orbs']},{el:'water'});
H('Solenne, Sunfall Archer',8,'ranger',{nm:'Sunfall',t:'barrage',cd:7,v:4},[{t:'critAura',v:30},{t:'cdmgAura',v:.9},{t:'bossSlayer',v:150}],'Solenne, the Noon Eternal',{t:'dmgAura',v:60},'Shot the sun once, to see if she could. It has been a little nervous ever since.',
 {sk:'#f4cfa8',hs:'pony',hc:'#ffb43a',ey:'sharp',ec:'#ff7a3d',mo:'smirk',o:'armor',m:'#8a2a1a',a:'#ffd24a',hd:['circlet'],w:['bow'],bk:['quiver','flamewings'],fx:['sunrays','embers']},{el:'fire'});
H('Abyssor, the Deep Bulwark',9,'vanguard',{nm:'Crushing Depths',t:'quake',cd:8,v:20},[{t:'ironSkin',v:35},{t:'fortify',v:50},{t:'thorns',v:90},{t:'dmgAura',v:90}],'Abyssor, Floor of the World',{t:'regen',v:2.5},'Sleeps at the bottom of the sea. The sea is careful not to wake him.',
 {sk:'#8ab0c0',hs:'wild',hc:'#0a2a4a',ey:'glow',ec:'#4af0ff',mo:'fang',o:'plate',m:'#0a2a4a',a:'#4af0ff',hd:['horns','crown'],w:['trident','shield'],bk:['serpent'],fx:['bubbles','orbs']},{el:'water'});
H('Ashara, the First Hearth',10,'support',{nm:'Rekindle',t:'revive',cd:9,v:100},[{t:'dmgAura',v:150},{t:'haste',v:45},{t:'regen',v:2.5},{t:'phoenix',v:100}],'Ashara, Flame Before Time',{t:'cdmgAura',v:1.2},'She lit the first fire so that nobody would ever have to sit in the dark alone.',
 {sk:'#ffe8d8',hs:'long',hc:'#ff7a3d',ey:'glow',ec:'#8affc1',mo:'smile',o:'dress',m:'#5a1a10',a:'#8affc1',hd:['halo','crown'],w:['lantern'],bk:['flamewings','energywings'],fx:['flames','sparkle','embers']},{el:'fire'});

// v4.3: the New Heroes banner features the latest batch of summonable heroes. v5.7: NEW_BATCHES keeps every batch
// (append only: achievements read a batch by its position) and NEW_BATCH is the latest, which the banner and the Index NEW tags read.
// For the next batch, append {n, ids} here (ids only, never reorder CH) and add its achievements with key 'newSeen<position+1>'.
const NEW_BATCHES=[{n:'Wildwood & Storm',ids:[90,91,92,93,94,95]},{n:'Tide & Ember',ids:[96,97,98,99,100,101]}];
const NEW_BATCH=NEW_BATCHES[NEW_BATCHES.length-1];

/* ---------- v2.0: elements ---------- */
const ELEM={fire:{n:'Fire',c:'#ff7a3d'},water:{n:'Water',c:'#4ab8ff'},nature:{n:'Nature',c:'#6ad35a'},storm:{n:'Storm',c:'#ffd23a'},light:{n:'Light',c:'#fff0a8'},shadow:{n:'Shadow',c:'#b38bff'}};
const EKEYS=Object.keys(ELEM);
const BEATS={fire:'nature',nature:'storm',storm:'water',water:'fire',light:'shadow',shadow:'light'};
const elemMul=(a,b)=>!a||!b?1:BEATS[a]===b?1.3:BEATS[b]===a?.85:1;
const elemMulIn=(a,b)=>!a||!b?1:BEATS[a]===b?1.15:BEATS[b]===a?.9:1;
'n f w n f l d f w n d l n s w d s d s l d f w f n l f d s w n w d f n l l d s l d f l d s d n n f w s s l l f d s n s w f s l'.split(' ').forEach((k,i)=>{if(CH[i]&&!CH[i].el)CH[i].el={f:'fire',w:'water',n:'nature',s:'storm',l:'light',d:'shadow'}[k]});
CH.forEach((c,i)=>{c.id=i;if(!c.el)c.el='light'});

const BANKER={id:900,n:'Goldie the Banker',r:3,role:'support',art:{sk:'#ffe0c7',hs:'slick',hc:'#3a2a1a',ey:'happy',ec:'#3a2a1a',mo:'grin',o:'coat',m:'#2a5a3a',a:'#ffd24a',hd:['tophat'],w:['coinbag'],bk:[],fx:['sparkle']}};

const BANKER_GOLD={id:901,n:'Golden Goldie',r:4,role:'support',art:Object.assign({},BANKER.art,{m:'#c8961a',a:'#fff3b0',hc:'#ffe27a',bk:['cape'],fx:['sparkle','orbs']})};
CH.forEach((c,i)=>{c.id=i;c.hue=hexHue(c.art.m)});
function hexHue(h){const r=parseInt(h.slice(1,3),16)/255,g=parseInt(h.slice(3,5),16)/255,b=parseInt(h.slice(5,7),16)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx===mn)return 230;let hh;if(mx===r)hh=(g-b)/(mx-mn);else if(mx===g)hh=2+(b-r)/(mx-mn);else hh=4+(r-g)/(mx-mn);return Math.round((hh*60+360)%360)}

/* ---------- stages ---------- */
const MODS={
 calm:   {n:'Calm',tip:'No special rules. A good place to learn the ropes.'},
 burn:   {n:'Scorching',tip:'Your heroes lose 0.6% of max HP every second.'},
 chill:  {n:'Chill',tip:'Your heroes attack 15% slower.'},
 undying:{n:'Undying',tip:'Enemies regenerate 1.5% of max HP every second.'},
 mirage: {n:'Mirage',tip:'Enemies dodge 15% of attacks.'},
 storm:  {n:'Thunderstorm',tip:'Lightning strikes a random hero every 6 seconds.'},
 blood:  {n:'Bloodthirst',tip:'Enemies heal for 25% of the damage they deal.'},
 plated: {n:'Plated',tip:'Enemies take 25% less damage.'},
 nullz:  {n:'Null Field',tip:'Hero abilities recharge 30% slower.'},
 dread:  {n:'Dread',tip:'Enemies deal 20% more damage and have 20% more HP.'}};
const MECH={
 root:  'Roots a random hero in place every 9 seconds.',
 nova:  'Unleashes a fire nova on your whole team every 10 seconds.',
 freeze:'Freezes your whole team for 1.2 seconds every 12 seconds.',
 summon:'Calls drowned minions to its side every 12 seconds.',
 shield:'Raises a sun shield worth 15% of its HP every 10 seconds.',
 storm: 'Chain lightning hits every hero every 7 seconds, and it gets faster each time.',
 leech: 'Heals for 40% of the damage it deals.',
 drones:'Takes 20% less damage and deploys repair drones that heal it every 11 seconds.',
 phase: 'Phases out of reality, immune to damage for 2.5 seconds every 11 seconds.',
 king:  'Summons his guard at 66% and 33% HP, novas every 8 seconds, and enrages below 30%.'};
const STAGES=[
 {n:'Mossy Hollow',key:'moss',el:'nature',hue:118,mod:'calm',en:[['Bog Imp','imp'],['Fen Crawler','spider'],['Thorn Sprite','sprite']],boss:['Mire Warden','treant','root'],relic:'Mire Heart'},
 {n:'Ember Caves',key:'ember',el:'fire',hue:16,mod:'burn',en:[['Cinder Bat','bat'],['Lava Slime','slime'],['Ash Ghoul','ghost']],boss:['Magma Hound','hound','nova'],relic:'Magma Core'},
 {n:'Frost Reach',key:'frost',el:'water',hue:200,mod:'chill',en:[['Rime Wolf','wolf'],['Ice Wraith','ghost'],['Snow Golem','golem']],boss:['Glacier Jaw','hound','freeze'],relic:'Glacier Fang'},
 {n:'Sunken Crypt',key:'crypt',el:'water',hue:172,mod:'undying',en:[['Drowned Knight','knight'],['Crypt Eel','serpent'],['Bone Diver','skeleton']],boss:['The Tidewalker','serpent','summon'],relic:'Tide Pearl'},
 {n:'Ashen Desert',key:'desert',el:'light',hue:38,mod:'mirage',en:[['Sand Stalker','wolf'],['Dust Mummy','mummy'],['Scorch Mantis','mantis']],boss:['Sunscar Titan','golem','shield'],relic:'Sunscar Shard'},
 {n:'Storm Spire',key:'storm',el:'storm',hue:228,mod:'storm',en:[['Gale Harpy','bird'],['Bolt Golem','golem'],['Cloud Lancer','knight']],boss:['Thunder Roc','bird','storm'],relic:'Storm Feather'},
 {n:'Bloodmarsh',key:'blood',el:'nature',hue:350,mod:'blood',en:[['Leech Brute','slime'],['Blood Moth','sprite'],['Marsh Hag','imp']],boss:['The Crimson Heron','bird','leech'],relic:'Crimson Plume'},
 {n:'Clockwork Ruins',key:'clock',el:'storm',hue:32,mod:'plated',en:[['Rust Automaton','golem'],['Gear Wasp','mantis'],['Spring Knight','knight']],boss:['Overseer Mk. IX','mech','drones'],relic:'Overseer Cog'},
 {n:'Void Gate',key:'void',el:'shadow',hue:275,mod:'nullz',en:[['Rift Shade','ghost'],['Null Hound','wolf'],['Star Eater','eye']],boss:['Gate Revenant','ghost','phase'],relic:'Rift Crystal'},
 {n:'Throne of the Hollow',key:'throne',el:'shadow',hue:292,mod:'dread',en:[['Hollow Guard','knight'],['Husk Courtier','skeleton'],['Dread Knight','knight']],boss:['The Hollow King','king','king'],relic:'Hollow Crown Shard'}];

/* ---------- items ---------- */
const ITEMS={
 dice:   {n:'Stat Die',d:'Rerolls one stat grade on a hero.',r:2,use:'hero'},
 orb:    {n:'Trait Orb',d:"Rerolls a hero's trait. Monarch is a 1 in 10,000 roll.",r:3,use:'hero'},
 tome:   {n:'XP Tome',d:'Gives a hero 400 XP.',r:1,xp:400,use:'hero'},
 gtome:  {n:'Grand Tome',d:'Gives a hero 6,000 XP.',r:3,xp:6000,use:'hero'},
 ticket: {n:'Summon Ticket',d:'One free summon on any banner.',r:3,use:'summon'},
 luck:   {n:'Luck Potion',d:'Doubles your summon luck for 10 minutes.',r:3,use:'boost',dur:600},
 fortune:{n:'Fortune Potion',d:'Doubles gem and item drop chances for 10 minutes.',r:3,use:'boost',dur:600},
 wisdom: {n:'Wisdom Potion',d:'Doubles hero XP from battles for 10 minutes.',r:2,use:'boost',dur:600},
 mutagen:{n:'Mutagen',d:'Gives a hero a random mutation, replacing any it has.',r:4,use:'hero'},
 shard:  {n:'Awakening Shard',d:'Stands in for a duplicate copy when you awaken a hero. Rarer heroes need more.',r:4,use:'hero'},
 rshard: {n:'Rift Shard',d:'Found in the Hollow Rift. Spend them in the Rift Shop.',r:4,use:'rift'},
 egg:    {n:'Pet Egg',d:'Hatch it in the Pets window for a pet companion that helps your whole team.',r:3,use:'pet'}};
STAGES.forEach((s,i)=>{ITEMS['relic'+(i+1)]={n:s.relic,d:`Dropped by ${s.boss[0]} in ${s.n}. Used to evolve heroes.`,r:Math.min(5,1+Math.floor(i/2)),relic:i+1}});
const ITEM_ORDER=['ticket','egg','dice','orb','mutagen','shard','rshard','tome','gtome','luck','fortune','wisdom',...STAGES.map((s,i)=>'relic'+(i+1))];

/* ---------- evolution recipes ---------- */
function seeded(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// rarity-indexed (RAR order): append a value whenever a rarity is added
const EVO_LV=[20,20,25,30,35,40,45,50,50,50,50];
const MAXLV=50,MAXLV_EVO=80;
function recipe(ci){
  const c=CH[ci],r=c.r,k=r<=1?2:r<=4?3:4;
  const lo=[1,1,2,3,4,5,6,6,7,7,7][r],hi=[3,4,5,6,8,9,10,10,10,10,10][r];
  const rng=seeded(ci*7919+13),pool=[];for(let s=lo;s<=hi;s++)pool.push(s);
  const pick=[];
  if(r>=5){pick.push(10);pool.splice(pool.indexOf(10),1)}
  while(pick.length<k&&pool.length){pick.push(pool.splice(Math.floor(rng()*pool.length),1)[0])}
  pick.sort((a,b)=>a-b);
  const amt=[2,2,3,3,4,4,5,6,7,8,9][r];
  return {lv:EVO_LV[r],gold:Math.round(900*RAR[r].p),mats:pick.map(s=>({k:'relic'+s,n:s===10?Math.max(1,Math.ceil(amt/2)):amt}))};
}


/* ---------- v2.0: awakening ---------- */
const AW_MAX=5;
const AW_SHARDS=[1,1,1,2,2,3,4,5,6,8,10];
/* ---------- v2.0: world boss ---------- */
const WB_BOSSES=[
 {n:'Gorvax the Mountain',st:5,kind:'golem',hue:30,el:'nature',mech:'quake',tip:'Stomps every 10 seconds, stunning your whole team for 1 second.'},
 {n:'Nyxara, Night Matron',st:9,kind:'spider',hue:282,el:'shadow',mech:'brood',tip:'Hatches spiderlings every 8 seconds. They bite hard if you leave them alive.'},
 {n:'Pyrrhus the Cinder Wyrm',st:2,kind:'hound',hue:8,el:'fire',mech:'inferno',tip:'Breathes fire on your whole team every 9 seconds, a little hotter each time.'},
 {n:'Leviath of the Deep',st:4,kind:'serpent',hue:195,el:'water',mech:'tide',tip:'Raises a tidal shield worth 10% of its health every 12 seconds.'}];
const WB_TIME=60,WB_TRIES=3;
const WB_TIERS=[1e3,5e3,2e4,8e4,3e5,1e6,4e6,1.5e7,6e7,2.5e8,1e9,5e9];
function wbReward(k){
  const r={gems:[0,40,70,100,140,180,230,290,360,440,530,630,750][k],gold:Math.round(800*k*(1+k*.3)),tokens:30*k};
  const sh=[0,0,1,1,1,2,2,3,3,4,5,6,8][k];if(sh)r.shard=sh;
  if(k>=3)r.dice=Math.floor(k/3);if(k>=6)r.orb=k>=9?2:1;if(k>=8)r.ticket=k>=11?2:1;
  return r;
}
const wbWeek=()=>Math.floor((Date.now()/864e5+3)/7);
const wbBoss=()=>WB_BOSSES[wbWeek()%WB_BOSSES.length];

/* ---------- v2.0: trial tower ---------- */
const TRIAL_MAX=150;
const trialL=f=>Math.round(4+f*2.2);
const trialStage=f=>f%10===0?(f/10-1)%10:(f-1)%10;
function trialReward(f){const r={gems:20+f*2,gold:300*f};if(f%10===0){r.ticket=1;r.shard=2;r.orb=1}else if(f%5===0){r.shard=1;r.dice=2}return r}

/* ---------- quests ---------- */
const DQ=[
 {k:'kills',  n:'Defeat {n} enemies',     t:250, rw:{gems:60}},
 {k:'waves',  n:'Clear {n} waves',        t:40,  rw:{gems:40,dice:1}},
 {k:'bosses', n:'Defeat {n} bosses',      t:3,   rw:{orb:1}},
 {k:'summons',n:'Summon {n} heroes',      t:20,  rw:{gold:2500}},
 {k:'dice',   n:'Use {n} Stat Dice',      t:4,   rw:{tome:3}},
 {k:'sold',   n:'Sell {n} heroes',        t:15,  rw:{gems:40}},
 {k:'levels', n:'Gain {n} hero levels',   t:15,  rw:{dice:1}},
 {k:'elites', n:'Defeat {n} elite enemies',t:6,  rw:{gems:60}},
 {k:'gemsFound',n:'Find {n} gems in battle',t:120,rw:{ticket:1}},
 {k:'goldFound',n:'Loot {n} gold',        t:8000,rw:{fortune:1}},
 {k:'tdWaves',n:'Clear {n} Tower Defense waves',t:20,rw:{tokens:60,gems:40}},
 {k:'wbRuns',n:'Challenge the World Boss {n} times',t:2,rw:{gems:50,shard:1}}];
const ACH=[
 {id:'st1',n:'First Steps',d:'Clear Stage 1',k:'maxStage',t:2,rw:{gems:200}},
 {id:'st3',n:'Into the Cold',d:'Reach Stage 3',k:'maxStage',t:3,rw:{gems:300,ticket:1}},
 {id:'st5',n:'Halfway There',d:'Reach Stage 5',k:'maxStage',t:5,rw:{gems:500,orb:2}},
 {id:'st8',n:'Gearbreaker',d:'Reach Stage 8',k:'maxStage',t:8,rw:{gems:800,ticket:3}},
 {id:'st10',n:'At the Throne',d:'Reach Stage 10',k:'maxStage',t:10,rw:{gems:1200,luck:2}},
 {id:'king',n:'Kingslayer',d:'Defeat the Hollow King',k:'kingKills',t:1,rw:{gems:2500,ticket:5,charm:1}},
 {id:'asc3',n:'Ascendant',d:'Reach Ascension 3',k:'maxAsc',t:3,rw:{gems:5000,mutagen:2}},
 {id:'k1',n:'Skirmisher',d:'Defeat 500 enemies',k:'kills',t:500,rw:{gems:150}},
 {id:'k2',n:'Veteran',d:'Defeat 5,000 enemies',k:'kills',t:5000,rw:{gems:600,dice:5}},
 {id:'k3',n:'Legend of the Gate',d:'Defeat 50,000 enemies',k:'kills',t:50000,rw:{gems:3000,orb:5}},
 {id:'s1',n:'Summoner',d:'Summon 50 heroes',k:'summons',t:50,rw:{gems:200}},
 {id:'s2',n:'Gatekeeper',d:'Summon 500 heroes',k:'summons',t:500,rw:{gems:1000,ticket:3}},
 {id:'s3',n:'Obsessed',d:'Summon 3,000 heroes',k:'summons',t:3000,rw:{gems:4000,charm:1}},
 {id:'p4',n:'Golden Glow',d:'Pull a Legendary hero',k:'best',t:4,rw:{gems:150}},
 {id:'p5',n:'Myth Made Real',d:'Pull a Mythic hero',k:'best',t:5,rw:{gems:400}},
 {id:'p6',n:'Touched by Dawn',d:'Pull a Divine hero',k:'best',t:6,rw:{gems:1000,luck:1}},
 {id:'p7',n:'Among the Stars',d:'Pull a Celestial hero',k:'best',t:7,rw:{gems:2500}},
 {id:'p8',n:'Beyond the Gate',d:'Pull a Transcendent hero',k:'best',t:8,rw:{gems:6000}},
 {id:'p9',n:'???',d:'Pull a Secret hero',k:'best',t:9,rw:{gems:15000,charm:2}},
 {id:'p10',n:'First Light',d:'Pull a Primordial hero',k:'best',t:10,rw:{gems:40000,charm:3,orb:10}},
 {id:'gold1',n:'Midas Touch',d:'Give Goldie the Golden trait',k:'goldie',t:1,rw:{gems:800,tokens:400}},
 {id:'e1',n:'Metamorphosis',d:'Evolve a hero',k:'evolves',t:1,rw:{gems:300}},
 {id:'e2',n:'Evolutionist',d:'Evolve 5 heroes',k:'evolves',t:5,rw:{gems:1000,orb:3}},
 {id:'e3',n:'Apex',d:'Evolve 15 heroes',k:'evolves',t:15,rw:{gems:3000,charm:1}},
 {id:'l1',n:'Seasoned',d:'Get a hero to level 30',k:'bestLv',t:30,rw:{gems:200}},
 {id:'l2',n:'Maxed Out',d:'Get a hero to level 50',k:'bestLv',t:50,rw:{gems:600}},
 {id:'l3',n:'Beyond Limits',d:'Get a hero to level 80',k:'bestLv',t:80,rw:{gems:2500}},
 {id:'i1',n:'Collector',d:'Discover 15 heroes',k:'index',t:15,rw:{gems:300}},
 {id:'i2',n:'Archivist',d:'Discover 30 heroes',k:'index',t:30,rw:{gems:1200}},
 {id:'sh',n:'Shiny Hunter',d:'Defeat a shiny enemy',k:'shinies',t:1,rw:{gems:250}},
 {id:'sh2',n:'Sparkle Collector',d:'Defeat 10 shiny enemies',k:'shinies',t:10,rw:{gems:1500,luck:1}},
 {id:'mon',n:'Long Live the Monarch',d:'Roll the Monarch trait',k:'monarch',t:1,rw:{gems:10000,charm:2}},
 {id:'td0',n:'Holding the Line',d:'Win Tower Defense on Mossy Hollow',k:'tdw0',t:1,rw:{gems:200,tokens:100}},
 {id:'td1',n:'Frostproof',d:'Win Tower Defense on Frost Reach',k:'tdw1',t:1,rw:{gems:400,tokens:200}},
 {id:'td2',n:'Crypt Keeper',d:'Win Tower Defense on Sunken Crypt',k:'tdw2',t:1,rw:{gems:800,tokens:400}},
 {id:'td3',n:'Unbreakable',d:'Win Tower Defense on the Throne of the Hollow',k:'tdw3',t:1,rw:{gems:2000,tokens:800,charm:1}},
 {id:'td4',n:'Into the Void',d:'Survive 40 waves in Endless',k:'tdEnd',t:40,rw:{gems:1500,tokens:500}},
 {id:'td5',n:'Tycoon',d:'Fully upgrade a Banker',k:'tdBank',t:1,rw:{gems:300,tokens:100}},
 {id:'td6',n:'Defense Contractor',d:'Clear 200 Tower Defense waves',k:'tdWaves',t:200,rw:{gems:800,tokens:300}},
 {id:'td7',n:'Heroic Stand',d:'Win any map on Heroic',k:'tdHeroic',t:1,rw:{gems:600,tokens:300}},
 {id:'td8',n:'Mythic Bulwark',d:'Win any map on Mythic',k:'tdMythic',t:1,rw:{gems:1500,tokens:600,orb:2}},
 {id:'td9',n:'Daily Grind',d:'Win 5 Daily Challenges',k:'tdDaily',t:5,rw:{gems:800,ticket:3}},
 {id:'td10',n:'Glutton for Punishment',d:'Win with 5 or more modifiers on',k:'tdMods5',t:1,rw:{gems:1200,tokens:500,charm:1}},
 {id:'wb1',n:'Raid Rookie',d:'Deal 100,000 damage in one World Boss run',k:'wbBest',t:1e5,rw:{gems:300,shard:2}},
 {id:'wb2',n:'Giant Slayer',d:'Deal 10 million damage in one World Boss run',k:'wbBest',t:1e7,rw:{gems:1200,shard:5}},
 {id:'wb3',n:'Worldbreaker',d:'Deal 1 billion damage in one World Boss run',k:'wbBest',t:1e9,rw:{gems:5000,shard:12,charm:1}},
 {id:'aw1',n:'Awakened',d:'Awaken a hero to 1 star',k:'maxAw',t:1,rw:{gems:150}},
 {id:'aw5',n:'Fully Awakened',d:'Awaken a hero to 5 stars',k:'maxAw',t:5,rw:{gems:1000,shard:3}},
 {id:'tr10',n:'Tower Climber',d:'Clear Trial Tower floor 10',k:'trialBest',t:10,rw:{gems:400,shard:2}},
 {id:'tr50',n:'Halfway to the Sky',d:'Clear Trial Tower floor 50',k:'trialBest',t:50,rw:{gems:2000,shard:6,ticket:3}},
 {id:'tr100',n:'Summit',d:'Clear Trial Tower floor 100',k:'trialBest',t:100,rw:{gems:6000,shard:12,charm:1}},
 {id:'syn4',n:'Four of a Kind',d:'Field a team of 4 heroes of the same element',k:'syn4',t:1,rw:{gems:400}},
 {id:'share1',n:'Show Off',d:'Share a hero card with your friends',k:'shares',t:1,rw:{gems:150}},
 {id:'fr3',n:'Better Together',d:'Add 3 friends',k:'friends',t:3,rw:{gems:300,orb:1}},
 {id:'gear1',n:'Well Armed',d:'Fill all 3 gear slots on one hero',k:'gearFull',t:1,rw:{gems:200,dice:3}},
 {id:'gear2',n:'Master Smith',d:'Upgrade a piece of gear to +10',k:'gearTop',t:10,rw:{gems:300,dice:5}},
 {id:'dg1',n:'Dungeon Delver',d:'Clear 10 Daily Dungeons',k:'dgClears',t:10,rw:{gems:300,orb:1}},
 {id:'dg2',n:'Elemental Explorer',d:'Clear all 6 Daily Dungeons',k:'dgAll',t:6,rw:{gems:600,shard:1}},
 {id:'dg3',n:'Into the Depths',d:'Clear a tier 10 Daily Dungeon',k:'dgTop',t:10,rw:{gems:1200,ticket:2}},
 {id:'tr1',n:'Trait Scholar',d:'Have heroes with 12 different traits at once',k:'trKinds',t:12,rw:{gems:400,orb:2}},
 {id:'tr2',n:'Heart of the Dragon',d:'Give a hero the Dragonheart trait',k:'trDragon',t:1,rw:{gems:2500,orb:3}},
 {id:'rf1',n:'Rift Runner',d:'Beat the Rift Lord in the Hollow Rift',k:'riftClears',t:1,rw:{gems:300,rshard:50}},
 {id:'rf2',n:'Riftbreaker',d:'Beat the Rift Lord on tier 10',k:'riftTop',t:10,rw:{gems:1200,ticket:2}},
 {id:'rf3',n:'Relic Hoarder',d:'Hold 8 relics in one Rift run',k:'riftRelics',t:8,rw:{gems:500,rshard:100}},
 {id:'ex1',n:'Far and Wide',d:'Finish 10 Expeditions',k:'expDone',t:10,rw:{gems:300,ticket:1}},
 {id:'ex2',n:'Legend of the Road',d:'Finish a Mythic Expedition',k:'expMythic',t:1,rw:{gems:600,shard:1}},
 {id:'ar1',n:'Gladiator',d:'Win an Arena fight',k:'arWins',t:1,rw:{gems:200}},
 {id:'ar2',n:'Crowd Favourite',d:'Win 25 Arena fights',k:'arWins',t:25,rw:{gems:500,ticket:1}},
 {id:'ar3',n:'Arena Champion',d:'Reach Champion rank in the Arena',k:'arRank',t:6,rw:{gems:1500,ticket:3}},
 {id:'nw1',n:'Fresh Face',d:'Discover a hero from the Wildwood & Storm batch',k:'newSeen',t:1,rw:{gems:200}},
 {id:'nw2',n:'Wildwood & Storm',d:'Discover all 6 Wildwood & Storm heroes',k:'newSeen',t:6,rw:{gems:800,ticket:2}},
 {id:'pt1',n:'First Friend',d:'Hatch your first pet',k:'petsHatched',t:1,rw:{gems:150}},
 {id:'pt2',n:'Menagerie',d:'Collect 8 different pets',k:'petKinds',t:8,rw:{gems:500,ticket:1}},
 {id:'pt3',n:'Best Friends',d:'Raise a pet to level 10',k:'petMax',t:1,rw:{gems:400,orb:2}},
 {id:'ss1',n:'Season Finisher',d:'Reach the last tier of a Season Pass',k:'ssDone',t:1,rw:{gems:400,ticket:1}},
 {id:'gt1',n:'Unbroken',d:'Reach wave 30 in the Gauntlet\'s Endless Waves',k:'gtE',t:30,rw:{gems:300,ticket:1}},
 {id:'gt2',n:'Boss Rusher',d:'Defeat all 10 bosses in one Boss Rush',k:'gtB',t:10,rw:{gems:400,ticket:1}},
 {id:'pf1',n:'Making a Name',d:'Unlock 10 profile titles',k:'titles',t:10,rw:{gems:250,ticket:1}},
 {id:'nw3',n:'Making Waves',d:'Discover a hero from the Tide & Ember batch',k:'newSeen2',t:1,rw:{gems:200}},
 {id:'nw4',n:'Tide & Ember',d:'Discover 4 of the 6 Tide & Ember heroes',k:'newSeen2',t:4,rw:{gems:800,ticket:2}},
 {id:'bx1',n:'Monster Watcher',d:'Meet 20 monsters in the Bestiary',k:'bxMet',t:20,rw:{gems:150,dice:1}},
 {id:'bx2',n:'Monster Scholar',d:'Meet 40 monsters in the Bestiary',k:'bxMet',t:40,rw:{gems:300,dice:2}},
 {id:'pt4',n:'Grand Menagerie',d:'Collect 15 different pets',k:'petKinds',t:15,rw:{gems:400,egg:1}},
 {id:'bx3',n:'Bounty Hunter',d:'Claim 30 monster bounties in the Bestiary',k:'bxBty',t:30,rw:{gems:200,dice:2}},
 {id:'bx4',n:'Shiny Stamps',d:'Stamp 5 Shiny monsters in the Bestiary',k:'bxShiny',t:5,rw:{gems:200,luck:1}}
];

/* ---------- v2.0: beginner's path ---------- */
const BPATH=[
 {n:'Summon 10 heroes',d:'Open the Summon tab and do a x10 summon.',k:'summons',t:10,rw:{gems:200}},
 {n:'Clear Stage 1',d:'Your team fights on its own. Beat the Mire Warden at wave 10.',k:'maxStage',t:2,rw:{tome:5}},
 {n:'Use a Stat Die',d:'Open a hero and reroll one stat grade.',k:'dice',t:1,rw:{dice:3}},
 {n:'Get a hero to level 15',d:'Heroes level up from kills. XP Tomes help too.',k:'bestLv',t:15,rw:{gems:150}},
 {n:'Unlock an element synergy',d:'Put 2 heroes of the same element on your team.',k:'synAny',t:1,rw:{gems:150,ticket:1}},
 {n:'Win Tower Defense on Mossy Hollow',d:'Pick a loadout in the Defense tab and hold 15 waves.',k:'tdw0',t:1,rw:{tokens:200}},
 {n:'Clear Trial Tower floor 3',d:'Press Trial Tower on the Battle tab.',k:'trialBest',t:3,rw:{shard:2}},
 {n:'Challenge the World Boss',d:'Press World Boss on the Battle tab. You get 3 tries a day.',k:'wbRuns',t:1,rw:{gems:200,ticket:2}},
 {n:'Awaken a hero',d:'Feed a duplicate or shards in the Awaken tab of a hero.',k:'maxAw',t:1,rw:{shard:2,gems:150}},
 {n:'Reach Stage 5',d:'Keep advancing through the campaign.',k:'maxStage',t:5,rw:{gems:300,orb:2}},
 {n:'Evolve a hero',d:'Collect relics from bosses, then evolve from the Evolve tab.',k:'evolves',t:1,rw:{gems:500,ticket:3}},
 {n:'Clear Trial Tower floor 10',d:'Beat the first Trial Tower boss.',k:'trialBest',t:10,rw:{gems:500,mutagen:1}}];

/* ---------- daily login ---------- */
const LOGIN=[{gems:100},{gold:3000},{dice:2},{ticket:1},{orb:1},{luck:1},{gems:300,mutagen:1}];

/* ---------- shop ---------- */
const SHOP_FIXED=[
 {id:'dice',k:'dice',n:1,cur:'gold',p:1500},
 {id:'tome',k:'tome',n:1,cur:'gold',p:700},
 {id:'gtome',k:'gtome',n:1,cur:'gold',p:9000},
 {id:'wisdom',k:'wisdom',n:1,cur:'gold',p:5000},
 {id:'orb',k:'orb',n:1,cur:'gems',p:120},
 {id:'ticket',k:'ticket',n:1,cur:'gems',p:90},
 {id:'ticket10',k:'ticket',n:10,cur:'gems',p:850},
 {id:'luck',k:'luck',n:1,cur:'gems',p:160},
 {id:'fortune',k:'fortune',n:1,cur:'gems',p:130},
 {id:'mutagen',k:'mutagen',n:1,cur:'gems',p:300},
 {id:'shard',k:'shard',n:1,cur:'gems',p:350}];
const MERCH_POOL=[
 {k:'dice',n:[2,5],cur:'gold',p:1500,w:10},{k:'tome',n:[3,8],cur:'gold',p:700,w:10},{k:'gtome',n:[1,2],cur:'gold',p:9000,w:6},
 {k:'orb',n:[1,3],cur:'gems',p:120,w:7},{k:'ticket',n:[2,5],cur:'gems',p:90,w:7},{k:'luck',n:[1,2],cur:'gems',p:160,w:5},
 {k:'fortune',n:[1,2],cur:'gems',p:130,w:5},{k:'wisdom',n:[1,2],cur:'gold',p:5000,w:6},{k:'mutagen',n:[1,1],cur:'gems',p:300,w:3},
 {k:'relic',n:[1,3],cur:'gold',p:0,w:12},{k:'shard',n:[1,2],cur:'gems',p:280,w:4},{k:'hero3',n:[1,1],cur:'gems',p:550,w:3},{k:'hero4',n:[1,1],cur:'gems',p:2200,w:1}];
