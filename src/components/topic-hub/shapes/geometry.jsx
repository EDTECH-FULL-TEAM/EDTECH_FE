import { AREA, BLANK, Corner, Dot, FLOOR, Ground, Hidden, Measure, NONE, Names, Oval, Path, Poly, RED, Right, SKY, Say, Wedge, dist, eg, foot, full, key, meet, mid, on, out, plain, r, row, rule, shape, t, via } from './kit';

/* Two parallel lines cut by a line at 60 degrees. */
const P1 = [111.5, 42]; const P2 = [78, 100];
const parallels = <><Path d={via([15, 42], [185, 42])} /><Path d={via([15, 100], [185, 100])} /><Path d={via(on(...P2, 32, 240), on(...P1, 30, 60))} strokeWidth="2" /></>;

/* One acute triangle on its circumcircle, for the four centres. */
const O = [100, 76]; const R = 52;
const [A, B, C] = [on(...O, R, 100), on(...O, R, 205), on(...O, R, 335)];
const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
const sides = [dist(B, C), dist(C, A), dist(A, B)];
const I = [0, 1].map((k) => (sides[0] * A[k] + sides[1] * B[k] + sides[2] * C[k]) / (sides[0] + sides[1] + sides[2]));
const H = [A[0] + B[0] + C[0] - 2 * O[0], A[1] + B[1] + C[1] - 2 * O[1]];
const abc = <Names c={O} of={{ A, B, C }} />;
const D = mid(B, C);

/* Circle pictures. */
const K = [100, 70]; const at = (deg, radius = 52) => on(...K, radius, deg);
const crossing = meet(at(160), at(335), at(60), at(235));
const outside = (c, radius, p, deg) => { const turn = (Math.acos(radius / dist(c, p)) * 180) / Math.PI; return on(...c, radius, deg + turn); };
const T0 = [62, 70]; const far = [182, 70];
const [Ta, Tb] = [outside(T0, 40, far, 0), on(62, 70, 40, -(Math.acos(40 / 120) * 180) / Math.PI)];
/* Tangent and secant from one point. */
const S0 = [78, 74]; const S = [186, 112];
const sDeg = (Math.atan2(S0[1] - S[1], S[0] - S0[0]) * 180) / Math.PI;
const St = outside(S0, 46, S, sDeg); const far2 = on(...S0, 46, 178); const near = mid(far2, foot(S0, far2, S), 2);
/* Common tangents. */
const c1 = [52, 72]; const c2 = [150, 72];
const touch = (c, radius, k) => on(...c, radius, (Math.acos(k / 98) * 180) / Math.PI);
const down = ([x, y]) => [x, 144 - y];
const flip = (p, c) => [2 * c[0] - p[0], 2 * c[1] - p[1]];
const [d1, d2] = [touch(c1, 38, 38 - 20), touch(c2, 20, 38 - 20)];
const [e1, e2] = [touch(c1, 34, 34 + 20), flip(touch(c2, 20, 34 + 20), c2)];
const two = (a, b) => <><Oval x={c1[0]} y={c1[1]} rx={a} /><Oval x={c2[0]} y={c2[1]} rx={b} fill={FLOOR} /><Hidden d={via(c1, c2)} /><Dot x={c1[0]} y={c1[1]} /><Dot x={c2[0]} y={c2[1]} /></>;
const gon = (n, radius, start = 90) => Array.from({ length: n }, (_, i) => on(100, 72, radius, start + (360 / n) * i));
const five = gon(5, 56); const six = gon(6, 42, 0);
const tick = (a, b, n) => Array.from({ length: n }, (_, i) => { const m = mid(a, b, 0.5 + (i - (n - 1) / 2) * 0.09); const l = dist(a, b); const v = [(b[1] - a[1]) / l * 5, -(b[0] - a[0]) / l * 5]; return <Path key={i} d={via([m[0] - v[0], m[1] - v[1]], [m[0] + v[0], m[1] + v[1]])} strokeWidth="2" />; });
const tri = (x, k, y = 112) => [[x, y], [x + 40 * k, y], [x + 25 * k, y - 35 * k]];

