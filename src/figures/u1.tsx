import { A, Beaker, Burette, C, Flask, Glass, L, Magnet, Meter, Num, Stand, Stirrer, T, Tag, VFlask, dn, fig, plot, up, type Col, type Fig } from './kit'

const T05 = Math.LN2, X: [number, number] = [0, 4.8]
/** زمن نصف التفاعل: ناتج أو متفاعل، من y0 إلى yf */
const half = (y0: number, yf: number, l0: string, lm: string, lf: string, cut?: boolean): Fig => { const f = (x: number) => yf + (y0 - yf) * dn(x), m = (y0 + yf) / 2; return plot({ x: 't', y: 'y', X, h: 186, c: [{ f, r: cut ? [0, 1.5] : X }], as: cut ? [] : yf > 0.02 ? [[yf]] : [], pr: [[T05, m]], ym: [...(l0 ? [[y0, l0]] as [number, string][] : []), [m, lm, 'o'], ...(lf ? [[yf, lf]] as [number, string][] : [])], xm: [[T05, 't_{1/2}', 'o']], tx: cut ? [[1.9, 0.72, 'y_f غير مقروءة على البيان'], [1.9, 0.56, 'نحسبها من جدول التقدم']] : [] }) }
/** السرعات: قاطع للمتوسطة، مماس للحظية والحجمية */
const rate = (kind: 'avg' | 'tan', dir: 1 | -1, y: string, s: string): Fig => {
  const f = dir > 0 ? up : (x: number) => 0.12 + 0.88 * dn(x), df = (x: number) => (dir > 0 ? dn(x) : -0.88 * dn(x)), [a, b] = kind === 'avg' ? [0.45, 1.9] : [0.35, 1.75], q = 0.95, g = kind === 'avg' ? f : (x: number) => f(q) + df(q) * (x - q), k = (g(b) - g(a)) / (b - a), ext = 0.42
  return plot({ x: 't', y, X, h: 190, c: [{ f }], ln: [[a - ext, g(a) - k * ext, b + ext * 1.6, g(b) + k * ext * 1.6, 'o']], pr: [[a, g(a), 'o'], [b, g(b), 'o']], xm: [[a, 't_1'], [b, 't_2'], ...(kind === 'tan' ? [[q, 't', 'b']] as [number, string, Col][] : [])], ym: [[g(a), s + '_1'], [g(b), s + '_2']], dots: kind === 'tan' ? [[q, f(q), 'b']] : [], tx: [[3, dir > 0 ? 0.42 : 0.86, kind === 'avg' ? 'القاطع' : 'المماس', 's', 'o']] })
}
const factor = (ks: number[], ns: string[], cs: Col[] = ['r', 'o', 'b']): Fig => plot({ x: 't', y: 'x', X: [0, 5], h: 180, c: ks.map((k, i) => ({ f: (x: number) => 1 - Math.exp(-k * x), c: cs[i] })), as: [[1]], ym: [[1, 'x_{max}']], tx: ns.map((n, i) => [2.7, 0.62 - i * 0.17, '― ' + n, 's', cs[i]]) })

/** تركيب السحاحة والحامل والخلاط؛ extra للمسبار */
export const titration = (extra?: React.ReactNode, tags: [number, number, [number, number], string][] = [], h = 236, colour: Col = 'o') => <>
  <Stand x={52} y0={10} y1={h - 8} arms={[[56, 112], [92, 112]]} /><Burette x={118} y={14} h={92} />
  <Beaker x={118} y={h - 32} w={62} h={54} lv={0.55} c={colour} /><Magnet x={118} y={h - 33} /><Stirrer x={118} y={h - 32} w={84} />{extra}
  {tags.map(([x, y, to, s], i) => <Tag key={i} x={x} y={y} to={to} s={s} />)}
