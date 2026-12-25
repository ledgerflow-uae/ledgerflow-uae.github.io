/* Case studies: one set of data, five questions. gen() makes new numbers every time.
   Question: [en, ar, answer, [three wrong values], format, why (Arabic), lesson id].  Row: [en, ar, value, format?]  or a heading [en, ar]. */
const rn = (a, b, s = 1) => (Math.floor(Math.random() * ((b - a) / s + 1)) * s) + a, rt = (a, b) => Math.round(a / b * 100) / 100;
const CF = {
  m: (v, ar) => (v < 0 ? `(${CF.m(-v)})` : '$' + Math.round(v).toLocaleString('en-US')),
  c: v => '$' + v.toFixed(2), x: v => v.toFixed(2), n: v => Math.round(v).toLocaleString('en-US'), p: v => v.toFixed(1) + '%',
  d: (v, ar) => v.toFixed(1) + (ar ? ' يوم' : ' days'), u: (v, ar) => Math.round(v).toLocaleString('en-US') + (ar ? ' وحدة' : ' units'),
  v: (v, ar) => '$' + Math.abs(Math.round(v)).toLocaleString('en-US') + (v === 0 ? '' : v > 0 ? (ar ? ' غير ملائم' : ' U') : (ar ? ' ملائم' : ' F'))
};
const CASES = [
  { t: 'Financial statement analysis', s: 'Liquidity, debt, and profitability', l: 'b4', gen() {
    const cash = rn(40, 90, 5) * 1e3, ar = rn(60, 140, 5) * 1e3, inv = rn(80, 180, 5) * 1e3, ppe = rn(300, 600, 10) * 1e3, cl = rn(90, 150, 5) * 1e3, lt = rn(100, 220, 10) * 1e3, ta = cash + ar + inv + ppe, eq = ta - cl - lt, sales = rn(800, 1500, 50) * 1e3, cogs = sales * rn(55, 70, 5) / 100, opx = sales * rn(20, 26, 2) / 100, ni = sales - cogs - opx, ca = cash + ar + inv;
    return { en: 'Use the year-end balance sheet and income statement of Marina Trading. Ignore taxes and interest.', ar: 'استخدم الميزانية وقائمة الدخل في نهاية السنة لشركة مارينا للتجارة. تجاهل الضرايب والفوائد.',
      rows: [['Balance sheet', 'الميزانية'], ['Cash', 'النقدية', cash], ['Accounts receivable', 'العملاء', ar], ['Inventory', 'المخزون', inv], ['Property and equipment, net', 'الأصول الثابتة بالصافي', ppe], ['Current liabilities', 'الالتزامات المتداولة', cl], ['Long-term debt', 'ديون طويلة الأجل', lt], ['Shareholders’ equity', 'حقوق المساهمين', eq], ['Income statement', 'قائمة الدخل'], ['Net sales', 'صافي المبيعات', sales], ['Cost of goods sold', 'تكلفة المبيعات', cogs], ['Operating expenses', 'مصروفات التشغيل', opx]],
      q: [
        ['What is the current ratio?', 'كام نسبة التداول؟', ca / cl, [(cash + ar) / cl, cl / ca, ta / (cl + lt)], 'x', `Current assets of ${CF.m(ca)} over current liabilities of ${CF.m(cl)}. Fixed assets are not included.`],
        ['What is the quick ratio?', 'كام نسبة السيولة السريعة؟', (cash + ar) / cl, [ca / cl, cash / cl, (cash + inv) / cl], 'x', `Cash and receivables only: ${CF.m(cash + ar)} over ${CF.m(cl)}. Inventory is left out because it turns into cash more slowly.`],
        ['What is the debt-to-equity ratio, using total liabilities?', 'كام نسبة الدين لحقوق الملكية باستخدام إجمالي الالتزامات؟', (cl + lt) / eq, [lt / eq, (cl + lt) / ta, eq / (cl + lt)], 'x', `Total liabilities of ${CF.m(cl + lt)} over shareholders’ equity of ${CF.m(eq)}.`],
        ['What is the gross profit margin?', 'كام هامش مجمل الربح؟', (sales - cogs) / sales * 100, [cogs / sales * 100, ni / sales * 100, (sales - cogs) / cogs * 100], 'p', `Gross profit of ${CF.m(sales - cogs)} over sales of ${CF.m(sales)}. Dividing by cost gives markup, not margin.`],
        ['What is the return on equity, using ending equity?', 'كام العائد على حقوق الملكية باستخدام رصيد آخر السنة؟', ni / eq * 100, [ni / ta * 100, (sales - cogs) / eq * 100, ni / sales * 100], 'p', `Net income of ${CF.m(ni)} over shareholders’ equity of ${CF.m(eq)}.`]] };
  } },
  { t: 'Breakeven and target income', s: 'Units, sales, and margin of safety', l: 'd5', gen() {
    const cm = rn(10, 40, 5), vc = cm * rn(1, 3), p = vc + cm, be = rn(20, 80, 5) * 100, f = be * cm, tu = rn(5, 25, 5) * 100, tp = tu * cm, act = be + rn(6, 30, 2) * 100;
    return { en: 'Noor Lamps sells one product. The data below is for next month.', ar: 'شركة نور بتبيع منتج واحد. دي بيانات الشهر الجاي.',
      rows: [['Selling price per unit', 'سعر بيع الوحدة', p], ['Variable cost per unit', 'التكلفة المتغيرة للوحدة', vc], ['Total fixed costs', 'إجمالي التكاليف الثابتة', f], ['Expected sales', 'المبيعات المتوقعة', act, 'u'], ['Target operating income', 'ربح التشغيل المستهدف', tp]],
      q: [
        ['What is the breakeven point in units?', 'كام نقطة التعادل بالوحدات؟', be, [f / p, f / vc, (f + tp) / cm], 'u', `Fixed costs of ${CF.m(f)} over contribution margin of ${CF.m(cm)} per unit.`],
        ['What is the breakeven point in sales dollars?', 'كام نقطة التعادل بقيمة المبيعات؟', be * p, [be * vc, f, act * p], 'm', `${CF.n(be)} units times a price of ${CF.m(p)}, or fixed costs over the contribution margin ratio.`],
        ['How many units must be sold to earn the target operating income?', 'محتاج تبيع كام وحدة علشان توصل للربح المستهدف؟', be + tu, [tu, be, (f + tp) / p], 'u', `(${CF.m(f)} + ${CF.m(tp)}) over ${CF.m(cm)}. Target income is added to fixed costs.`],
        ['What operating income results from expected sales?', 'كام ربح التشغيل عند المبيعات المتوقعة؟', (act - be) * cm, [act * cm, (act - be) * p, act * p - f], 'm', `Units above breakeven, ${CF.n(act - be)}, times contribution margin of ${CF.m(cm)}. After breakeven all contribution margin is profit.`],
        ['What is the margin of safety as a percentage of expected sales?', 'كام هامش الأمان كنسبة من المبيعات المتوقعة؟', (act - be) / act * 100, [(act - be) / be * 100, be / act * 100, cm / p * 100], 'p', `(Expected ${CF.n(act)} − breakeven ${CF.n(be)}) over expected ${CF.n(act)}.`]] };
  } },
  { t: 'Variances and the flexible budget', s: 'Materials and labor, price and quantity', l: 'd3', gen() {
    const un = rn(10, 30) * 100, sq = rn(2, 5), sp = rn(4, 12), aq = un * sq + rn(-2, 3) * 100 + 50, ap = sp + (Math.random() < .5 ? -.5 : .5), sh = rn(1, 3), sr = rn(14, 28, 2), ah = un * sh + rn(-3, 4) * 40 + 20, ar = sr + (Math.random() < .5 ? -1 : 1), pv = aq * (ap - sp), qv = sp * (aq - un * sq), rv = ah * (ar - sr), ev = sr * (ah - un * sh);
    return { en: 'Delta Furniture uses standard costing. All material purchased was used. U is unfavorable, F is favorable.', ar: 'شركة دلتا للأثاث بتستخدم التكاليف المعيارية. كل المواد اللي اتشترت اتستخدمت.',
      rows: [['Actual units produced', 'الوحدات المنتجة فعليًا', un, 'n'], ['Standard material per unit (kg)', 'المواد المعيارية للوحدة (كجم)', sq, 'n'], ['Standard price per kg', 'السعر المعياري للكجم', sp, 'c'], ['Actual kg used', 'الكجم المستخدم فعليًا', aq, 'n'], ['Actual price per kg', 'السعر الفعلي للكجم', ap, 'c'], ['Standard hours per unit', 'الساعات المعيارية للوحدة', sh, 'n'], ['Standard rate per hour', 'معدل الأجر المعياري للساعة', sr, 'c'], ['Actual hours', 'الساعات الفعلية', ah, 'n'], ['Actual rate per hour', 'معدل الأجر الفعلي للساعة', ar, 'c']],
      q: [
        ['What is the direct materials price variance?', 'كام انحراف سعر المواد المباشرة؟', pv, [-pv, un * sq * (ap - sp), qv], 'v', `Actual quantity of ${CF.n(aq)} times the price difference. ${pv > 0 ? 'The actual price is higher, so it is unfavorable.' : 'The actual price is lower, so it is favorable.'}`],
        ['What is the direct materials quantity variance?', 'كام انحراف كمية المواد المباشرة؟', qv, [-qv, ap * (aq - un * sq), pv + qv], 'v', `Standard price of ${CF.c(sp)} times (actual ${CF.n(aq)} − allowed ${CF.n(un * sq)}). The allowed quantity is based on actual output.`],
        ['What is the direct labor rate variance?', 'كام انحراف معدل الأجر؟', rv, [-rv, un * sh * (ar - sr), ev], 'v', `Actual hours of ${CF.n(ah)} times the rate difference between ${CF.c(ar)} and ${CF.c(sr)}.`],
        ['What is the direct labor efficiency variance?', 'كام انحراف كفاءة العمالة؟', ev, [-ev, ar * (ah - un * sh), rv + ev], 'v', `Standard rate of ${CF.c(sr)} times (actual ${CF.n(ah)} − allowed ${CF.n(un * sh)}).`],
        ['What direct materials cost does the flexible budget show?', 'كام تكلفة المواد المباشرة في الموازنة المرنة؟', un * sq * sp, [aq * ap, aq * sp, un * sq * ap], 'm', `Actual output of ${CF.n(un)} times ${sq} kg times ${CF.c(sp)}. A flexible budget applies the standards to actual output.`]] };
  } },
  { t: 'Cash budget', s: 'Collections, payments, and borrowing', l: 'c2', gen() {
    const s1 = rn(100, 180, 10) * 1e3, s2 = rn(120, 220, 10) * 1e3, k = rn(5, 7) * 10, col = s2 * k / 100 + s1 * (100 - k) / 100, pay = rn(80, 120, 5) * 1e3, dep = rn(6, 14, 2) * 1e3, op = rn(40, 70, 5) * 1e3 + dep, min = rn(25, 45, 5) * 1e3, tot = pay + op - dep, eq0 = rn(10, 20, 2) * 1e3, gap = rn(6, 30, 2) * 1e3, eqp = Math.max(1e4, eq0 + col - tot - min + gap), end = eq0 + col - tot - eqp;
    return { en: `All sales are on credit: ${k}% is collected in the month of sale and ${100 - k}% in the next month. Prepare the May cash budget.`, ar: `كل المبيعات آجلة: ${k}% بتتحصل في شهر البيع و${100 - k}% في الشهر اللي بعده. جهز الموازنة النقدية لشهر مايو.`,
      rows: [['April sales', 'مبيعات أبريل', s1], ['May sales', 'مبيعات مايو', s2], ['Cash balance, May 1', 'رصيد النقدية 1 مايو', eq0], ['Payments to suppliers in May', 'السداد للموردين في مايو', pay], [`Operating expenses, including ${CF.m(dep)} depreciation`, `مصروفات التشغيل، منها إهلاك ${CF.m(dep)}`, op], ['Equipment purchased for cash', 'شراء معدات نقدًا', eqp], ['Minimum cash balance required', 'الحد الأدنى المطلوب للنقدية', min]],
      q: [
        ['What are total cash collections in May?', 'كام إجمالي التحصيل في مايو؟', col, [s2, s2 * k / 100, s1 * k / 100 + s2 * (100 - k) / 100], 'm', `${k}% of May = ${CF.m(s2 * k / 100)}, and ${100 - k}% of April = ${CF.m(s1 * (100 - k) / 100)}.`],
        ['What are total cash payments in May, including equipment?', 'كام إجمالي المدفوعات في مايو، شامل المعدات؟', tot + eqp, [pay + op + eqp, tot, op - dep + eqp], 'm', `Suppliers ${CF.m(pay)} + cash expenses ${CF.m(op - dep)} + equipment ${CF.m(eqp)}. Depreciation is not paid in cash, so it is removed.`],
        ['What is the ending cash balance before any borrowing?', 'كام رصيد النقدية آخر الشهر قبل الاقتراض؟', end, [end - dep, end - eq0, end + eqp], 'm', `Beginning ${CF.m(eq0)} + collections ${CF.m(col)} − payments ${CF.m(tot + eqp)}.`],
        ['How much must be borrowed to meet the minimum balance?', 'لازم تقترض كام علشان توصل للحد الأدنى؟', Math.max(0, min - end), [min, Math.abs(end) + 0, Math.max(0, min - end) + dep], 'm', `Minimum ${CF.m(min)} − balance before borrowing ${CF.m(end)}.`],
        ['What is accounts receivable at May 31?', 'كام رصيد العملاء في 31 مايو؟', s2 * (100 - k) / 100, [s1 * (100 - k) / 100, s2 * k / 100, s2 - s1 * (100 - k) / 100 > 0 ? s2 - s1 * (100 - k) / 100 : s2], 'm', `The part of May not yet collected: ${100 - k}% of ${CF.m(s2)}. All of April has been collected.`]] };
  } },
  { t: 'Statement of cash flows', s: 'Operating, investing, and financing', l: 'a3', gen() {
    const ni = rn(80, 200, 5) * 1e3, dep = rn(15, 45, 5) * 1e3, g = rn(3, 12) * 1e3, dar = rn(6, 24, 2) * 1e3, dinv = rn(5, 19, 2) * 1e3, dap = rn(4, 20, 4) * 1e3, cap = rn(60, 140, 10) * 1e3, pr = rn(20, 45, 5) * 1e3, debt = rn(30, 90, 10) * 1e3, div = rn(10, 35, 5) * 1e3, cfo = ni + dep - g - dar + dinv + dap, cfi = pr - cap, cff = debt - div;
    return { en: 'Use the indirect method. Accounts receivable increased; inventory decreased; accounts payable increased.', ar: 'استخدم الطريقة غير المباشرة. العملاء زادوا، والمخزون قل، والموردين زادوا.',
      rows: [['Net income', 'صافي الربح', ni], ['Depreciation expense', 'مصروف الإهلاك', dep], ['Gain on sale of equipment', 'مكسب بيع معدات', g], ['Increase in accounts receivable', 'الزيادة في العملاء', dar], ['Decrease in inventory', 'النقص في المخزون', dinv], ['Increase in accounts payable', 'الزيادة في الموردين', dap], ['Purchase of equipment', 'شراء معدات', cap], ['Proceeds from sale of equipment', 'المحصل من بيع معدات', pr], ['Long-term loan received', 'قرض طويل الأجل اتاخد', debt], ['Dividends paid', 'توزيعات أرباح مدفوعة', div]],
      q: [
        ['What is net cash from operating activities?', 'كام صافي النقدية من التشغيل؟', cfo, [cfo + 2 * g, cfo + 2 * dar, ni + dep], 'm', `Net income + depreciation − gain − rise in receivables + drop in inventory + rise in payables = ${CF.m(cfo)}.`],
        ['What is net cash from investing activities?', 'كام صافي النقدية من الاستثمار؟', cfi, [-cap, pr - g - cap, pr + cap], 'm', `Sale proceeds ${CF.m(pr)} − purchase ${CF.m(cap)}. The gain is not shown separately here because it is inside the proceeds.`],
        ['What is net cash from financing activities?', 'كام صافي النقدية من التمويل؟', cff, [debt, debt + div, -div], 'm', `Loan ${CF.m(debt)} − dividends ${CF.m(div)}.`],
        ['What is the net change in cash?', 'كام صافي التغير في النقدية؟', cfo + cfi + cff, [cfo + cfi, cfo - cfi + cff, cfo + cfi + debt], 'm', `${CF.m(cfo)} from operating, ${CF.m(cfi)} from investing, and ${CF.m(cff)} from financing.`],
        ['Free cash flow is operating cash flow less purchases of equipment. How much is it?', 'التدفق النقدي الحر هو نقدية التشغيل ناقص شراء المعدات. يبقى كام؟', cfo - cap, [cfo + cfi, ni - cap, cfo - cap - div], 'm', `${CF.m(cfo)} − ${CF.m(cap)}.`]] };
  } },
  { t: 'Working capital cycle', s: 'Inventory, collections, and payments', l: 'a5', gen() {
    const sales = rn(730, 1825, 73) * 1e3, cogs = Math.round(sales * rn(55, 75, 5) / 100), ar = Math.round(sales * rn(25, 60) / 365 / 1e3) * 1e3, inv = Math.round(cogs * rn(35, 80) / 365 / 1e3) * 1e3, ap = Math.round(cogs * rn(20, 45) / 365 / 1e3) * 1e3, dso = ar / sales * 365, dio = inv / cogs * 365, dpo = ap / cogs * 365;
    return { en: 'Use a 365-day year. Balances are averages for the year and all sales are on credit.', ar: 'استخدم سنة 365 يوم. الأرصدة متوسطات السنة وكل المبيعات آجلة.',
      rows: [['Net credit sales', 'صافي المبيعات الآجلة', sales], ['Cost of goods sold', 'تكلفة المبيعات', cogs], ['Average accounts receivable', 'متوسط العملاء', ar], ['Average inventory', 'متوسط المخزون', inv], ['Average accounts payable', 'متوسط الموردين', ap]],
      q: [
        ['What is the inventory turnover?', 'كام معدل دوران المخزون؟', cogs / inv, [sales / inv, inv / cogs, cogs / ap], 'x', `Cost of goods sold of ${CF.m(cogs)} over average inventory of ${CF.m(inv)}. Inventory is carried at cost, so we use cost, not sales.`],
        ['What are days sales outstanding?', 'كام فترة تحصيل العملاء؟', dso, [ar / cogs * 365, dio, dpo], 'd', `Average receivables over credit sales × 365.`],
        ['What are days in inventory?', 'كام فترة بقاء المخزون؟', dio, [inv / sales * 365, dso, dio + dso], 'd', `Average inventory over cost of goods sold × 365.`],
        ['What is the operating cycle?', 'كام الدورة التشغيلية؟', dio + dso, [dio + dso - dpo, dio + dpo, dso + dpo], 'd', `Days in inventory ${CF.d(dio)} + days to collect ${CF.d(dso)}. Payables are not included here.`],
        ['What is the cash conversion cycle?', 'كام دورة التحول النقدي؟', dio + dso - dpo, [dio + dso, dio + dso + dpo, dio - dso + dpo], 'd', `Operating cycle − days payable of ${CF.d(dpo)}.`]] };
  } },
  { t: 'Job costing and overhead', s: 'Overhead rate and job cost', l: 'd2', gen() {
    const r = rn(8, 20, 2), eh = rn(10, 25) * 1e3, eo = r * eh, ah = eh + rn(-8, 8, 4) * 100 + 200, ao = r * ah + rn(-9, 9, 6) * 1e3, dm = rn(4, 12) * 1e3, jh = rn(10, 40, 5) * 10, w = rn(18, 30, 2), dl = jh * w, ju = rn(2, 5) * 100, jc = dm + dl + r * jh, u = ao - r * ah;
    return { en: 'Overhead is applied on direct labor hours with a predetermined annual rate.', ar: 'الأعباء بتتحمل على ساعات العمل المباشر بمعدل محدد مقدمًا للسنة.',
      rows: [['Budgeted overhead for the year', 'الأعباء التقديرية للسنة', eo], ['Budgeted direct labor hours', 'ساعات العمل المباشر التقديرية', eh, 'n'], ['Actual overhead for the year', 'الأعباء الفعلية للسنة', ao], ['Actual direct labor hours', 'ساعات العمل المباشر الفعلية', ah, 'n'], ['Job 72', 'الأمر رقم 72'], ['Direct materials', 'المواد المباشرة', dm], ['Direct labor hours', 'ساعات العمل المباشر', jh, 'n'], ['Labor rate per hour', 'أجر الساعة', w], ['Units in the job', 'وحدات الأمر', ju, 'n']],
      q: [
        ['What is the predetermined overhead rate per hour?', 'كام معدل التحميل المحدد مقدمًا للساعة؟', r, [ao / ah, ao / eh, eo / ah], 'c', `Budgeted over budgeted: ${CF.m(eo)} over ${CF.n(eh)} hours.`],
        ['How much overhead was applied during the year?', 'كام الأعباء اللي اتحملت خلال السنة؟', r * ah, [eo, ao, ao / ah * eh], 'm', `The rate of ${CF.c(r)} times actual hours of ${CF.n(ah)}.`],
        ['By how much was overhead misapplied? U is underapplied (unfavorable), F is overapplied.', 'كام فرق التحميل؟ غير ملائم معناه تحميل أقل، وملائم معناه تحميل أكتر.', u, [-u, ao - eo, (ao - eo) * -1], 'v', `Actual ${CF.m(ao)} − applied ${CF.m(r * ah)}. ${u > 0 ? 'Actual is larger, so overhead is underapplied.' : 'Applied is larger, so overhead is overapplied.'}`],
        ['What is the total cost of Job 72?', 'كام التكلفة الكلية للأمر 72؟', jc, [dm + dl, dm + r * jh, dl + r * jh], 'm', `Materials ${CF.m(dm)} + labor ${CF.m(dl)} + applied overhead ${CF.m(r * jh)}.`],
        ['What is the unit cost of Job 72?', 'كام تكلفة الوحدة في الأمر 72؟', jc / ju, [(dm + dl) / ju, dm / ju, jc / jh], 'c', `${CF.m(jc)} over ${CF.n(ju)} units.`]] };
  } },
  { t: 'Make or buy, and a special order', s: 'Costs that matter to the decision', l: 'd5', gen() {
    const un = rn(4, 12) * 1e3, dm = rn(6, 14), dl = rn(5, 12), vo = rn(2, 6), fo = rn(4, 9), av = rn(1, fo - 1), full = dm + dl + vo + fo, vc = dm + dl + vo, rel = vc + av, buy = rel + (Math.random() < .5 ? -1 : 1) * rn(1, 3), ou = rn(5, 15) * 100, op = vc + rn(2, 3), d = (buy - rel) * un;
    return { en: `The company makes ${CF.n(un)} units of a part a year. A supplier offers it for ${CF.m(buy)}. If it buys, only ${CF.m(av)} per unit of fixed overhead is avoided and the space has no other use.`, ar: `الشركة بتصنع ${CF.n(un)} وحدة من جزء في السنة. مورد عارضه بـ${CF.m(buy)}. لو اشترت هتوفر ${CF.m(av)} بس للوحدة من الأعباء الثابتة، والمكان مالوش استخدام تاني.`,
      rows: [['Direct materials per unit', 'مواد مباشرة للوحدة', dm], ['Direct labor per unit', 'عمالة مباشرة للوحدة', dl], ['Variable overhead per unit', 'أعباء متغيرة للوحدة', vo], ['Fixed overhead per unit', 'أعباء ثابتة للوحدة', fo], ['Special order quantity (idle capacity available)', 'كمية طلب خاص (فيه طاقة فاضية)', ou, 'n'], ['Special order price per unit', 'سعر الوحدة في الطلب الخاص', op]],
      q: [
        ['What is the relevant cost per unit of making the part?', 'كام التكلفة الملائمة لتصنيع الوحدة؟', rel, [full, vc, dm + dl], 'm', `Variable ${CF.m(vc)} + avoidable fixed ${CF.m(av)}. The rest of fixed overhead stays either way.`],
        ['What is the full absorption cost per unit?', 'كام التكلفة الكلية للوحدة بالتحميل الكامل؟', full, [rel, vc, vc + fo - av], 'm', `Materials, labor, and all overhead, both variable and fixed.`],
        ['What is the effect of buying on annual operating income? U is a decrease, F is an increase.', 'تأثير الشراء على ربح التشغيل السنوي؟ غير ملائم معناه نقص، وملائم معناه زيادة.', d, [-d, (buy - full) * un, (buy - vc) * un], 'v', `(Supplier price ${CF.m(buy)} − relevant cost ${CF.m(rel)}) times ${CF.n(un)}. ${d > 0 ? 'Making is cheaper, so keep making.' : 'Buying is cheaper, so buy.'}`],
        ['Fixed costs do not change. What profit does accepting the special order add?', 'التكاليف الثابتة مش هتتغير. قبول الطلب الخاص يزود الربح بكام؟', (op - vc) * ou, [(op - full) * ou, op * ou, (op - dm - dl) * ou], 'm', `(Price ${CF.m(op)} − variable ${CF.m(vc)}) times ${CF.n(ou)}. Fixed overhead does not matter because there is idle capacity.`],
        ['What is the minimum acceptable price per unit for the special order?', 'كام أقل سعر مقبول للوحدة في الطلب الخاص؟', vc, [full, rel, dm + dl], 'm', `It equals variable cost of ${CF.m(vc)} as long as there is idle capacity and no regular sales are lost.`]] };
  } }
];
/* fresh numbers; retried until every question has four different options as shown */
function makeCase(i) {
  for (let t = 0; t < 400; t++) {
    const c = CASES[i].gen(), ok = c.q.every(q => { const o = [q[2], ...q[3]]; return o.every(Number.isFinite) && new Set(o.map(v => CF[q[4]](v))).size === 4; });
    if (ok) return { i, en: c.en, ar: c.ar, rows: c.rows, q: c.q.map(q => { const o = [0, 1, 2, 3]; for (let k = 3; k; k--) { const j = Math.floor(Math.random() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; } return { en: q[0], ar: q[1], v: [q[2], ...q[3]], f: q[4], why: q[5], o }; }) };
  }
  return null;
}