export const SHAPES = {
  corresponding: shape('Corresponding angles', 'অনুরূপ কোণ',
    <><Wedge at={P1} from={0} to={60} size={22} /><Wedge at={P2} from={0} to={60} size={22} />{parallels}<Say x={146} y={30}>x</Say><Say x={112} y={88}>y</Say></>,
    [rule(r`x = y`)], t('Same corner at both lines.', 'দুই রেখাতেই একই দিকের কোণ।')),
  alternate: shape('Alternate angles', 'একান্তর কোণ',
    <><Wedge at={P1} from={180} to={240} size={22} /><Wedge at={P2} from={0} to={60} size={22} />{parallels}<Say x={78} y={55}>x</Say><Say x={112} y={88}>y</Say></>,
    [rule(r`x = y`)], t('Between the lines, on opposite sides of the crossing line.', 'দুই রেখার মাঝে, ছেদকের দুই পাশে।')),
  cointerior: shape('Co-interior angles', 'একই পাশের অন্তঃস্থ কোণ',
    <><Wedge at={P1} from={240} to={360} size={22} fill={FLOOR} /><Wedge at={P2} from={0} to={60} size={22} />{parallels}<Say x={134} y={64}>x</Say><Say x={112} y={88}>y</Say></>,
    [rule(r`x + y = 180^\circ`), eg(r`120 + 60 = 180`)], t('Between the lines, on the same side.', 'দুই রেখার মাঝে, ছেদকের একই পাশে।')),
  angleSum: shape('Three angles of a triangle', 'ত্রিভুজের তিন কোণ',
    <><Poly p={[[80, 24], [28, 108], [174, 108]]} fill={NONE} /><Corner at={[80, 24]} a={[28, 108]} b={[174, 108]} fill={RED} size={22} /><Corner at={[28, 108]} a={[80, 24]} b={[174, 108]} size={24} /><Corner at={[174, 108]} a={[80, 24]} b={[28, 108]} fill={FLOOR} size={30} /><Names c={[94, 80]} of={{ A: [80, 24], B: [28, 108], C: [174, 108] }} /></>,
    [rule(r`\angle A + \angle B + \angle C = 180^\circ`), eg(r`50 + 60 + 70 = 180`)]),
  exterior: shape('Exterior angle', 'বহিঃকোণ',
    <><Path d={via([24, 108], [186, 108])} /><Poly p={[[72, 26], [24, 108], [124, 108]]} fill={NONE} /><Corner at={[72, 26]} a={[24, 108]} b={[124, 108]} size={22} /><Corner at={[24, 108]} a={[72, 26]} b={[124, 108]} size={22} fill={FLOOR} /><Corner at={[124, 108]} a={[72, 26]} b={[186, 108]} size={22} fill={RED} /><Say x={72} y={12} size={15}>A</Say><Say x={24} y={124} size={15}>B</Say><Say x={124} y={124} size={15}>C</Say><Say x={148} y={80}>x</Say></>,
    [rule(r`x = \angle A + \angle B`), eg(r`110 = 50 + 60`)]),
  threeSides: shape('Can these three sides close?', 'তিন বাহুতে ত্রিভুজ হবে কি?',
    <><Poly p={[[30, 106], [170, 106], [70, 34]]} /><Say x={132} y={60}>a</Say><Say x={38} y={66}>b</Say><Say x={100} y={122}>c</Say></>,
    [rule(r`|a - b| < c < a + b`)], t('Sides 3 and 4: the third side is more than 1 and less than 7.', 'দুই বাহু 3 ও 4 হলে তৃতীয় বাহু 1-এর বেশি, 7-এর কম।')),
  pythagoras: shape('Right angle: squares on the sides', 'সমকোণ: তিন বাহুর উপর বর্গক্ষেত্র',
    <><Poly p={[[40, 53], [84, 53], [84, 97], [40, 97]]} fill={FLOOR} w={2} /><Poly p={[[84, 97], [117, 97], [117, 130], [84, 130]]} fill={SKY} w={2} /><Poly p={[[84, 53], [117, 97], [161, 64], [128, 20]]} w={2} /><Poly p={[[84, 53], [117, 97], [84, 97]]} fill={BLANK} /><Say x={62} y={75}>b²</Say><Say x={100} y={114}>a²</Say><Say x={122} y={58}>c²</Say></>,
    [rule(r`c^2 = a^2 + b^2`), eg(r`5^2 = 3^2 + 4^2 = 25`)], t('c is the side opposite the right angle.', 'c হলো সমকোণের বিপরীত বাহু (অতিভুজ)।')),
  centroid: shape('Centroid G: medians meet', 'ভরকেন্দ্র G: মধ্যমার ছেদবিন্দু',
    <><Poly p={[A, B, C]} fill={NONE} /><Hidden d={via(B, mid(A, C)) + via(C, mid(A, B))} /><path d={via(A, G)} strokeWidth="5" className="stroke-amber-500" /><path d={via(G, D)} strokeWidth="5" className="stroke-emerald-500" /><Dot x={G[0]} y={G[1]} />{abc}<Say x={G[0] + 13} y={G[1] - 9} size={15}>G</Say><Say x={D[0]} y={D[1] + 13} size={15}>D</Say></>,
    [rule(r`AG : GD = 2 : 1`), key('area', 'AG', 'AG'), key('floor', 'GD', 'GD')]),
  incentre: shape('Incentre I: angle bisectors meet', 'অন্তঃকেন্দ্র I: কোণ-সমদ্বিখণ্ডকের ছেদ',
    <><Poly p={[A, B, C]} fill={NONE} /><circle cx={I[0]} cy={I[1]} r={dist(I, foot(I, B, C))} strokeWidth="1.5" className="fill-none stroke-slate-500 dark:stroke-slate-400" /><Corner at={I} a={B} b={C} size={16} /><Path d={via(B, I, C)} strokeWidth="2" /><Dot x={I[0]} y={I[1]} />{abc}<Say x={I[0]} y={I[1] - 12} size={15}>I</Say></>,
    [rule(r`\angle BIC = 90^\circ + \dfrac{A}{2}`, 'area'), eg(r`90 + \dfrac{60}{2} = 120`)]),
  circumcentre: shape('Circumcentre O: centre of the outer circle', 'পরিকেন্দ্র O: বাইরের বৃত্তের কেন্দ্র',
    <><circle cx={O[0]} cy={O[1]} r={R} strokeWidth="1.5" className="fill-none stroke-slate-500 dark:stroke-slate-400" /><Poly p={[A, B, C]} fill={NONE} /><Corner at={O} a={B} b={C} size={16} /><Path d={via(B, O, C)} strokeWidth="2" /><Dot x={O[0]} y={O[1]} />{abc}<Say x={O[0] + 2} y={O[1] - 12} size={15}>O</Say></>,
    [rule(r`\angle BOC = 2A`, 'area'), eg(r`2 \times 60 = 120`)], t('In an acute triangle.', 'সূক্ষ্মকোণী ত্রিভুজে।')),
  orthocentre: shape('Orthocentre H: heights meet', 'লম্ববিন্দু H: উচ্চতার ছেদবিন্দু',
    <><Poly p={[A, B, C]} fill={NONE} /><Hidden d={via(A, foot(A, B, C)) + via(B, foot(B, A, C)) + via(C, foot(C, A, B))} /><Right at={foot(A, B, C)} a={A} b={C} s={7} /><Corner at={H} a={B} b={C} size={14} /><Path d={via(B, H, C)} strokeWidth="2" /><Dot x={H[0]} y={H[1]} />{abc}<Say x={H[0] + 13} y={H[1] - 10} size={15}>H</Say></>,
    [rule(r`\angle BHC = 180^\circ - A`, 'area'), eg(r`180 - 60 = 120`)], t('In an acute triangle.', 'সূক্ষ্মকোণী ত্রিভুজে।')),
  similar: shape('Similar triangles: same shape', 'সদৃশ ত্রিভুজ: একই আকার, মাপ আলাদা',
    <><Poly p={tri(22, 1)} /><Poly p={tri(88, 2)} /><Hidden d={via([108 + 5, 77], [153, 77], [128, 112], [113, 77])} /><Say x={42} y={127}>a₁</Say><Say x={128} y={127}>a₂</Say></>,
    [rule(r`\dfrac{a_1}{a_2} = \dfrac{b_1}{b_2} = \dfrac{c_1}{c_2}`), row(t('Ratio of areas', 'ক্ষেত্রফলের অনুপাত'), r`\left(\dfrac{a_1}{a_2}\right)^2`)], t('Here the sides are 1 : 2, so the areas are 1 : 4. Count the small triangles.', 'এখানে বাহু 1 : 2, তাই ক্ষেত্রফল 1 : 4। ছোট ত্রিভুজগুলো গুনে দেখো।')),
  similarInside: shape('DE parallel to BC', 'DE, BC-এর সমান্তরাল',
    <><Poly p={[[86, 20], [28, 112], [174, 112]]} fill={FLOOR} /><Poly p={[[86, 20], [57, 66], [130, 66]]} /><Say x={86} y={9} size={15}>A</Say><Say x={18} y={116} size={15}>B</Say><Say x={185} y={116} size={15}>C</Say><Say x={46} y={62} size={15}>D</Say><Say x={142} y={62} size={15}>E</Say></>,
    [rule(r`\dfrac{AD}{AB} = \dfrac{AE}{AC} = \dfrac{DE}{BC}`), full(t('Areas', 'ক্ষেত্রফল'), r`\dfrac{\triangle ADE}{\triangle ABC} = \left(\dfrac{DE}{BC}\right)^2`)]),
  congruent: shape('Congruent: they fit exactly', 'সর্বসম: একটার উপর অন্যটা হুবহু বসে',
    <>{[14, 108].map((x) => { const p = [[x, 108], [x + 78, 108], [x + 28, 42]]; return <g key={x}><Poly p={p} />{tick(p[0], p[1], 1)}{tick(p[1], p[2], 2)}{tick(p[2], p[0], 3)}</g>; })}</>,
    [full(t('Tests', 'পরীক্ষা'), r`\text{SSS, SAS, ASA, AAS, RHS}`)], t('S = side, A = angle, R = right angle, H = hypotenuse. Equal marks show equal sides.', 'S = বাহু, A = কোণ, R = সমকোণ, H = অতিভুজ। সমান দাগ মানে সমান বাহু।')),
  chord: shape('Chord and its distance from the centre', 'জ্যা ও কেন্দ্র থেকে তার দূরত্ব',
    <><Oval x={100} y={66} rx={55} /><Path d={via([56, 99], [144, 99])} /><Measure d={via([100, 66], [100, 99])} /><Path d={via([100, 66], [144, 99])} strokeWidth="2" /><Right at={[100, 99]} a={[100, 66]} b={[144, 99]} /><Dot x={100} y={66} /><Say x={90} y={82}>d</Say><Say x={130} y={76}>r</Say><Say x={122} y={110} size={14}>c/2</Say></>,
    [rule(r`r^2 = d^2 + \left(\dfrac{c}{2}\right)^2`), eg(r`5^2 = 3^2 + \left(\dfrac{8}{2}\right)^2`)], t('The perpendicular from the centre cuts the chord into two equal parts.', 'কেন্দ্র থেকে টানা লম্ব জ্যাকে সমান দুভাগ করে।')),
  crossChords: shape('Two chords crossing at P', 'দুটি জ্যা P বিন্দুতে ছেদ করেছে',
    <><Oval x={K[0]} y={K[1]} rx={52} /><Path d={via(at(160), at(335))} /><Path d={via(at(60), at(235))} /><Dot x={crossing[0]} y={crossing[1]} /><Names c={K} of={{ A: at(160), B: at(335), C: at(60), D: at(235) }} /><Say x={crossing[0] + 1} y={crossing[1] - 14} size={15}>P</Say></>,
    [rule(r`PA \times PB = PC \times PD`), eg(r`3 \times 8 = 4 \times 6`)]),
  centreAngle: shape('Angle at the centre and on the circle', 'কেন্দ্রস্থ কোণ ও পরিধিস্থ কোণ',
    <><Oval x={K[0]} y={K[1]} rx={52} fill={NONE} /><Corner at={at(100)} a={at(215)} b={at(325)} fill={FLOOR} size={24} /><Corner at={K} a={at(215)} b={at(325)} size={18} /><Path d={via(at(215), at(100), at(325))} strokeWidth="2" /><Path d={via(at(215), K, at(325))} strokeWidth="2" /><Names c={K} of={{ A: at(215), B: at(325), C: at(100) }} d={11} /><Say x={100} y={57} size={15}>O</Say></>,
    [rule(r`\angle AOB = 2\angle ACB`), eg(r`110 = 2 \times 55`)], t('Both stand on the same arc AB.', 'দুটো কোণই একই চাপ AB-এর উপর দাঁড়িয়ে।')),
  semicircleAngle: shape('Angle in a semicircle', 'অর্ধবৃত্তস্থ কোণ',
    <><Oval x={K[0]} y={K[1]} rx={52} fill={NONE} /><Poly p={[at(180), at(0), at(62)]} /><Right at={at(62)} a={at(180)} b={at(0)} s={12} /><Dot x={100} y={70} /><Names c={K} of={{ A: at(180), B: at(0), C: at(62) }} /></>,
    [rule(r`\angle ACB = 90^\circ`)], t('AB is a diameter.', 'AB হলো ব্যাস।')),
  cyclic: shape('Cyclic quadrilateral', 'বৃত্তস্থ চতুর্ভুজ',
    <><Oval x={K[0]} y={K[1]} rx={52} fill={NONE} /><Corner at={at(130)} a={at(20)} b={at(215)} size={20} /><Corner at={at(310)} a={at(20)} b={at(215)} size={20} fill={FLOOR} /><Poly p={[at(130), at(215), at(310), at(20)]} fill={NONE} /><Names c={K} of={{ A: at(130), B: at(215), C: at(310), D: at(20) }} d={11} /></>,
    [rule(r`\angle A + \angle C = 180^\circ`), rule(r`\angle B + \angle D = 180^\circ`)], t('All four corners are on the circle.', 'চারটি শীর্ষবিন্দুই বৃত্তের উপর।')),
  twoTangents: shape('Two tangents from one point', 'এক বিন্দু থেকে দুটি স্পর্শক',
    <><Oval x={T0[0]} y={T0[1]} rx={40} /><Path d={via(Ta, far, Tb)} /><Hidden d={via(Ta, T0, Tb)} /><Right at={Ta} a={T0} b={far} /><Right at={Tb} a={T0} b={far} /><Dot x={T0[0]} y={T0[1]} /><Say x={52} y={70} size={15}>O</Say><Say x={190} y={56} size={15}>P</Say><Say x={Ta[0] + 4} y={Ta[1] - 13} size={15}>A</Say><Say x={Tb[0] + 4} y={Tb[1] + 14} size={15}>B</Say></>,
    [rule(r`PA = PB`), rule(r`\angle APB + \angle AOB = 180^\circ`)], t('A radius meets the tangent at a right angle.', 'স্পর্শবিন্দুতে ব্যাসার্ধ আর স্পর্শক সমকোণে থাকে।')),
  tangentLength: shape('Length of a tangent', 'স্পর্শকের দৈর্ঘ্য',
    <><Oval x={T0[0]} y={T0[1]} rx={40} /><Path d={via(Ta, far)} /><Path d={via(T0, Ta)} strokeWidth="2" /><Measure d={via(T0, far)} /><Right at={Ta} a={T0} b={far} /><Dot x={T0[0]} y={T0[1]} /><Say x={58} y={84} size={15}>O</Say><Say x={188} y={84} size={15}>P</Say><Say x={Ta[0] + 4} y={Ta[1] - 13} size={15}>T</Say><Say x={60} y={49}>r</Say></>,
    [rule(r`PT = \sqrt{OP^2 - r^2}`), eg(r`\sqrt{13^2 - 5^2} = 12`)]),
  tangentSecant: shape('Tangent and a cutting line', 'স্পর্শক ও ছেদক রেখা',
    <><Oval x={S0[0]} y={S0[1]} rx={46} /><Path d={via(S, St)} /><Path d={via(S, far2)} strokeWidth="2" /><Dot x={near[0]} y={near[1]} /><Dot x={far2[0]} y={far2[1]} /><Say x={190} y={98} size={15}>P</Say><Say x={St[0] + 4} y={St[1] - 13} size={15}>T</Say><Say x={near[0] + 10} y={near[1] + 15} size={15}>A</Say><Say x={far2[0] - 11} y={far2[1]} size={15}>B</Say></>,
    [rule(r`PT^2 = PA \times PB`), eg(r`6^2 = 4 \times 9`)]),
  directTangent: shape('Direct common tangent', 'সরল সাধারণ স্পর্শক',
    <>{two(38, 20)}<Path d={via(d1, d2)} /><Path d={via(down(d1), down(d2))} /><Hidden d={via(c1, d1) + via(c2, d2)} /><Say x={104} y={84}>d</Say><Say x={46} y={52} size={15}>R</Say><Say x={146} y={60} size={14}>r</Say><Say x={110} y={30}>L</Say></>,
    [rule(r`L = \sqrt{d^2 - (R - r)^2}`), eg(r`\sqrt{13^2 - (8 - 3)^2} = 12`)]),
  transverseTangent: shape('Transverse common tangent', 'তির্যক সাধারণ স্পর্শক',
    <>{two(34, 20)}<Path d={via(e1, e2)} /><Path d={via(down(e1), down(e2))} strokeWidth="1.5" /><Hidden d={via(c1, e1) + via(c2, e2)} /><Say x={101} y={102}>d</Say><Say x={54} y={52} size={15}>R</Say><Say x={148} y={84} size={14}>r</Say><Say x={98} y={42}>L</Say></>,
    [rule(r`L = \sqrt{d^2 - (R + r)^2}`), eg(r`\sqrt{13^2 - (3 + 2)^2} = 12`)], t('d = distance between the two centres (dashed).', 'd = দুই কেন্দ্রের দূরত্ব (কাটা দাগ)।')),
  polygonSum: shape('Cut a polygon into triangles', 'বহুভুজকে ত্রিভুজে ভাগ করো',
    <><Poly p={[five[0], five[1], five[2]]} /><Poly p={[five[0], five[2], five[3]]} fill={FLOOR} /><Poly p={[five[0], five[3], five[4]]} fill={RED} /></>,
    [full(t('Sum of angles', 'কোণের যোগফল'), r`(n - 2) \times 180^\circ`), eg(r`(5 - 2) \times 180 = 540`)], t('5 sides make 3 triangles.', '5 বাহুতে 3টি ত্রিভুজ।')),
  polygonExterior: shape('Exterior angles of a regular polygon', 'সুষম বহুভুজের বহিঃকোণ',
    <>{six.map((p, i) => { const q = six[(i + 1) % 6]; const e = out(q, p, 22); return <g key={i}><Corner at={q} a={e} b={six[(i + 2) % 6]} size={15} /><Path d={via(q, e)} strokeWidth="1.5" /></g>; })}<Poly p={six} fill={NONE} /></>,
    [full(t('Each one', 'প্রতিটি'), r`\dfrac{360^\circ}{n}`, 'area'), full(t('Inside angle', 'অন্তঃকোণ'), r`180^\circ - \dfrac{360^\circ}{n}`), eg(r`\dfrac{360}{6} = 60`)]),
  diagonals: shape('Diagonals of a polygon', 'বহুভুজের কর্ণ',
    <><Poly p={five} />{[0, 1, 2, 3, 4].map((i) => <Measure key={i} d={via(five[i], five[(i + 2) % 5])} />)}</>,
    [full(t('Number', 'সংখ্যা'), r`\dfrac{n(n - 3)}{2}`), eg(r`\dfrac{5 \times (5 - 3)}{2} = 5`)]),
  neighbourAngles: shape('Neighbouring angles of a parallelogram', 'সামান্তরিকের পাশাপাশি দুই কোণ',
    <><Poly p={[[28, 106], [138, 106], [172, 34], [62, 34]]} fill={NONE} /><Corner at={[28, 106]} a={[138, 106]} b={[62, 34]} size={24} /><Corner at={[138, 106]} a={[28, 106]} b={[172, 34]} size={20} fill={FLOOR} /><Say x={62} y={92}>x</Say><Say x={122} y={82}>y</Say></>,
    [rule(r`x + y = 180^\circ`)], t('Opposite angles are equal.', 'বিপরীত কোণ দুটি সমান।')),
  midLine: shape('Trapezium: line joining the middles', 'ট্রাপিজিয়াম: মাঝবিন্দু জোড়া রেখা',
    <><Poly p={[[24, 110], [176, 110], [138, 34], [66, 34]]} /><Measure d={via([45, 72], [157, 72])} /><Say x={102} y={18}>a</Say><Say x={100} y={126}>b</Say><Say x={101} y={60}>m</Say></>,
    [rule(r`m = \dfrac{a + b}{2}`), eg(r`\dfrac{6 + 10}{2} = 8`)]),

  /* ---- trigonometry ---- */
  ratios: shape('sin, cos, tan', 'sin, cos, tan',
    <><Triangle /><Say x={40} y={62}>H</Say></>,
    plain(r`\sin\theta = \dfrac{P}{H}`, r`\cos\theta = \dfrac{B}{H}`, r`\tan\theta = \dfrac{P}{B}`),
    t('P = side opposite θ, B = side beside θ, H = longest side.', 'P = θ-এর বিপরীত বাহু (লম্ব), B = θ-এর পাশের বাহু (ভূমি), H = অতিভুজ।')),
  ratiosFlipped: shape('Upside down: cosec, sec, cot', 'উল্টে দিলে: cosec, sec, cot',
    <><Triangle /><Say x={40} y={62}>H</Say></>,
    plain(r`\csc\theta = \dfrac{H}{P} = \dfrac{1}{\sin\theta}`, r`\sec\theta = \dfrac{H}{B} = \dfrac{1}{\cos\theta}`, r`\cot\theta = \dfrac{B}{P} = \dfrac{1}{\tan\theta}`)),
  angle3060: shape('Triangle of 30° and 60°', '30° ও 60°-এর ত্রিভুজ',
    <><Poly p={[[56, 112], [110, 112], [110, 18.5]]} fill={NONE} /><Wedge at={[56, 112]} from={0} to={60} size={20} /><Wedge at={[110, 18.5]} from={240} to={270} size={26} fill={FLOOR} /><Right at={[110, 112]} a={[56, 112]} b={[110, 18.5]} /><Say x={84} y={128}>1</Say><Say x={127} y={68}>√3</Say><Say x={70} y={60}>2</Say><Say x={35} y={102} size={14}>60°</Say><Say x={128} y={24} size={14}>30°</Say></>,
    plain(r`\sin 30^\circ = \dfrac{1}{2},\ \sin 60^\circ = \dfrac{\sqrt3}{2}`, r`\cos 30^\circ = \dfrac{\sqrt3}{2},\ \cos 60^\circ = \dfrac{1}{2}`, r`\tan 30^\circ = \dfrac{1}{\sqrt3},\ \tan 60^\circ = \sqrt3`)),
  angle45: shape('Triangle of 45°', '45°-এর ত্রিভুজ',
    <><Poly p={[[56, 112], [142, 112], [142, 26]]} fill={NONE} /><Wedge at={[56, 112]} from={0} to={45} size={24} /><Wedge at={[142, 26]} from={225} to={270} size={24} /><Right at={[142, 112]} a={[56, 112]} b={[142, 26]} /><Say x={99} y={128}>1</Say><Say x={155} y={70}>1</Say><Say x={84} y={60}>√2</Say><Say x={36} y={102} size={14}>45°</Say></>,
    plain(r`\sin 45^\circ = \cos 45^\circ = \dfrac{1}{\sqrt2}`, r`\tan 45^\circ = 1`)),
  sineRise: shape('From 0° to 90°, sin grows', '0° থেকে 90°: sin বাড়ে, cos কমে',
    <><Path d={`${via([40, 118], [140, 118])}A100 100 0 0 0 40 18Z`} fill={AREA} strokeWidth="2" />{[30, 45, 60].map((d) => { const p = on(40, 118, 100, d); return <g key={d}><Path d={via([40, 118], p)} strokeWidth="1.5" /><Measure d={via(p, [p[0], 118])} /><Say x={p[0] + 14} y={p[1] - 4} size={13}>{d}°</Say></g>; })}<Say x={155} y={116} size={13}>0°</Say><Say x={24} y={18} size={13}>90°</Say></>,
    plain(r`\sin 0^\circ = 0,\ \ \sin 90^\circ = 1`, r`\cos 0^\circ = 1,\ \ \cos 90^\circ = 0`, r`\tan 0^\circ = 0`), t('Dashed heights are sin, when the slanting line is 1. tan 90° has no value.', 'হেলানো রেখা 1 হলে কাটা দাগের উচ্চতাই sin। tan 90°-এর কোনো মান নেই।')),
  radian: shape('Half a circle is π radian', 'অর্ধবৃত্ত মানে π রেডিয়ান',
    <><Path d="M36 104A64 64 0 0 1 164 104Z" fill={AREA} /><Wedge at={[100, 104]} from={0} to={60} size={64} fill={FLOOR} /><Dot x={100} y={104} /><Say x={70} y={76} size={15}>180°</Say><Say x={134} y={82} size={15}>60°</Say><Say x={34} y={62}>π</Say><Say x={170} y={62} size={15}>π/3</Say></>,
    [rule(r`180^\circ = \pi \ «radian|রেডিয়ান»`), full(t('Degree to radian', 'ডিগ্রি থেকে রেডিয়ান'), r`\times \dfrac{\pi}{180}`), full(t('Radian to degree', 'রেডিয়ান থেকে ডিগ্রি'), r`\times \dfrac{180}{\pi}`)]),
  hypOne: shape('Longest side 1', 'অতিভুজ 1 হলে',
    <><Triangle p="sin θ" b="cos θ" /><Say x={76} y={56}>1</Say></>,
    [rule(r`\sin^2\theta + \cos^2\theta = 1`), eg(r`0.6^2 + 0.8^2 = 1`)]),
  baseOne: shape('Base 1', 'ভূমি 1 হলে',
    <><Triangle p="tan θ" b="1" /><Say x={68} y={54} size={15}>sec θ</Say></>,
    [rule(r`1 + \tan^2\theta = \sec^2\theta`), rule(r`\sec^2\theta - \tan^2\theta = 1`)]),
  heightOne: shape('Height 1', 'লম্ব 1 হলে',
    <><Triangle p="1" b="cot θ" /><Say x={64} y={54} size={15}>cosec θ</Say></>,
    [rule(r`1 + \cot^2\theta = \csc^2\theta`), rule(r`\csc^2\theta - \cot^2\theta = 1`)]),
  complement: shape('Two angles that add to 90°', 'যোগফল 90° এমন দুই কোণ',
    <><Poly p={[[34, 108], [150, 108], [150, 28]]} fill={NONE} /><Corner at={[34, 108]} a={[150, 108]} b={[150, 28]} size={32} /><Corner at={[150, 28]} a={[34, 108]} b={[150, 108]} size={24} fill={FLOOR} /><Right at={[150, 108]} a={[34, 108]} b={[150, 28]} /><Say x={82} y={96}>θ</Say><Say x={128} y={14} size={14}>90° − θ</Say></>,
    plain(r`\sin(90^\circ - \theta) = \cos\theta`, r`\tan(90^\circ - \theta) = \cot\theta`, r`\sec(90^\circ - \theta) = \csc\theta`), t('What is opposite for one angle is beside for the other.', 'এক কোণের লম্বই অন্য কোণের ভূমি।')),
  tower: shape('Height from a distance', 'দূর থেকে উচ্চতা মাপা',
    <><Ground /><Poly p={[[142, 116], [142, 30], [160, 30], [160, 116]]} /><Measure d={via([30, 116], [142, 30])} /><Corner at={[30, 116]} a={[142, 116]} b={[142, 30]} size={28} fill={FLOOR} /><Path d={via([30, 116], [142, 116])} /><Say x={70} y={104}>θ</Say><Say x={88} y={131}>d</Say><Say x={176} y={74}>h</Say></>,
    [rule(r`h = d \times \tan\theta`)], t('Angle 45° gives h = d.', 'কোণ 45° হলে h = d।')),
  twoAngles: shape('Two angles, one tower', 'এক মিনার, দুই কোণ',
    <><Ground /><Poly p={[[146, 116], [146, 30], [162, 30], [162, 116]]} /><Measure d={via([20, 116], [146, 30]) + via([90, 116], [146, 30])} /><Corner at={[20, 116]} a={[146, 116]} b={[146, 30]} size={26} fill={FLOOR} /><Corner at={[90, 116]} a={[146, 116]} b={[146, 30]} size={18} /><Path d={via([20, 116], [146, 116])} /><Say x={58} y={104}>α</Say><Say x={116} y={102}>β</Say><Say x={55} y={131}>x</Say><Say x={177} y={74}>h</Say></>,
    [full(t('Same side', 'একই পাশে'), r`x = h(\cot\alpha - \cot\beta)`), full(t('Opposite sides', 'দুই পাশে'), r`x = h(\cot\alpha + \cot\beta)`)], t('x = distance between the two points on the ground.', 'x = মাটিতে দুই বিন্দুর দূরত্ব।')),
  shadow: shape('Shadow', 'ছায়া',
    <><Ground /><Path d={via([140, 116], [140, 40])} strokeWidth="5" /><circle cx="184" cy="14" r="9" className="fill-amber-400" /><Measure d={via([31, 116], [174, 17])} /><path d="M31 116H140" strokeWidth="5" className="stroke-slate-500 dark:stroke-slate-300" /><Corner at={[31, 116]} a={[140, 116]} b={[140, 40]} size={26} fill={FLOOR} /><Say x={68} y={104}>θ</Say><Say x={86} y={131}>s</Say><Say x={154} y={80}>h</Say></>,
    [rule(r`\tan\theta = \dfrac{h}{s}`)], t('h = height, s = length of the shadow. The lower the sun, the longer the shadow.', 'h = উচ্চতা, s = ছায়ার দৈর্ঘ্য। সূর্য যত নিচে, ছায়া তত লম্বা।')),
  ladder: shape('Ladder against a wall', 'দেয়ালে হেলানো মই',
    <><Ground /><path d="M138 116V14" strokeWidth="7" className="stroke-slate-400" /><Path d={via([78, 116], [134, 24])} strokeWidth="4" /><Corner at={[78, 116]} a={[134, 116]} b={[134, 24]} size={20} fill={FLOOR} /><Say x={106} y={102}>θ</Say><Say x={92} y={62}>L</Say><Say x={106} y={131}>b</Say><Say x={154} y={70}>h</Say></>,
    [rule(r`\sin\theta = \dfrac{h}{L}`), rule(r`\cos\theta = \dfrac{b}{L}`)], t('The ladder L is the longest side.', 'মই L হলো অতিভুজ।')),
};

/** The right-angled triangle with θ at the left; p and b are the words at its two short sides. */
function Triangle({ p, b }) {
  const small = p ? 15 : 17;
  return <><Poly p={[[34, 106], [142, 106], [142, 25]]} fill={NONE} /><Corner at={[34, 106]} a={[142, 106]} b={[142, 25]} size={30} /><Right at={[142, 106]} a={[34, 106]} b={[142, 25]} /><Say x={78} y={95}>θ</Say><Say x={p ? 166 : 156} y={66} size={small}>{p ?? 'P'}</Say><Say x={88} y={123} size={small}>{b ?? 'B'}</Say></>;
}