</>
const mol = (x: number, y: number, c: Col, l: string, r = 13) => <g key={l + x + y}><circle cx={x} cy={y} r={r} fill={C[c]} /><g className="nh"><T x={x} y={y + 4.5} s={l} z={12} c="bg" b nh /></g></g>
const step = (n: number, x: number, y: number) => <Num key={n} n={n} x={x} y={y} />
const pip = (x: number, y: number, c: Col, lv = 0.5) => <g><ellipse cx={x} cy={y - 34} rx="6" ry="8" fill={C.r} /><Glass d={`M${x - 1.6} ${y - 26}v10q-3.6 3 -3.6 8v8q0 5 3.6 8v14h3.2v-14q3.6 -3 3.6 -8v-8q0 -5 -3.6 -8v-10`} />{lv > 0 && <rect x={x - 3.8} y={y - 4} width="7.6" height="11" fill={C[c]} opacity=".7" />}</g>
const bottle = (x: number, y: number, s: string) => <g transform={`rotate(-38 ${x} ${y})`}><rect x={x - 11} y={y - 14} width="22" height="30" rx="4" fill={C.w} opacity=".5" /><Glass d={`M${x - 11} ${y - 14}h22v26q0 4 -4 4h-14q-4 0 -4 -4zM${x} ${y - 14}v-7h-15l-3 5`} /><T x={x} y={y + 5} s={s} z={9} /></g>

