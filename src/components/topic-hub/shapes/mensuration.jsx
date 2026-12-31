import { Arrow, Dot, Hidden, L, Measure, Oval, Path, Poly, Say, AREA, FLOOR, area, edge, full, r, row, t } from './kit';

const TRIANGLE = [[30, 114], [170, 114], [120, 26]];
const BOX = { front: [[30, 50], [130, 50], [130, 120], [30, 120]], top: [[30, 50], [66, 24], [166, 24], [130, 50]], side: [[130, 50], [166, 24], [166, 94], [130, 120]] };

export const SHAPES = {
  boundary: {
    name: t('Walk once around the edge', 'চারপাশে একবার হাঁটো'),
    draw: <Poly p={[[30, 25], [170, 25], [170, 109], [30, 109]]} fill="fill-none" />,
    rows: [edge(r`l + b + l + b = 2(l + b)`)],
  },
  tiles: {
    name: t('5 squares long, 3 squares wide', 'লম্বায় 5 ঘর, চওড়ায় 3 ঘর'),
    draw: <><Poly p={[[30, 25], [170, 25], [170, 109], [30, 109]]} /><path d="M58 25v84M86 25v84M114 25v84M142 25v84M30 53h140M30 81h140" strokeWidth="1.5" className="fill-none stroke-amber-700 dark:stroke-amber-300" /></>,
    rows: [area(r`5 \times 3 = 15`)],
  },
  rectangle: {
    name: t('Rectangle', 'আয়তক্ষেত্র'),
    draw: <><Poly p={[[30, 24], [170, 24], [170, 110], [30, 110]]} /><Measure d="M30 110 170 24" /><Say x={100} y={127}>l</Say><Say x={185} y={67}>b</Say><Say x={88} y={59}>d</Say></>,
    rows: [edge(r`2(l + b)`), area(r`l \times b`), full(L.diagonal, r`d = \sqrt{l^2 + b^2}`)],
  },
  square: {
    name: t('Square', 'বর্গক্ষেত্র'),
    draw: <><Poly p={[[53, 18], [147, 18], [147, 112], [53, 112]]} /><Measure d="M53 112 147 18" /><Say x={100} y={128}>a</Say><Say x={162} y={65}>a</Say><Say x={88} y={54}>d</Say></>,
    rows: [edge(r`4a`), area(r`a^2 = \dfrac{d^2}{2}`), full(L.diagonal, r`d = a\sqrt{2}`)],
  },
  triangle: {
    name: t('Triangle: base and height', 'ত্রিভুজ: ভূমি ও উচ্চতা'),
    draw: <><Poly p={TRIANGLE} /><Measure d="M120 26V114" /><Path d="M110 114v-10h10" strokeWidth="1.5" /><Say x={100} y={130}>b</Say><Say x={108} y={76}>h</Say></>,
    rows: [area(r`\dfrac{1}{2} \times b \times h`)],
  },
  heron: {
    name: t('Triangle: three sides (Heron)', 'ত্রিভুজ: তিন বাহু (হেরনের সূত্র)'),
    draw: <><Poly p={TRIANGLE} /><Say x={157} y={66}>a</Say><Say x={64} y={62}>b</Say><Say x={100} y={130}>c</Say></>,
    rows: [edge(r`a + b + c`), full(t('Half of it', 'তার অর্ধেক'), r`s = \dfrac{a + b + c}{2}`), area(r`\sqrt{s(s-a)(s-b)(s-c)}`)],
  },
  equilateral: {
    name: t('Equilateral triangle', 'সমবাহু ত্রিভুজ'),
    draw: <><Poly p={[[45, 114], [155, 114], [100, 18.7]]} /><Measure d="M100 18.7V114" /><Say x={100} y={130}>a</Say><Say x={60} y={62}>a</Say><Say x={140} y={62}>a</Say><Say x={111} y={82}>h</Say></>,
    rows: [edge(r`3a`), area(r`\dfrac{\sqrt{3}}{4}a^2`), full(L.height, r`h = \dfrac{\sqrt{3}}{2}a`)],
  },
  hexagon: {
    name: t('Regular hexagon: 6 equilateral triangles', 'সুষম ষড়ভুজ: 6টি সমবাহু ত্রিভুজ'),
    draw: <><Poly p={[[156, 66], [128, 17.5], [72, 17.5], [44, 66], [72, 114.5], [128, 114.5]]} /><Hidden d="M44 66H156M72 17.5 128 114.5M128 17.5 72 114.5" /><Say x={100} y={130}>a</Say></>,
    rows: [edge(r`6a`), area(r`6 \times \dfrac{\sqrt{3}}{4}a^2 = \dfrac{3\sqrt{3}}{2}a^2`)],
  },
  parallelogram: {
    name: t('Parallelogram', 'সামান্তরিক'),
    draw: <><Poly p={[[25, 110], [140, 110], [175, 28], [60, 28]]} /><Measure d="M60 28V110" /><Path d="M60 100h10v10" strokeWidth="1.5" /><Say x={84} y={127}>b</Say><Say x={72} y={68}>h</Say></>,
    rows: [area(r`b \times h`)],
  },
  rhombus: {
    name: t('Rhombus', 'রম্বস'),
    draw: <><Poly p={[[24, 70], [100, 20], [176, 70], [100, 120]]} /><Measure d="M24 70H176M100 20V120" /><Say x={68} y={82}>d₁</Say><Say x={113} y={48}>d₂</Say><Say x={152} y={106}>a</Say></>,
    rows: [edge(r`4a`), area(r`\dfrac{1}{2} \times d_1 \times d_2`), full(L.side, r`a = \dfrac{1}{2}\sqrt{d_1^2 + d_2^2}`)],
  },
  trapezium: {
    name: t('Trapezium', 'ট্রাপিজিয়াম'),
    draw: <><Poly p={[[30, 110], [175, 110], [140, 32], [70, 32]]} /><Measure d="M70 32V110" /><Path d="M70 100h10v10" strokeWidth="1.5" /><Say x={105} y={16}>a</Say><Say x={102} y={127}>b</Say><Say x={83} y={70}>h</Say></>,
    rows: [area(r`\dfrac{1}{2}(a + b) \times h`)],
  },
  circle: {
    name: t('Circle', 'বৃত্ত'),
    draw: <><Oval x={100} y={70} rx={56} /><Measure d="M100 70H156" /><Dot x={100} y={70} /><Say x={128} y={58}>r</Say></>,
    rows: [edge(r`2\pi r = \pi d`, t('Circumference', 'পরিধি')), area(r`\pi r^2`), full(t('Diameter', 'ব্যাস'), r`d = 2r`)],
  },
  semicircle: {
    name: t('Semicircle', 'অর্ধবৃত্ত'),
    draw: <><Path d="M30 104A70 70 0 0 1 170 104Z" fill={AREA} /><Measure d="M100 104 149.5 54.5" /><Dot x={100} y={104} /><Say x={114} y={73}>r</Say><Say x={100} y={124}>2r</Say></>,
    rows: [edge(r`\pi r + 2r`), area(r`\dfrac{1}{2}\pi r^2`)],
  },
  ring: {
    name: t('Ring', 'বলয় (দুই বৃত্তের মাঝের অংশ)'),
    draw: <><Oval x={100} y={70} rx={58} /><Oval x={100} y={70} rx={32} fill="fill-white dark:fill-slate-900" /><Measure d="M100 70 141 29M100 70H68" /><Dot x={100} y={70} /><Say x={84} y={58}>r</Say><Say x={124} y={62}>R</Say></>,
    rows: [area(r`\pi(R^2 - r^2)`)],
  },
  sector: {
    name: t('Sector: a slice of a circle', 'বৃত্তকলা: বৃত্তের একটা ফালি'),
    draw: <><circle cx="100" cy="74" r="56" strokeWidth="1.5" strokeDasharray="4 4" className="fill-none stroke-slate-500 dark:stroke-slate-400" /><Path d="M100 74 100 18A56 56 0 0 1 152.6 54.8Z" fill={AREA} /><path d="M100 54A20 20 0 0 1 118.8 67.2" strokeWidth="2" className="fill-none stroke-rose-600 dark:stroke-rose-400" /><Say x={117} y={49}>θ</Say><Say x={90} y={42}>r</Say><Say x={130} y={78}>r</Say><Say x={141} y={16}>l</Say></>,
    rows: [full(t('Arc', 'চাপ'), r`l = \dfrac{\theta}{360^\circ} \times 2\pi r`, 'edge'), area(r`\dfrac{\theta}{360^\circ} \times \pi r^2 = \dfrac{1}{2} l r`), row(L.perimeter, r`l + 2r`)],
  },
  cuboid: {
    name: t('Cuboid', 'আয়তঘন'),
    draw: <><Poly p={BOX.front} /><Poly p={BOX.top} /><Poly p={BOX.side} /><Hidden d="M30 120 66 94H166M66 94V24" /><Say x={80} y={132}>l</Say><Say x={158} y={114}>b</Say><Say x={17} y={85}>h</Say></>,
    rows: [row(L.volume, r`l \times b \times h`), area(r`2(lb + bh + hl)`, L.total), row(t('Four walls', 'চার দেওয়াল'), r`2h(l + b)`), full(L.diagonal, r`d = \sqrt{l^2 + b^2 + h^2}`)],
  },
  cube: {
    name: t('Cube', 'ঘনক'),
    draw: <><Poly p={[[44, 48], [116, 48], [116, 120], [44, 120]]} /><Poly p={[[44, 48], [76, 18], [148, 18], [116, 48]]} /><Poly p={[[116, 48], [148, 18], [148, 90], [116, 120]]} /><Hidden d="M44 120 76 90H148M76 90V18" /><Say x={80} y={132}>a</Say><Say x={141} y={111}>a</Say><Say x={31} y={84}>a</Say></>,
    rows: [row(L.volume, r`a^3`), area(r`6a^2`, L.total), row(t('Four walls', 'চার দেওয়াল'), r`4a^2`), full(L.diagonal, r`d = a\sqrt{3}`)],
  },
  cylinder: {
    name: t('Cylinder', 'চোঙ (বেলন)'),
    draw: <><Path d="M54 28V112A46 13 0 0 0 146 112V28" fill={AREA} /><Hidden d="M54 112A46 13 0 0 1 146 112" /><Oval x={100} y={28} rx={46} ry={13} /><Measure d="M100 28H146M100 28V112" /><Dot x={100} y={28} /><Say x={124} y={18}>r</Say><Say x={113} y={74}>h</Say></>,
    rows: [row(L.volume, r`\pi r^2 h`), area(r`2\pi r h`, L.curved), row(L.total, r`2\pi r(r + h)`)],
  },
  pipe: {
    name: t('Hollow cylinder', 'ফাঁপা চোঙ'),
    draw: <><Path d="M50 32V112A50 14 0 0 0 150 112V32" fill={AREA} /><Oval x={100} y={32} rx={50} ry={16} /><Oval x={100} y={32} rx={28} ry={9} fill="fill-white dark:fill-slate-900" /><Measure d="M100 32H150M100 32H72" /><Dot x={100} y={32} /><Say x={140} y={14}>R</Say><Say x={84} y={14}>r</Say><Say x={164} y={74}>h</Say></>,
    rows: [row(t('Volume of the material', 'উপাদানের আয়তন'), r`\pi(R^2 - r^2)h`)],
  },
  cone: {
    name: t('Cone', 'শঙ্কু'),
    draw: <><Path d="M100 14 50 110A50 14 0 0 0 150 110Z" fill={AREA} /><Hidden d="M50 110A50 14 0 0 1 150 110" /><Measure d="M100 14V110H150" /><Dot x={100} y={110} /><Say x={89} y={74}>h</Say><Say x={122} y={101}>r</Say><Say x={138} y={56}>l</Say></>,
    rows: [row(L.volume, r`\dfrac{1}{3}\pi r^2 h`), full(L.slant, r`l = \sqrt{r^2 + h^2}`), area(r`\pi r l`, L.curved), row(L.total, r`\pi r(l + r)`)],
  },
  sphere: {
    name: t('Sphere', 'গোলক'),
    draw: <><Oval x={100} y={70} rx={56} /><Hidden d="M44 70A56 16 0 0 1 156 70" /><Path d="M44 70A56 16 0 0 0 156 70" strokeWidth="1.5" /><Measure d="M100 70H156" /><Dot x={100} y={70} /><Say x={128} y={58}>r</Say></>,
    rows: [row(L.volume, r`\dfrac{4}{3}\pi r^3`), area(r`4\pi r^2`, t('Surface', 'তলের ক্ষেত্রফল'))],
  },
  hemisphere: {
    name: t('Hemisphere', 'অর্ধগোলক'),
    draw: <><Path d="M36 46A64 64 0 0 0 164 46" fill={AREA} /><Oval x={100} y={46} rx={64} ry={17} fill={FLOOR} /><Measure d="M100 46H164" /><Dot x={100} y={46} /><Say x={130} y={35}>r</Say></>,
    rows: [row(L.volume, r`\dfrac{2}{3}\pi r^3`), area(r`2\pi r^2`, L.curved), { k: 'floor', label: t('Flat top', 'উপরের সমতল মুখ'), tex: r`\pi r^2` }, row(L.total, r`2\pi r^2 + \pi r^2 = 3\pi r^2`)],
  },
  frustum: {
    name: t('Frustum of a cone (a bucket)', 'শঙ্কুর ছিন্নক (বালতি)'),
    draw: <><Path d="M42 30 66 114A34 10 0 0 0 134 114L158 30" fill={AREA} /><Hidden d="M66 114A34 10 0 0 1 134 114" /><Oval x={100} y={30} rx={58} ry={14} /><Measure d="M100 30H158M100 30V114H134" /><Dot x={100} y={30} /><Dot x={100} y={114} /><Say x={130} y={20}>R</Say><Say x={118} y={102}>r</Say><Say x={88} y={74}>h</Say><Say x={160} y={76}>l</Say></>,
    rows: [row(L.volume, r`\dfrac{1}{3}\pi h(R^2 + r^2 + Rr)`), full(L.slant, r`l = \sqrt{h^2 + (R - r)^2}`), area(r`\pi(R + r)l`, L.curved), row(L.total, r`\pi(R + r)l + \pi R^2 + \pi r^2`)],
  },
  wheel: {
    name: t('One turn of a wheel', 'চাকার এক পাক'),
    draw: <><path d="M8 112H192" strokeWidth="2" className="stroke-slate-400" /><Oval x={34} y={90} rx={20} /><Hidden d="M139.7 90a20 20 0 1 0 40 0a20 20 0 1 0-40 0" /><Measure d="M34 90V70" /><Dot x={34} y={90} /><Say x={44} y={82} size={14}>r</Say><Path d="M34 112H159.7" /><Say x={97} y={128}>2πr</Say></>,
    rows: [edge(r`2\pi r`, t('One turn', 'এক পাক')), row(t('Number of turns', 'পাকের সংখ্যা'), r`\dfrac{D}{2\pi r}`)],
    note: t('D = the whole distance, in the same unit as r.', 'D = মোট দূরত্ব, r-এর একই এককে।'),
  },
  pathOutside: {
    name: t('Path outside the field', 'মাঠের বাইরে রাস্তা'),
    draw: <><Poly p={[[20, 14], [180, 14], [180, 122], [20, 122]]} /><Poly p={[[42, 36], [158, 36], [158, 100], [42, 100]]} fill={FLOOR} /><Say x={100} y={88}>l</Say><Say x={146} y={66}>b</Say><Say x={31} y={68}>w</Say><Say x={100} y={26}>w</Say></>,
    rows: [area(r`(l + 2w)(b + 2w) - lb`, t('Area of the path', 'রাস্তার ক্ষেত্রফল')), { k: 'floor', label: t('Field', 'মাঠ'), tex: r`l \times b` }],
  },
  pathInside: {
    name: t('Path inside the field', 'মাঠের ভিতরে রাস্তা'),
    draw: <><Poly p={[[30, 12], [174, 12], [174, 112], [30, 112]]} /><Poly p={[[50, 32], [154, 32], [154, 92], [50, 92]]} fill={FLOOR} /><Say x={102} y={128}>l</Say><Say x={188} y={62}>b</Say><Say x={40} y={62}>w</Say><Say x={102} y={22}>w</Say></>,
    rows: [area(r`lb - (l - 2w)(b - 2w)`, t('Area of the path', 'রাস্তার ক্ষেত্রফল')), row(t('Whole field', 'পুরো মাঠ'), r`l \times b`)],
  },
  room: {
    name: t('Walls and floor of a room', 'ঘরের দেয়াল ও মেঝে'),
    draw: <><Poly p={[[62, 16], [176, 16], [176, 84], [62, 84]]} /><Poly p={[[62, 16], [62, 84], [24, 118], [24, 50]]} /><Poly p={[[62, 84], [176, 84], [138, 118], [24, 118]]} fill={FLOOR} /><Say x={80} y={131}>l</Say><Say x={168} y={108}>b</Say><Say x={12} y={84}>h</Say></>,
    rows: [area(r`2(l + b)h`, t('Four walls', 'চার দেয়াল')), { k: 'floor', label: t('Floor', 'মেঝে'), tex: r`l \times b` }],
    note: t('The picture shows two of the four walls.', 'ছবিতে চার দেয়ালের দুটো দেখানো হয়েছে।'),
  },
  scale: {
    name: t('Every side made twice as long', 'প্রতিটি বাহু দ্বিগুণ করলে'),
    draw: <><Poly p={[[22, 68], [62, 68], [62, 108], [22, 108]]} /><Arrow x={74} y={86} /><Poly p={[[100, 28], [180, 28], [180, 108], [100, 108]]} /><Hidden d="M140 28V108M100 68H180" /><Say x={42} y={125}>a</Say><Say x={140} y={125}>2a</Say></>,
    rows: [full(t('Length', 'দৈর্ঘ্য'), r`\times\, k`, 'edge'), full(L.area, r`\times\, k^2`, 'area'), full(L.volume, r`\times\, k^3`)],
    note: t('Here k = 2: the area becomes 4 times. A cube would hold 8 times as much.', 'এখানে k = 2: ক্ষেত্রফল 4 গুণ হয়েছে। ঘনক হলে আয়তন হতো 8 গুণ।'),
  },
  melt: {
    name: t('One ball melted into small balls', 'একটা বল গলিয়ে ছোট ছোট বল'),
    draw: <><Oval x={32} y={68} rx={23} /><Arrow x={64} y={68} />{[96, 122, 148, 174].flatMap((x) => [54, 82].map((y) => <Oval key={`${x}-${y}`} x={x} y={y} rx={11.5} />))}<Say x={32} y={112}>R</Say><Say x={135} y={112}>r</Say></>,
    rows: [full(t('Number of small balls', 'ছোট বলের সংখ্যা'), r`n = \dfrac{\frac{4}{3}\pi R^3}{\frac{4}{3}\pi r^3} = \left(\dfrac{R}{r}\right)^3`)],
    note: t('The volume stays the same. If the radius is halved, one ball makes 8.', 'আয়তন একই থাকে। ব্যাসার্ধ অর্ধেক হলে একটা বল থেকে 8টা হয়।'),
  },
  water: {
    name: t('A solid pushes the water up', 'বস্তু ডোবালে জল ওঠে'),
    draw: <><path d="M50 52H150V116H50Z" className="fill-sky-200 dark:fill-sky-500/40" /><Path d="M50 16V116H150V16" /><path d="M50 52H150" strokeWidth="3" className="stroke-sky-600 dark:stroke-sky-300" /><Hidden d="M50 76H150" /><Oval x={84} y={96} rx={18} /><Measure d="M166 52V76" /><Say x={180} y={64}>h</Say></>,
    rows: [full(t('Rise of the water', 'জল যতটা ওঠে'), r`h = \dfrac{V}{A}`)],
    note: t('V = volume of the solid, A = area of the vessel’s base.', 'V = ডোবানো বস্তুর আয়তন, A = পাত্রের ভূমির ক্ষেত্রফল।'),
  },
  wire: {
    name: t('The same wire, bent again', 'একই তার, নতুন করে বাঁকানো'),
    draw: <><Oval x={46} y={66} rx={34} fill="fill-none" /><Measure d="M46 66H80" /><Dot x={46} y={66} /><Say x={62} y={54}>r</Say><Arrow x={94} y={66} /><Poly p={[[126, 39.3], [179.4, 39.3], [179.4, 92.7], [126, 92.7]]} fill="fill-none" /><Say x={153} y={110}>a</Say></>,
    rows: [full(t('Bent into a square', 'বর্গক্ষেত্র বানালে'), r`2\pi r = 4a`, 'edge'), full(t('Bent into a rectangle', 'আয়তক্ষেত্র বানালে'), r`2\pi r = 2(l + b)`)],
    note: t('The length stays the same. The area changes.', 'তারের দৈর্ঘ্য একই থাকে, ক্ষেত্রফল বদলে যায়।'),
  },
  circleInSquare: {
    name: t('Largest circle in a square', 'বর্গক্ষেত্রের ভিতরে সবচেয়ে বড় বৃত্ত'),
    draw: <><Poly p={[[52, 14], [148, 14], [148, 110], [52, 110]]} fill={FLOOR} /><Oval x={100} y={62} rx={48} /><Measure d="M100 62H148" /><Dot x={100} y={62} /><Say x={123} y={50}>r</Say><Say x={100} y={126}>a</Say></>,
    rows: [full(t('Diameter = side', 'ব্যাস = বাহু'), r`2r = a \Rightarrow r = \dfrac{a}{2}`)],
  },
  squareInCircle: {
    name: t('Largest square in a circle', 'বৃত্তের ভিতরে সবচেয়ে বড় বর্গক্ষেত্র'),
    draw: <><Oval x={100} y={68} rx={58} fill={FLOOR} /><Poly p={[[59, 27], [141, 27], [141, 109], [59, 109]]} /><Measure d="M59 109 141 27" /><Dot x={100} y={68} /><Say x={88} y={58}>2r</Say><Say x={100} y={97}>a</Say></>,
    rows: [full(t('Diagonal = diameter', 'কর্ণ = ব্যাস'), r`a\sqrt{2} = 2r \Rightarrow a = r\sqrt{2}`), area(r`a^2 = 2r^2`, t('Area of the square', 'বর্গক্ষেত্রের ক্ষেত্রফল'))],
  },
  prism: {
    name: t('Right prism', 'লম্ব প্রিজম'),
    draw: <><Poly p={[[52, 40], [138, 40], [138, 122], [52, 122]]} /><Poly p={[[52, 40], [138, 40], [110, 14]]} fill={FLOOR} /><Hidden d="M52 122 110 96 138 122M110 14V96" /><Say x={38} y={82}>h</Say></>,
    rows: [row(L.volume, r`A \times h`), area(r`P \times h`, t('Side surface', 'পার্শ্বতল')), row(L.total, r`P \times h + 2A`)],
    note: t('A = area of the base (green), P = perimeter of the base.', 'A = ভূমির ক্ষেত্রফল (সবুজ), P = ভূমির পরিসীমা।'),
  },
  pyramid: {
    name: t('Pyramid', 'পিরামিড'),
    draw: <><Poly p={[[102.5, 12], [40, 106], [120, 122]]} /><Poly p={[[102.5, 12], [120, 122], [165, 94]]} /><Hidden d="M40 106 85 78 165 94M85 78 102.5 12" /><Measure d="M102.5 12V100" /><path d="M102.5 12 80 114" strokeWidth="2.5" className="stroke-indigo-600 dark:stroke-indigo-300" /><Dot x={102.5} y={100} /><Say x={113} y={64}>h</Say><Say x={78} y={82}>l</Say></>,
    rows: [row(L.volume, r`\dfrac{1}{3} \times A \times h`), area(r`\dfrac{1}{2} \times P \times l`, t('Side surface', 'পার্শ্বতল'))],
    note: t('A = area of the base, P = perimeter of the base, l = slant height.', 'A = ভূমির ক্ষেত্রফল, P = ভূমির পরিসীমা, l = তির্যক উচ্চতা।'),
  },
};