export const U1: Record<string, Fig> = {
  'redox-transfer': fig(168, () => <>
    <rect x="10" y="22" width="300" height="50" rx="10" fill={C.o} opacity=".14" /><rect x="10" y="102" width="300" height="50" rx="10" fill={C.b} opacity=".14" />
    <T x={60} y={53} s="Red_1" z={17} b /><A p={[92, 47, 226, 47]} c="o" /><T x={258} y={53} s="Ox_1" z={17} b /><T x={159} y={39} s="أكسدة: فقدان إلكترونات" z={12} c="o" />
    <T x={60} y={133} s="Ox_2" z={17} b /><A p={[92, 127, 226, 127]} c="b" /><T x={258} y={133} s="Red_2" z={17} b /><T x={159} y={145} s="إرجاع: اكتساب إلكترونات" z={12} c="b" />
    <path d="M140 50q-22 36 0 70" stroke={C.ink} strokeWidth="2" fill="none" strokeDasharray="4 4" /><A p={[136, 112, 141, 122]} n={9} /><T x={150} y={92} s="n e^−" z={15} a="s" b />
  </>),
  'eq-beakers': fig(182, () => <>
    {([[58, 'قبل التكافؤ', 'المحلول المعايَر\nبزيادة', 'o', 0.6], [160, 'عند التكافؤ', 'اختفى المتفاعلان\nوتغير اللون', 'w', 0.25], [262, 'بعد التكافؤ', 'المحلول المعايِر\nبزيادة', 'b', 0.45]] as const).map(([x, t, d, c, o]) => <g key={x}><T x={x} y={16} s={t} b z={13} /><Glass d={`M${x - 3} 26v20l1.5 5h3l1.5 -5v-20`} /><path d={`M${x} 56q3.4 5 0 7q-3.4 -2 0 -7`} fill={C.b} /><Beaker x={x} y={128} w={64} h={52} lv={0.62} c={c} o={o} /><T x={x} y={148} s={d} z={11.5} c="mut" /></g>)}
    <A p={[100, 104, 118, 104]} c="mut" /><A p={[202, 104, 220, 104]} c="mut" />
  </>),
  'half-x': plot({ x: 't', y: 'x (mol)', X, c: [{ f: up }], as: [[1]], pr: [[T05, 0.5]], ym: [[1, 'x_{max}'], [0.5, 'x_{max}/2', 'o']], xm: [[T05, 't_{1/2}', 'o']] }),
  'half-p0': half(0, 1, '', 'y_f/2', 'y_f'), 'half-p1': half(0.24, 1, 'y_0', '(y_0+y_f)/2', 'y_f'), 'half-p2': half(0.14, 1, 'y_0', 'y(t_{1/2})', '', true),
  'half-r0': half(1, 0, 'y_0', 'y_0/2', ''), 'half-r1': half(1, 0.28, 'y_0', '(y_0+y_f)/2', 'y_f'), 'half-r2': half(1, 0.12, 'y_0', 'y(t_{1/2})', '', true),
  'speed-three': plot({ x: 't', y: 'x', X: [0, 5], h: 186, as: [[1]], ym: [[1, 'x_{max}']], c: [{ f: (x) => 1 - Math.exp(-14 * x), c: 'r' }, { f: (x) => 1 - Math.exp(-1.1 * x), c: 'b' }, { f: (x) => 0.022 * x, c: 'g' }], tx: [[0.35, 0.9, 'سريع', 's', 'r'], [1.5, 0.64, 'بطيء', 's', 'b'], [2.2, 0.17, 'بطيء جدا', 's', 'g']] }),
  'rate-avg-x': rate('avg', 1, 'x (mol)', 'x'), 'rate-avg-p': rate('avg', 1, 'n (mol)', 'n'), 'rate-avg-r': rate('avg', -1, 'n (mol)', 'n'),
  'rate-inst-x': rate('tan', 1, 'x (mol)', 'x'), 'rate-inst-p': rate('tan', 1, 'n (mol)', 'n'), 'rate-inst-r': rate('tan', -1, 'n (mol)', 'n'),
  'rate-vol-x': rate('tan', 1, 'x (mol)', 'x'), 'rate-vol-p': rate('tan', 1, '[C] (mol/L)', 'C'), 'rate-vol-r': rate('tan', -1, '[A] (mol/L)', 'C'),
  'track-tree': fig(196, () => { const box = (x: number, y: number, w: number, s: string, c: Col) => <g key={s}><rect x={x - w / 2} y={y} width={w} height="30" rx="8" fill={C[c]} opacity=".18" /><T x={x} y={y + 19.5} s={s} z={11.5} b /></g>; return <>
    {['M160 38V49M48 49H204M204 49V60M48 49V60M204 90V101M104 101H290M290 101V112M228 101V112M166 101V112M104 101V112M48 90V112'].map((d) => <L key={d} d={d} c="mut" w={1.4} />)}
    {box(160, 8, 170, 'طرق المتابعة الزمنية', 'p')}{box(204, 60, 120, 'طرق فيزيائية', 'b')}{box(48, 60, 92, 'طريقة كيميائية', 'o')}
    {box(290, 112, 56, 'الناقلية', 'b')}{box(228, 112, 58, 'حجم غاز', 'b')}{box(166, 112, 58, 'ضغط غاز', 'b')}{box(104, 112, 44, 'pH', 'b')}{box(42, 112, 72, 'معايرة لونية', 'o')}
    {([[290, 'وسط\nشاردي'], [197, 'النوع المتتبَّع\nغاز'], [104, 'وجود\nH_3O^+'], [42, 'نوع ملون']] as const).map(([x, s]) => <T key={x} x={x} y={162} s={s} z={11.5} c="mut" />)}</> }),
  'fac-temp': factor([2.6, 0.9], ['θ_2', 'θ_1 < θ_2']), 'fac-conc': factor([3, 1.4, 0.65], ['C_3', 'C_2', 'C_1 < C_2 < C_3']), 'fac-cat': factor([2.6, 0.8], ['بوسيط', 'دون وسيط']), 'fac-surf': factor([2.6, 0.85], ['مسحوق S_2', 'قطعة S_1 < S_2']),
  collision: fig(170, () => <>
    <T x={80} y={18} s="اصطدام غير فعال" b /><T x={240} y={18} s="اصطدام فعال" b /><L d="M160 10V160" c="line" />
    {mol(26, 52, 'b', 'A')}{mol(134, 52, 'o', 'B')}<A p={[44, 56, 64, 70]} c="b" /><A p={[116, 56, 96, 70]} c="o" />{mol(67, 86, 'b', 'A')}{mol(93, 86, 'o', 'B')}<A p={[58, 102, 38, 122]} c="b" /><A p={[102, 102, 122, 122]} c="o" /><T x={80} y={152} s="يتباعد الفردان دون تفاعل" z={12} c="mut" />
    {mol(186, 52, 'b', 'A')}{mol(294, 52, 'o', 'B')}<A p={[204, 56, 222, 70]} c="b" /><A p={[276, 56, 258, 70]} c="o" />{mol(228, 88, 'b', 'A', 15)}{mol(252, 88, 'o', 'B', 15)}{Array.from({ length: 8 }, (_, i) => { const t = (i * Math.PI) / 4 + 0.4; return <L key={i} d={`M${240 + 34 * Math.cos(t)} ${88 + 24 * Math.sin(t)}L${240 + 44 * Math.cos(t)} ${88 + 32 * Math.sin(t)}`} c="r" w={2} /> })}<T x={240} y={152} s="تتشكل النواتج" z={12} c="mut" />
  </>),
  'setup-colour': fig(236, () => titration(undefined, [[170, 34, [124, 38], 'سحاحة مدرجة'], [170, 66, [122, 70], 'المحلول المعايِر'], [170, 98, [55, 118], 'الحامل'], [170, 158, [148, 160], 'بيشر'], [170, 180, [138, 186], 'المحلول المعايَر + ماء وجليد'], [170, 202, [126, 200], 'قضيب مغناطيسي'], [170, 224, [156, 214], 'خلاط مغناطيسي']])),
  'setup-cond': fig(214, () => <>
    <Stand x={40} y0={30} y1={200} arms={[[66, 96]]} /><Beaker x={104} y={176} w={86} h={74} lv={0.62} c="w" /><Magnet x={114} y={175} /><Stirrer x={104} y={176} w={104} />
    <rect x={91} y={52} width="10" height="70" rx="3" fill={C.ink} /><Glass d="M90 122v26h12v-26" /><L d="M93.5 128v16M98.5 128v16" c="o" w={2.4} /><path d="M96 52C96 10 170 8 196 34" stroke={C.ink} strokeWidth="2.4" fill="none" /><Meter x={184} y={32} s="1,41" w={66} h={42} /><T x={222} y={92} s="جهاز قياس الناقلية" z={12} />
    <Tag x={180} y={118} to={[103, 132]} s="خلية قياس الناقلية" /><Tag x={180} y={144} to={[138, 152]} s="المزيج الشاردي في بيشر" /><Tag x={180} y={168} to={[122, 173]} s="قضيب مغناطيسي" /><Tag x={180} y={192} to={[150, 186]} s="خلاط مغناطيسي" />
  </>),
  'setup-vol': fig(228, () => <>
    <Flask x={58} y={150} r={32} top={92} lv={0.42} c="o" /><rect x={48} y={84} width="20" height="16" rx="3" fill="var(--steel)" />{[[50, 158], [62, 150], [70, 162], [56, 140]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="none" stroke={C.ink} />)}
    <path d="M58 100V52q0 -12 12 -12h50q12 0 12 12v118q0 10 10 10h34q10 0 10 -10" stroke="var(--glass)" strokeWidth="5" fill="none" /><path d="M58 100V52q0 -12 12 -12h50q12 0 12 12v118q0 10 10 10h34q10 0 10 -10" stroke={C.bg} strokeWidth="2" fill="none" />
    <rect x={122} y={140} width="124" height="56" rx="4" fill={C.w} opacity=".45" /><Glass d="M120 118V192q0 6 6 6H242q6 0 6 -6V118" /><rect x={177} y={92} width="22" height="78" fill={C.w} opacity=".6" /><Glass d="M176 172V48q0 -8 12 -8t12 8V172" />{Array.from({ length: 9 }, (_, i) => <L key={i} d={`M177 ${52 + i * 11}h${i % 2 ? 5 : 9}`} c="mut" w={1} />)}{[[186, 160], [190, 132], [185, 108]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="3" fill={C.bg} stroke={C.ink} />)}
    <Tag x={214} y={36} to={[188, 62]} s="غاز محجوز" /><Tag x={214} y={62} to={[200, 76]} s="أنبوب مدرج\nمنكس" /><Tag x={256} y={128} to={[242, 160]} s="حوض\nمائي" /><Tag x={96} y={28} to={[92, 40]} s="أنبوب على شكل S" /><Tag x={36} y={78} to={[50, 90]} s="سدادة" a="e" /><T x={58} y={204} s="حوجلة بها المزيج" z={12} />
  </>),
  'setup-press': fig(190, () => <>
    <Flask x={80} y={126} r={38} top={62} lv={0.42} c="o" /><rect x={70} y={52} width="20" height="16" rx="3" fill="var(--steel)" />{[[68, 134], [84, 126], [94, 140], [76, 112], [84, 92]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="3" fill="none" stroke={C.ink} />)}
    <path d="M80 52V34q0 -10 10 -10h82" stroke="var(--glass)" strokeWidth="4" fill="none" /><Meter x={172} y={8} s="1132 hPa" w={82} h={44} />
    <T x={213} y={67} s="جهاز قياس الضغط" z={12} /><Tag x={36} y={60} to={[72, 60]} s="سدادة" a="e" /><Tag x={170} y={106} to={[86, 100]} s="الغاز المنطلق" /><Tag x={170} y={134} to={[112, 140]} s="المزيج التفاعلي" /><Tag x={170} y={162} to={[108, 152]} s="حوجلة" />
  </>),
  'prep-dilution': fig(150, () => <>{step(1, 40, 138)}{pip(40, 58, 'p')}<Beaker x={40} y={122} w={42} h={34} lv={0.6} c="p" /><T x={14} y={84} s="S_0" z={12} />
    {step(2, 120, 138)}{pip(120, 40, 'p')}<VFlask x={120} y={126} lv={0.2} c="p" k={0.86} />
    {step(3, 200, 138)}<VFlask x={200} y={126} lv={0.6} c="p" cap k={0.86} tilt={18} /><path d="M176 62q-10 10 -4 22M226 84q10 -10 4 -22" stroke={C.o} strokeWidth="2" fill="none" />
    {step(4, 282, 138)}<VFlask x={284} y={126} lv={1} c="p" k={0.86} />{bottle(256, 38, '')}<T x={300} y={74} s="خط\nالعيار" z={10.5} a="s" c="r" /></>),
  'prep-solid': fig(150, () => <>{step(1, 34, 138)}<rect x={8} y={104} width="52" height="18" rx="4" fill="var(--steel)" /><rect x={14} y={108} width="22" height="10" rx="2" fill="#1e1e1e" /><g className="nh"><text x={25} y={116} fontSize="8.5" fill="#8fe3b0" textAnchor="middle">0,25</text></g><path d="M16 98h36l-6 6h-24z" fill={C.bg} stroke={C.ink} /><path d="M24 98q10 -14 20 0z" fill={C.b} /><T x={34} y={76} s="m" z={13} b />
    {step(2, 98, 138)}<VFlask x={98} y={126} lv={0.05} c="b" k={0.78} /><path d="M88 58h20l-7 10h-6z" fill="none" stroke={C.ink} strokeWidth="1.5" /><path d="M70 40q18 -8 26 14" stroke={C.ink} strokeWidth="1.5" fill="none" strokeDasharray="3 3" /><path d="M92 56q6 -7 12 0z" fill={C.b} />
    {step(3, 164, 138)}<VFlask x={166} y={126} lv={0.6} c="b" k={0.78} />{bottle(146, 44, '')}
    {step(4, 228, 138)}<VFlask x={228} y={126} lv={0.6} c="b" cap tilt={18} k={0.78} /><path d="M208 68q-10 9 -4 20M250 88q10 -9 4 -20" stroke={C.o} strokeWidth="2" fill="none" />
    {step(5, 290, 138)}<VFlask x={290} y={126} lv={1} c="b" k={0.78} /><L d="M270 80.5h10" c="r" w={1.4} dash /><circle cx="263" cy="80.5" r="4" fill="none" stroke={C.r} strokeWidth="1.5" /></>),
  'prep-commercial': fig(150, () => <>{step(1, 38, 138)}<VFlask x={42} y={126} lv={0.6} c="w" k={0.86} />{bottle(20, 38, '')}
    {step(2, 120, 138)}<rect x={102} y={86} width="36" height="36" rx="4" fill={C.o} opacity=".5" /><Glass d="M102 86h36v32q0 4 -4 4h-28q-4 0 -4 -4z" /><g className="nh"><T x={120} y={100} s="HCl" z={11} b nh /><T x={120} y={113} s="34%  1,16" z={9} nh /></g>{pip(120, 48, 'o')}<A p={[134, 40, 166, 40]} c="mut" />
    {step(3, 200, 138)}<VFlask x={200} y={126} lv={0.62} c="w" cap tilt={18} k={0.86} /><path d="M176 62q-10 10 -4 22M226 84q10 -10 4 -22" stroke={C.o} strokeWidth="2" fill="none" />
    {step(4, 282, 138)}<VFlask x={284} y={126} lv={1} c="w" k={0.86} />{bottle(256, 38, '')}<T x={300} y={74} s="خط\nالعيار" z={10.5} a="s" c="r" /></>),
}
