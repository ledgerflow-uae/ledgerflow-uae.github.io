/* Classification questions: one table per idea. Each line is English|Arabic|answer key. Append only, at the end of a list or file. */
const DRILL = {};
function drill(l, en, ar, cat, items) {
  const K = Object.keys(cat);
  items.trim().split('\n').forEach((t, i) => {
    const [e, a, k] = t.split('|'), rest = K.filter(x => x !== k), w = rest.length > 3 ? [0, 1, 2].map(j => rest[(i + j) % rest.length]) : rest, o = [k, ...w];
    DRILL[l + '.' + BANK[l].length] = 1;
    BANK[l].push([en.replace('#', e), ...o.map(x => cat[x][0]), cat[k][2], w.map(x => cat[x][2])]);
    AR[l].push({ s: ar.replace('#', a), o: o.map(x => cat[x][1]) });
  });
}
drill('a1', '# Which accounting concept is illustrated?', '# أي مفهوم محاسبي ينطبق؟', {
  h: ['Historical cost', 'التكلفة التاريخية', 'التكلفة التاريخية: الأصل بيتسجل بتكلفة شرائه، ومابيزيدش مع السوق.'], m: ['Matching', 'المقابلة', 'المقابلة: المصروف في نفس فترة الإيراد اللي ساعد فيه.'], g: ['Going concern', 'الاستمرارية', 'الاستمرارية: الشركة هتكمل نشاطها.'], t: ['Materiality', 'الأهمية النسبية', 'الأهمية النسبية: البند مهم لو حجمه أو طبيعته ممكن تغير قرار المستخدم.'], c: ['Consistency', 'الثبات', 'الثبات: نفس الطريقة من سنة لسنة.'], d: ['Full disclosure', 'الإفصاح الكامل', 'الإفصاح الكامل: أي معلومة مهمة للمستخدم لازم تتقال.'], e: ['Economic entity', 'الوحدة الاقتصادية', 'الوحدة الاقتصادية: حسابات الشركة منفصلة عن المالك.'], r: ['Revenue recognition', 'الاعتراف بالإيراد', 'الاعتراف بالإيراد: لما الالتزام يتنفذ مش لما الكاش ييجي.'] }, `
An owner pays a personal phone bill from a personal account and does not record it in the business books.|يدفع المالك فاتورة هاتفه الشخصية من حسابه الشخصي ولا يسجلها في دفاتر المنشأة.|e
A building bought for $500,000 is not written up when its market value rises.|مبنى اشتُري بمبلغ $500,000 ولا تُرفع قيمته عند ارتفاع السوق.|h
Sales commissions are expensed in the month the related sales are made.|تُحمل عمولات البيع كمصروف في شهر المبيعات المرتبطة بها.|m
A stapler costing $15 is expensed at once although it will last several years.|تُحمل دباسة تكلفتها $15 كمصروف فورًا رغم أنها ستدوم عدة سنوات.|t
A company explains a pending lawsuit in the notes to its financial statements.|توضح شركة دعوى قضائية قائمة في إيضاحات قوائمها المالية.|d
Equipment is depreciated over ten years because the company expects to keep operating.|تُهلك المعدات على عشر سنوات لأن الشركة تتوقع الاستمرار في العمل.|g
A company keeps using FIFO every year so that results can be compared.|تستمر الشركة في استخدام FIFO كل سنة حتى يمكن مقارنة النتائج.|c
A deposit from a customer is not reported as income until the goods are delivered.|لا تُسجل دفعة مقدمة من عميل كإيراد حتى تُسلم البضاعة.|r
Warranty expense is estimated and recorded in the year the products are sold.|يُقدر مصروف الضمان ويُسجل في سنة بيع المنتجات.|m
Two businesses owned by the same person keep separate accounting records.|تحتفظ منشأتان لنفس المالك بسجلات محاسبية منفصلة.|e
Assets are not reported at liquidation values because no closure is planned.|لا تظهر الأصول بقيم التصفية لأنه لا توجد نية للإغلاق.|g
A company rounds amounts in its annual report to the nearest thousand dollars.|تقرب الشركة المبالغ في تقريرها السنوي إلى أقرب ألف دولار.|t
The method used to value inventory is described in the notes.|تُوصف طريقة تقييم المخزون في الإيضاحات.|d
Land is reported at its purchase price plus closing costs, ten years after purchase.|تظهر الأرض بسعر شرائها زائد تكاليف الإتمام بعد عشر سنوات من الشراء.|h
A consulting firm records revenue when the service is performed, before billing the client.|تسجل شركة استشارات الإيراد عند أداء الخدمة وقبل إصدار الفاتورة.|r
The depreciation method is not changed merely to raise this year's profit.|لا تُغير طريقة الإهلاك لمجرد رفع ربح السنة.|c`);
drill('a2', 'How is the account "#" classified?', 'كيف يُصنف حساب "#"؟', {
  a: ['Asset', 'أصل', 'أصل: مورد هيجيب منفعة، ورصيده مدين.'], l: ['Liability', 'التزام', 'التزام: مبلغ أو خدمة على الشركة، ورصيده دائن.'], q: ['Equity', 'حقوق ملكية', 'ملكية: نصيب الملاك، أو اللي بينقصه زي التوزيعات وأسهم الخزينة.'], r: ['Revenue', 'إيراد', 'إيراد: من النشاط، ورصيده دائن.'], x: ['Expense', 'مصروف', 'مصروف: مورد اتستهلك، ورصيده مدين.'], c: ['Contra asset', 'حساب مقابل للأصول', 'حساب مقابل: بيقلل أصل، ورصيده دائن.'] }, `
Accounts receivable|المدينون|a
Unearned rent|إيجار مقبوض مقدمًا|l
Common stock|الأسهم العادية|q
Service fees earned|أتعاب خدمات مكتسبة|r
Utilities used during the month|المرافق المستهلكة خلال الشهر|x
Accumulated depreciation|مجمع الإهلاك|c
Prepaid insurance|تأمين مدفوع مقدمًا|a
Accrued interest payable|فوائد مستحقة الدفع|l
Retained earnings|الأرباح المحتجزة|q
Interest earned on notes|فوائد مكتسبة من أوراق القبض|r
Cost of goods sold|تكلفة البضاعة المباعة|x
Allowance for doubtful accounts|مخصص الديون المشكوك في تحصيلها|c
Supplies on hand|مستلزمات موجودة|a
Income taxes payable|ضرائب دخل مستحقة الدفع|l
Treasury stock|أسهم الخزينة|q
Sales|المبيعات|r
Depreciation for the year|إهلاك السنة|x
Copyright|حقوق نشر|a
Bonds payable|سندات مستحقة الدفع|l
Additional paid-in capital|رأس المال الإضافي المدفوع|q
Bad debts for the year|الديون المعدومة عن السنة|x
Customer deposits|دفعات مقدمة من العملاء|l`);
drill('a2', '# Which type of adjusting entry is needed?', '# أي نوع من قيود التسوية مطلوب؟', {
  p: ['Prepaid expense', 'مصروف مدفوع مقدمًا', 'مدفوع مقدمًا: دفعت الأول والاستهلاك بعدين.'], u: ['Unearned revenue', 'إيراد مقبوض مقدمًا', 'مقبوض مقدمًا: قبضت الأول والخدمة بعدين.'], x: ['Accrued expense', 'مصروف مستحق', 'مصروف مستحق: اتحمل ولسه مااتدفعش.'], r: ['Accrued revenue', 'إيراد مستحق', 'إيراد مستحق: اتكسب ولسه مااتقبضش.'], d: ['Depreciation', 'إهلاك', 'إهلاك: توزيع تكلفة أصل ثابت على عمره.'] }, `
Two months of a one-year insurance policy paid in advance have expired.|انقضى شهران من وثيقة تأمين لمدة سنة مدفوعة مقدمًا.|p
Employees worked three days that will be paid next month.|عمل الموظفون ثلاثة أيام ستُدفع الشهر القادم.|x
Half of the tuition collected in advance has now been earned.|اكتُسب الآن نصف الرسوم الدراسية المحصلة مقدمًا.|u
Consulting work was finished but the client has not been billed.|انتهى عمل استشاري ولم تُصدر فاتورة للعميل.|r
A delivery van has been used for one more year.|استُخدمت شاحنة توصيل لسنة إضافية.|d
Interest on a bank loan has built up since the last payment.|تراكمت فوائد قرض بنكي منذ آخر دفعة.|x
Part of the office supplies recorded as an asset has been used.|استُهلك جزء من المستلزمات المكتبية المسجلة كأصل.|p
Interest on a note receivable has been earned but not received.|اكتُسبت فوائد على ورقة قبض ولم تُستلم.|r
A magazine delivered 6 of 12 issues that customers had paid for.|سلمت مجلة 6 أعداد من 12 عددًا دفع العملاء ثمنها.|u
The electric bill for December will arrive in January.|ستصل فاتورة كهرباء ديسمبر في يناير.|x
Factory machinery has provided a year of service.|قدمت آلات المصنع خدمة سنة.|d
Rent received for three months in advance now covers one month that has passed.|إيجار مقبوض مقدمًا عن ثلاثة أشهر انقضى منه شهر.|u`);
drill('a3', 'Under U.S. GAAP, how is this item reported in the statement of cash flows: #?', 'وفقًا للمبادئ الأمريكية، كيف يظهر هذا البند في قائمة التدفقات النقدية: #؟', {
  o: ['Operating activity', 'نشاط تشغيلي', 'تشغيلي: النشاط اليومي والفوائد وتوزيعات القبض والضرايب.'], i: ['Investing activity', 'نشاط استثماري', 'استثماري: شراء وبيع أصول طويلة واستثمارات وإقراض.'], f: ['Financing activity', 'نشاط تمويلي', 'تمويلي: الملاك وأصل القروض.'], n: ['Noncash disclosure', 'إفصاح غير نقدي', 'غير نقدي: مفيش كاش اتحرك، فإفصاح بس.'] }, `
cash collected from customers|نقدية محصلة من العملاء|o
purchase of land for cash|شراء أرض نقدًا|i
issuance of common stock for cash|إصدار أسهم عادية نقدًا|f
conversion of bonds into common stock|تحويل سندات إلى أسهم عادية|n
payment of wages|دفع الأجور|o
sale of equipment for cash|بيع معدات نقدًا|i
repayment of the principal of a loan|سداد أصل قرض|f
purchase of a building by signing a long-term note|شراء مبنى بتوقيع ورقة دفع طويلة الأجل|n
interest received on a note|فوائد مقبوضة على ورقة قبض|o
purchase of bonds of another company|شراء سندات شركة أخرى|i
purchase of treasury stock|شراء أسهم خزينة|f
payment of income taxes|دفع ضرائب الدخل|o
loan made to another company|قرض مُنح لشركة أخرى|i
cash dividends paid to shareholders|توزيعات نقدية مدفوعة للمساهمين|f
dividends received from an investment|توزيعات مقبوضة من استثمار|o
collection of the principal of a loan made to others|تحصيل أصل قرض مُنح للغير|i
proceeds from issuing bonds|متحصلات إصدار سندات|f
payment to suppliers for inventory|الدفع لموردي المخزون|o
exchange of land for equipment|مبادلة أرض بمعدات|n
purchase of a patent for cash|شراء براءة اختراع نقدًا|i
payment of insurance premiums|دفع أقساط التأمين|o
borrowing on a long-term bank note|الاقتراض بورقة بنكية طويلة الأجل|f`);
drill('a3', 'On which financial statement would you find #?', 'في أي قائمة مالية تجد #؟', {
  b: ['Balance sheet', 'قائمة المركز المالي', 'الميزانية: أرصدة في يوم محدد.'], i: ['Income statement', 'قائمة الدخل', 'الدخل: إيرادات ومصروفات الفترة.'], c: ['Statement of cash flows', 'قائمة التدفقات النقدية', 'التدفقات: حركة الكاش في الفترة.'], e: ['Statement of changes in equity', 'قائمة التغيرات في حقوق الملكية', 'التغير في الملكية: حركة نصيب الملاك.'] }, `
the balance of accounts payable at year-end|رصيد الدائنين في نهاية السنة|b
gross profit for the year|مجمل الربح للسنة|i
net cash provided by operating activities|صافي النقدية من الأنشطة التشغيلية|c
dividends declared during the year deducted from retained earnings|التوزيعات المعلنة خلال السنة مطروحة من الأرباح المحتجزة|e
total current assets|إجمالي الأصول المتداولة|b
selling expenses for the year|مصروفات البيع للسنة|i
cash paid to buy equipment|النقدية المدفوعة لشراء معدات|c
a reconciliation of beginning and ending retained earnings|تسوية الأرباح المحتجزة أول وآخر المدة|e
accumulated depreciation|مجمع الإهلاك|b
earnings per share|ربحية السهم|i
proceeds from long-term borrowing|متحصلات الاقتراض طويل الأجل|c
long-term debt outstanding|الديون طويلة الأجل القائمة|b
loss on the sale of land|خسارة بيع أرض|i
the effect of new share issues on each equity account|أثر إصدار أسهم جديدة على كل حساب من حقوق الملكية|e`);
drill('a4', 'What type of control is this: #?', 'ما نوع هذه الرقابة: #؟', {
  p: ['Preventive', 'مانعة', 'مانعة: بتوقف المشكلة قبل ما تحصل.'], d: ['Detective', 'كاشفة', 'كاشفة: بتلقط المشكلة بعد ما تحصل.'], c: ['Corrective', 'تصحيحية', 'تصحيحية: بتعالج المشكلة وتمنع تكرارها.'], m: ['Compensating', 'تعويضية', 'تعويضية: بديل لرقابة أساسية مش ممكنة.'] }, `
requiring two signatures on large checks|اشتراط توقيعين على الشيكات الكبيرة|p
reconciling the bank statement each month|تسوية كشف البنك كل شهر|d
restoring lost data from a backup file|استعادة بيانات مفقودة من نسخة احتياطية|c
locking inventory in a restricted warehouse|حفظ المخزون في مستودع مقيد الدخول|p
performing a surprise count of petty cash|إجراء جرد مفاجئ للعهدة النقدية|d
rewriting a procedure after an error is found|إعادة كتابة إجراء بعد اكتشاف خطأ|c
checking references before hiring|سؤال جهات العمل السابقة عن المرشح قبل تعيينه|p
reviewing exception reports of unusual transactions|مراجعة تقارير الاستثناءات للعمليات غير المعتادة|d
owner review of all entries because one clerk does all bookkeeping|مراجعة المالك لكل القيود لأن موظفًا واحدًا يمسك الدفاتر|m
requiring a password to enter the accounting system|اشتراط كلمة مرور لدخول النظام المحاسبي|p
comparing physical inventory with the perpetual records|مقارنة الجرد الفعلي بسجلات الجرد المستمر|d
retraining staff after repeated posting errors|إعادة تدريب الموظفين بعد أخطاء ترحيل متكررة|c
checking a customer's credit before a sale is approved|فحص ائتمان العميل قبل اعتماد البيع|p
an internal audit of last quarter's expense reports|مراجعة داخلية لتقارير مصروفات الربع الماضي|d
applying a software patch after a security failure|تطبيق تحديث برمجي بعد خلل أمني|c
comparing actual costs with budget after month-end|مقارنة التكاليف الفعلية بالموازنة بعد نهاية الشهر|d`);
drill('a4', '# This is most closely related to which COSO component?', '# يرتبط ذلك أكثر بأي مكون من مكونات COSO؟', {
  e: ['Control environment', 'بيئة الرقابة', 'بيئة الرقابة: القيم والثقافة والهيكل.'], r: ['Risk assessment', 'تقييم المخاطر', 'تقييم المخاطر: تحديد وتحليل اللي ممكن يمنع الأهداف.'], a: ['Control activities', 'أنشطة الرقابة', 'أنشطة الرقابة: السياسات والإجراءات نفسها.'], i: ['Information and communication', 'المعلومات والاتصال', 'المعلومات والاتصال: المعلومة الصح توصل للشخص الصح.'], m: ['Monitoring activities', 'أنشطة المتابعة', 'المتابعة: التأكد إن الرقابة لسه شغالة.'] }, `
The board adopts a code of conduct and leads by example.|يعتمد المجلس مدونة سلوك ويقود بالقدوة.|e
Management studies how a new competitor could affect its objectives.|تدرس الإدارة كيف يمكن لمنافس جديد التأثير على أهدافها.|r
Invoices over $10,000 need a second approval.|الفواتير التي تتجاوز $10,000 تحتاج موافقة ثانية.|a
Employees receive clear instructions on how to report problems.|يتلقى الموظفون تعليمات واضحة عن كيفية الإبلاغ عن المشكلات.|i
Internal audit tests whether controls still work as designed.|تختبر المراجعة الداخلية ما إذا كانت الرقابة تعمل كما صُممت.|m
The company sets clear lines of authority and responsibility.|تحدد الشركة خطوطًا واضحة للسلطة والمسؤولية.|e
The finance team evaluates the likelihood and impact of fraud.|يقيم فريق المالية احتمال الاحتيال وأثره.|r
Duties for ordering and receiving goods are separated.|تُفصل مهام طلب البضاعة واستلامها.|a
Timely reports are delivered to the managers who need them.|تُسلم تقارير في وقتها للمديرين الذين يحتاجونها.|i
Control deficiencies are followed up until they are fixed.|تُتابع أوجه قصور الرقابة حتى تُعالج.|m
The company hires and develops competent people.|تعين الشركة أشخاصًا أكفاء وتطورهم.|e
Changes in law are reviewed for their effect on reporting.|تُراجع تغيرات القانون لمعرفة أثرها على التقارير.|r`);
drill('a5', '# What is the most likely motive for holding this cash?', '# ما الدافع الأرجح للاحتفاظ بهذه النقدية؟', {
  t: ['Transaction motive', 'دافع المعاملات', 'المعاملات: مدفوعات التشغيل المعتادة.'], p: ['Precautionary motive', 'الدافع الاحتياطي', 'الاحتياطي: حماية من المفاجآت.'], s: ['Speculative motive', 'دافع المضاربة', 'المضاربة: استغلال فرصة.'], c: ['Compensating balance', 'رصيد تعويضي', 'الرصيد التعويضي: شرط من البنك.'] }, `
A store keeps cash to pay weekly wages.|يحتفظ متجر بنقدية لدفع الأجور الأسبوعية.|t
A farm keeps extra cash in case a storm damages crops.|تحتفظ مزرعة بنقدية إضافية تحسبًا لعاصفة تتلف المحاصيل.|p
A trader keeps cash ready to buy materials if prices suddenly drop.|يحتفظ تاجر بنقدية جاهزة لشراء مواد إذا انخفضت الأسعار فجأة.|s
A loan agreement requires a minimum deposit with the lender.|تشترط اتفاقية قرض حدًا أدنى للإيداع لدى المقرض.|c
A company holds cash to pay suppliers' invoices as they fall due.|تحتفظ شركة بنقدية لدفع فواتير الموردين عند استحقاقها.|t
A firm with uncertain sales keeps a cash cushion.|تحتفظ شركة مبيعاتها غير مؤكدة باحتياطي نقدي.|p
An investor holds cash hoping to buy a competitor at a low price.|يحتفظ مستثمر بنقدية أملًا في شراء منافس بسعر منخفض.|s
A bank asks a borrower to leave 10% of the loan on deposit.|يطلب بنك من مقترض ترك 10% من القرض كوديعة.|c`);
drill('b1', 'A company pays for #. How should the cost be recorded?', 'تدفع شركة مقابل #. كيف تُسجل التكلفة؟', {
  c: ['Capitalized as property, plant, and equipment', 'تُرسمل ضمن الممتلكات والآلات والمعدات', 'رسملة: ضرورية لتجهيز أصل ملموس أو بتزود عمره.'], x: ['Expensed immediately', 'تُحمل كمصروف فورًا', 'مصروف: منفعته خلصت أو مش ضروري للأصل.'], p: ['Recorded as a prepaid expense', 'تُسجل كمصروف مدفوع مقدمًا', 'مدفوع مقدمًا: خدمة هتتستهلك خلال فترة جاية.'], i: ['Recorded as an intangible asset', 'تُسجل كأصل غير ملموس', 'غير ملموس: حق قانوني أو ميزة من غير كيان مادي.'] }, `
installing a new machine|تركيب آلة جديدة|c
repainting offices as routine upkeep|إعادة طلاء المكاتب كصيانة دورية|x
next year's fire insurance|تأمين الحريق للسنة القادمة|p
a patent bought from an inventor|براءة اختراع مشتراة من مخترع|i
freight on equipment purchased|شحن معدات مشتراة|c
fixing a machine damaged by careless handling|إصلاح آلة تلفت بسبب سوء المناولة|x
six months of office rent in advance|إيجار مكتب مقدم لستة أشهر|p
a trademark acquired from another company|علامة تجارية مشتراة من شركة أخرى|i
a new engine that extends a truck's useful life by four years|محرك جديد يطيل عمر الشاحنة أربع سنوات|c
an advertising campaign that has already run|حملة إعلانية انتهى عرضها|x
legal fees to obtain title to land|أتعاب قانونية للحصول على ملكية أرض|c
a franchise right for ten years|حق امتياز لعشر سنوات|i
sales tax on factory equipment|ضريبة مبيعات على معدات المصنع|c
research on a new product idea (U.S. GAAP)|أبحاث عن فكرة منتج جديد (المبادئ الأمريكية)|x
a one-year software support contract starting next month|عقد دعم برمجيات لمدة سنة يبدأ الشهر القادم|p
replacing light bulbs in the factory|استبدال مصابيح المصنع|x`);
drill('b2', 'Which part of a retail store\'s income statement or comprehensive income includes #?', 'بالنسبة لمتجر تجزئة، أي قسم من قائمة الدخل أو الدخل الشامل يضم #؟', {
  n: ['Net sales section', 'قسم صافي المبيعات', 'صافي المبيعات: المبيعات ناقص المردودات والخصومات.'], g: ['Cost of goods sold', 'تكلفة البضاعة المباعة', 'تكلفة المبيعات: تكلفة البضاعة نفسها.'], o: ['Operating expenses', 'المصروفات التشغيلية', 'تشغيلي: بيع وإدارة.'], x: ['Nonoperating items', 'البنود غير التشغيلية', 'غير تشغيلي: تمويل واستثمار ومكاسب جانبية.'], c: ['Other comprehensive income', 'الدخل الشامل الآخر', 'OCI: مكاسب وخسائر برة صافي الربح.'] }, `
store rent|إيجار المتجر|o
interest expense|مصروف الفوائد|x
sales returns|مردودات المبيعات|n
cost of merchandise delivered to customers|تكلفة البضاعة المسلمة للعملاء|g
foreign currency translation adjustment|تسوية ترجمة العملات الأجنبية|c
sales staff salaries|رواتب موظفي البيع|o
gain on sale of a stock investment|مكسب بيع استثمار في أسهم|x
sales discounts taken by customers|خصومات المبيعات التي حصل عليها العملاء|n
office manager's salary|راتب مدير المكتب|o
unrealized gain on available-for-sale debt securities|مكسب غير محقق من أوراق دين متاحة للبيع|c
dividend income|إيراد التوزيعات|x
advertising|الإعلان|o
inventory shrinkage included in the cost of merchandise|عجز المخزون ضمن تكلفة البضاعة|g
bad debt expense|مصروف الديون المعدومة|o`);
drill('b4', 'To which family of ratios does # belong?', 'أي مجموعة نسب تضم #؟', {
  l: ['Liquidity', 'السيولة', 'السيولة: القدرة على السداد القريب.'], v: ['Leverage', 'الرافعة المالية', 'الرافعة: حجم الديون والقدرة على خدمتها.'], a: ['Activity', 'النشاط', 'النشاط: سرعة استغلال الأصول.'], p: ['Profitability', 'الربحية', 'الربحية: المكسب من المبيعات أو الأصول أو الملكية.'] }, `
the current ratio|نسبة التداول|l
debt to equity|الديون إلى حقوق الملكية|v
inventory turnover|معدل دوران المخزون|a
gross profit margin|هامش مجمل الربح|p
the acid-test ratio|نسبة السيولة السريعة|l
times interest earned|عدد مرات تغطية الفوائد|v
receivables turnover|معدل دوران المدينين|a
return on equity|العائد على حقوق الملكية|p
the cash ratio|نسبة النقدية|l
the equity multiplier|مضاعف حقوق الملكية|v
days sales outstanding|أيام التحصيل|a
net profit margin|هامش صافي الربح|p
net working capital|صافي رأس المال العامل|l
debt to total assets|الديون إلى إجمالي الأصول|v
total asset turnover|معدل دوران إجمالي الأصول|a
return on assets|العائد على الأصول|p
payables turnover|معدل دوران الدائنين|a
operating profit margin|هامش الربح التشغيلي|p`);
drill('b4', 'Which ratio best answers this question: "#"', 'أي نسبة تجيب بشكل أفضل عن هذا السؤال: "#"', {
  q: ['Quick ratio', 'نسبة السيولة السريعة', 'السريعة: سداد من غير بيع مخزون.'], t: ['Times interest earned', 'عدد مرات تغطية الفوائد', 'تغطية الفوائد: الربح يكفي الفوائد كام مرة.'], i: ['Inventory turnover', 'معدل دوران المخزون', 'دوران المخزون: سرعة بيع البضاعة.'], r: ['Receivables turnover', 'معدل دوران المدينين', 'دوران العملاء: سرعة التحصيل.'], a: ['Total asset turnover', 'معدل دوران إجمالي الأصول', 'دوران الأصول: مبيعات من كل دولار أصول.'], e: ['Return on equity', 'العائد على حقوق الملكية', 'ROE: ربح كل دولار للملاك.'], g: ['Gross profit margin', 'هامش مجمل الربح', 'هامش الإجمالي: اللي يفضل بعد تكلفة البضاعة.'], d: ['Debt to equity', 'الديون إلى حقوق الملكية', 'الديون للملكية: مين بيمول الشركة.'] }, `
Can the company pay current debts without selling inventory?|هل تستطيع الشركة سداد ديونها المتداولة دون بيع المخزون؟|q
How easily can earnings cover interest payments?|ما مدى سهولة تغطية الأرباح لمدفوعات الفوائد؟|t
How fast are goods being sold?|ما سرعة بيع البضاعة؟|i
How quickly do customers pay?|ما سرعة سداد العملاء؟|r
How much sales does each dollar of assets generate?|كم مبيعات يولدها كل دولار من الأصول؟|a
What return do owners earn on their investment?|ما العائد الذي يحققه الملاك على استثمارهم؟|e
What share of sales remains after product cost?|ما حصة المبيعات المتبقية بعد تكلفة المنتج؟|g
How much creditor financing is used relative to owner financing?|ما حجم تمويل الدائنين مقارنة بتمويل الملاك؟|d`);
drill('c2', '# Which budgeting approach is described?', '# أي أسلوب موازنة يُوصف؟', {
  s: ['Static budget', 'موازنة ثابتة', 'الثابتة: حجم نشاط واحد مابيتغيرش.'], f: ['Flexible budget', 'موازنة مرنة', 'المرنة: بتتعدل على الحجم الفعلي.'], r: ['Rolling budget', 'موازنة متجددة', 'المتجددة: فترة تخلص وفترة تتضاف.'], z: ['Zero-based budget', 'موازنة صفرية', 'الصفرية: كل بند يتبرر من الصفر.'], i: ['Incremental budget', 'موازنة تزايدية', 'التزايدية: السنة اللي فاتت زائد أو ناقص نسبة.'], a: ['Activity-based budget', 'موازنة على أساس النشاط', 'على أساس النشاط: من الأنشطة ومسبباتها.'], p: ['Project budget', 'موازنة مشروع', 'المشروع: عمر مشروع واحد.'] }, `
Every department must justify all of its costs again this year.|يجب على كل قسم تبرير كل تكاليفه من جديد هذه السنة.|z
Budgeted costs are recalculated for the units actually produced.|يُعاد حساب التكاليف المقدرة للوحدات المنتجة فعليًا.|f
Last year's figures are raised by 3%.|تُرفع أرقام السنة الماضية بنسبة 3%.|i
A new quarter is added whenever a quarter ends.|يُضاف ربع جديد كلما انتهى ربع.|r
Costs are planned from the expected number of setups and orders.|تُخطط التكاليف من العدد المتوقع لمرات الإعداد والأوامر.|a
The budget is prepared for one sales level and is not changed.|تُعد الموازنة لمستوى مبيعات واحد ولا تُعدل.|s
A budget covers the three-year construction of a bridge.|تغطي الموازنة إنشاء جسر على مدى ثلاث سنوات.|p
Managers rank decision packages before funds are allocated.|يرتب المديرون حزم القرارات قبل تخصيص الأموال.|z
The plan always looks twelve months ahead.|تنظر الخطة دائمًا إلى اثني عشر شهرًا قادمة.|r
Overhead is budgeted from cost drivers instead of total volume.|تُقدر الأعباء من مسببات التكلفة بدلًا من الحجم الكلي.|a
The previous budget is accepted and only changes are reviewed.|تُقبل الموازنة السابقة وتُراجع التغيرات فقط.|i
Performance is judged after volume differences are removed.|يُحكم على الأداء بعد إزالة فروق الحجم.|f
The original master budget is kept even though sales doubled.|تبقى الموازنة الشاملة الأصلية رغم تضاعف المبيعات.|s
A film studio plans all costs of a single movie.|يخطط استوديو كل تكاليف فيلم واحد.|p`);
drill('c3', 'Which budget would show #?', 'أي موازنة تُظهر #؟', {
  s: ['Sales budget', 'موازنة المبيعات', 'المبيعات: وحدات في سعر.'], p: ['Production budget', 'موازنة الإنتاج', 'الإنتاج: وحدات بس بعد تعديل المخزون.'], m: ['Direct materials budget', 'موازنة المواد المباشرة', 'الخامات: كميات ومشتريات.'], l: ['Direct labor budget', 'موازنة العمالة المباشرة', 'العمالة: ساعات في معدل.'], o: ['Manufacturing overhead budget', 'موازنة الأعباء الصناعية', 'الأعباء: تكاليف المصنع غير المباشرة.'], c: ['Cash budget', 'الموازنة النقدية', 'النقدية: مقبوضات ومدفوعات واقتراض.'], x: ['Capital expenditure budget', 'موازنة الإنفاق الرأسمالي', 'الرأسمالية: أصول طويلة الأجل.'], e: ['Selling and administrative expense budget', 'موازنة مصروفات البيع والإدارة', 'البيع والإدارة: مصروفات برة المصنع.'] }, `
expected units sold multiplied by selling price|الوحدات المتوقع بيعها مضروبة في سعر البيع|s
units that must be manufactured each month|الوحدات الواجب تصنيعها كل شهر|p
pounds of raw material to purchase|أرطال المواد الخام المطلوب شراؤها|m
hours of factory work needed at the hourly rate|ساعات عمل المصنع المطلوبة بمعدل الساعة|l
factory rent and indirect materials|إيجار المصنع والمواد غير المباشرة|o
expected borrowing to keep a minimum balance|الاقتراض المتوقع للحفاظ على حد أدنى|c
the planned purchase of a new warehouse|الشراء المخطط لمستودع جديد|x
sales commissions and office salaries|عمولات البيع ورواتب المكتب|e
collections from customers|التحصيلات من العملاء|c
desired ending finished goods in units|مخزون الإنتاج التام المطلوب بالوحدات|p
desired ending raw materials|المواد الخام المطلوبة آخر المدة|m
revenue by region|الإيراد حسب المنطقة|s
factory supervisor salaries|رواتب مشرفي المصنع|o
replacement of production machinery|استبدال آلات الإنتاج|x
advertising costs|تكاليف الإعلان|e
scheduled loan repayments|سداد القروض المجدول|c`);
drill('d1', 'For a furniture manufacturer, what is the classification of #?', 'بالنسبة لمصنع أثاث، ما تصنيف #؟', {
  m: ['Direct materials', 'مواد مباشرة', 'مواد مباشرة: بتتتبع للمنتج بسهولة.'], l: ['Direct labor', 'عمالة مباشرة', 'عمالة مباشرة: بتشتغل على المنتج نفسه.'], o: ['Manufacturing overhead', 'أعباء صناعية', 'أعباء: تكاليف المصنع غير المباشرة.'], p: ['Period cost', 'تكلفة فترة', 'تكلفة فترة: بيع وإدارة، برة المخزون.'] }, `
wood used to build tables|الخشب المستخدم في صنع الطاولات|m
wages of workers who assemble chairs|أجور عمال تجميع الكراسي|l
factory electricity|كهرباء المصنع|o
showroom rent|إيجار صالة العرض|p
fabric for sofas|قماش الأرائك|m
wages of the factory janitor|أجور عامل نظافة المصنع|o
sales commissions|عمولات البيع|p
wages of carpenters cutting table legs|أجور النجارين الذين يقطعون أرجل الطاولات|l
glue and nails of minor cost|غراء ومسامير قليلة التكلفة|o
salary of the company president|راتب رئيس الشركة|p
depreciation on factory machines|إهلاك آلات المصنع|o
glass for cabinet doors|زجاج أبواب الخزائن|m
delivery of finished goods to customers|توصيل المنتجات التامة للعملاء|p
factory supervisor's salary|راتب مشرف المصنع|o
wages of workers who upholster chairs|أجور عمال تنجيد الكراسي|l
property tax on the factory building|ضريبة عقارية على مبنى المصنع|o
accounting department salaries|رواتب قسم المحاسبة|p
marble for table tops|رخام أسطح الطاولات|m
maintenance of factory equipment|صيانة معدات المصنع|o
depreciation of the head office|إهلاك المكتب الرئيسي|p`);
drill('d1', 'Within the relevant range, how does this cost behave: #?', 'داخل المدى الملائم، كيف تتصرف هذه التكلفة: #؟', {
  v: ['Variable', 'متغيرة', 'متغيرة: الإجمالي بيتحرك مع كل وحدة.'], f: ['Fixed', 'ثابتة', 'ثابتة: الإجمالي مابيتغيرش مع الحجم.'], m: ['Mixed', 'مختلطة', 'مختلطة: جزء ثابت وجزء متغير.'], s: ['Step', 'متدرجة', 'متدرجة: بتقفز لما النشاط يعدي حد.'] }, `
raw materials used in each unit|المواد الخام المستخدمة في كل وحدة|v
straight-line depreciation on a building|إهلاك مبنى بالقسط الثابت|f
a phone plan with a base fee plus a charge per call|باقة هاتف برسم أساسي زائد رسم لكل مكالمة|m
one inspector hired for every 1,000 units|مفتش واحد لكل 1,000 وحدة|s
sales commission of 5% of revenue|عمولة بيع 5% من الإيراد|v
annual property insurance|تأمين الممتلكات السنوي|f
truck rental with a daily fee plus a charge per mile|إيجار شاحنة برسم يومي زائد رسم لكل ميل|m
an extra shift supervisor added when a second shift opens|مشرف وردية إضافي عند فتح وردية ثانية|s
packaging for each item shipped|تغليف كل صنف يُشحن|v
salary of the plant manager|راتب مدير المصنع|f
a sales salary plus commission|راتب بيع زائد عمولة|m
piece-rate wages|أجور بالقطعة|v
monthly factory rent|إيجار المصنع الشهري|f
water with a minimum charge plus usage|مياه بحد أدنى زائد الاستهلاك|m
delivery vans added for every 500 deliveries|شاحنات توصيل تُضاف لكل 500 توصيلة|s`);
drill('d1', 'Which costing system best fits #?', 'أي نظام تكاليف يناسب #؟', {
  j: ['Job order costing', 'نظام تكاليف الأوامر', 'الأوامر: كل شغلانة مميزة.'], p: ['Process costing', 'نظام تكاليف المراحل', 'المراحل: وحدات متماثلة ومستمرة.'], l: ['Life-cycle costing', 'تكاليف دورة الحياة', 'دورة الحياة: كل تكاليف المنتج من الفكرة للنهاية.'], t: ['Target costing', 'التكلفة المستهدفة', 'المستهدفة: من سعر السوق ناقص الربح المطلوب.'] }, `
a custom home builder|شركة بناء منازل حسب الطلب|j
an oil refinery|مصفاة نفط|p
an audit firm|مكتب مراجعة|j
a soft drink bottler|مصنع مشروبات غازية|p
a printer of wedding invitations|مطبعة دعوات زفاف|j
a cement plant|مصنع أسمنت|p
a shipbuilder|شركة بناء سفن|j
a flour mill|مطحن دقيق|p
a car repair shop|ورشة إصلاح سيارات|j
a paint manufacturer|مصنع دهانات|p`);
drill('d2', 'In activity-based costing, what is the level of this cost: #?', 'في التكلفة على أساس النشاط، على أي مستوى تحدث تكلفة #؟', {
  u: ['Unit level', 'مستوى الوحدة', 'الوحدة: مع كل وحدة.'], b: ['Batch level', 'مستوى الدفعة', 'الدفعة: مع كل تشغيلة مهما كان عددها.'], p: ['Product level', 'مستوى المنتج', 'المنتج: لدعم نوع المنتج نفسه.'], f: ['Facility level', 'مستوى المنشأة', 'المنشأة: للمصنع كله.'] }, `
machine power used for each unit|طاقة الآلة لكل وحدة|u
setting up a machine for a production run|إعداد الآلة لتشغيلة إنتاج|b
redesigning a product|إعادة تصميم منتج|p
plant security|حراسة المصنع|f
direct labor assembling each item|عمالة مباشرة لتجميع كل صنف|u
inspecting the first item of every run|فحص أول وحدة من كل تشغيلة|b
testing prototypes of one model|اختبار نماذج أولية لموديل واحد|p
property taxes on the factory|الضرائب العقارية على المصنع|f
moving materials for each production order|نقل المواد لكل أمر إنتاج|b
drilling holes in every part|ثقب كل قطعة|u
maintaining the parts list for one product|تحديث قائمة أجزاء منتج واحد|p
factory building depreciation|إهلاك مبنى المصنع|f
processing a purchase order for materials|معالجة أمر شراء مواد|b
advertising one specific product|الإعلان عن منتج محدد|p`);
drill('d3', '# Which variance is most directly affected?', '# أي انحراف يتأثر بشكل مباشر أكثر؟', {
  p: ['Direct materials price variance', 'انحراف سعر المواد المباشرة', 'سعر المواد: المدفوع للكيلو غير المعياري.'], q: ['Direct materials efficiency variance', 'انحراف كفاءة المواد المباشرة', 'كفاءة المواد: كمية مستخدمة غير المسموحة.'], r: ['Direct labor rate variance', 'انحراف معدل العمالة المباشرة', 'معدل العمالة: أجر الساعة غير المعياري.'], e: ['Direct labor efficiency variance', 'انحراف كفاءة العمالة المباشرة', 'كفاءة العمالة: ساعات غير المسموحة.'], v: ['Fixed overhead volume variance', 'انحراف حجم الأعباء الثابتة', 'حجم الأعباء: إنتاج فعلي غير المخطط.'] }, `
A supplier offered a quantity discount.|قدم مورد خصم كمية.|p
Machines were poorly adjusted and wasted material.|كانت الآلات غير مضبوطة فأهدرت المواد.|q
A new union contract raised hourly pay.|رفع عقد نقابي جديد أجر الساعة.|r
New workers needed more hours per unit.|احتاج العمال الجدد ساعات أكثر لكل وحدة.|e
The plant produced far fewer units than planned.|أنتج المصنع وحدات أقل كثيرًا من المخطط.|v
Material was shipped by air because of a late order.|شُحنت المواد جوًا بسبب تأخر الطلب.|p
Low-quality material caused heavy scrap.|سببت مواد منخفضة الجودة خردة كثيرة.|q
Senior workers did jobs planned for junior workers.|أدى عمال ذوو خبرة عالية أعمالًا مخططة لعمال مبتدئين.|r
Machine breakdowns left workers idle on the clock.|أدت أعطال الآلات إلى توقف العمال أثناء الدوام.|e
Strong demand led to production above the planned level.|أدى الطلب القوي إلى إنتاج أعلى من المخطط.|v
Better training reduced the time per unit.|قلل التدريب الأفضل الوقت لكل وحدة.|e
A shortage raised the market price of steel.|رفع النقص سعر الصلب في السوق.|p
Employees were paid overtime premiums charged to direct labor.|دُفعت للموظفين علاوات عمل إضافي حُملت على العمالة المباشرة.|r
Improved cutting patterns reduced fabric used per shirt.|قللت أنماط قص محسنة القماش المستخدم لكل قميص.|q`);
drill('d4', 'What type of responsibility center is #?', 'ما نوع مركز المسؤولية: #؟', {
  c: ['Cost center', 'مركز تكلفة', 'التكلفة: مسؤول عن المصروفات بس.'], r: ['Revenue center', 'مركز إيراد', 'الإيراد: مسؤول عن المبيعات بس.'], p: ['Profit center', 'مركز ربحية', 'الربحية: إيرادات وتكاليف من غير قرار استثمار.'], i: ['Investment center', 'مركز استثمار', 'الاستثمار: ربح وأصول مستثمرة.'] }, `
a maintenance department that serves the factory|قسم صيانة يخدم المصنع|c
a regional sales office judged only on sales|مكتب مبيعات إقليمي يُقيم على المبيعات فقط|r
a store whose manager controls prices and expenses but not equipment purchases|متجر يتحكم مديره في الأسعار والمصروفات دون شراء المعدات|p
a subsidiary whose president decides on major asset purchases|شركة تابعة يقرر رئيسها شراء الأصول الرئيسية|i
the payroll department|قسم الرواتب|c
a division evaluated on return on investment|قطاع يُقيم على العائد على الاستثمار|i
a hotel restaurant responsible for its own sales and costs|مطعم فندق مسؤول عن مبيعاته وتكاليفه|p
a reservations desk judged on bookings|مكتب حجوزات يُقيم على الحجوزات|r
a production department|قسم الإنتاج|c
a business unit evaluated on residual income|وحدة أعمال تُقيم على الدخل المتبقي|i
a product line evaluated on its operating income|خط منتجات يُقيم على دخله التشغيلي|p
the legal department|القسم القانوني|c`);
drill('d5', '# This cost is best described as:', '# أفضل وصف لهذه التكلفة أنها:', {
  s: ['A sunk cost', 'تكلفة غارقة', 'غارقة: حصلت ومش هتتغير.'], o: ['An opportunity cost', 'تكلفة فرصة بديلة', 'فرصة: منفعة ضحيت بيها.'], i: ['An incremental cost', 'تكلفة إضافية', 'إضافية: هتحصل بسبب القرار ده.'], u: ['An unavoidable allocated cost', 'تكلفة موزعة لا يمكن تجنبها', 'موزعة: هتفضل موجودة في كل الأحوال.'] }, `
The price paid three years ago for a machine that may be replaced.|السعر المدفوع قبل ثلاث سنوات لآلة قد تُستبدل.|s
Rent that could be earned from space used for a new product.|إيجار يمكن كسبه من مساحة تُستخدم لمنتج جديد.|o
Extra materials needed to accept a special order.|مواد إضافية مطلوبة لقبول طلب خاص.|i
Head office cost charged to a store that may be closed.|تكلفة المركز الرئيسي المحملة على متجر قد يُغلق.|u
Money already spent on market research before a launch decision.|أموال أُنفقت بالفعل على بحث سوق قبل قرار الإطلاق.|s
Salary given up to study full time.|راتب يُضحى به من أجل التفرغ للدراسة.|o
Additional wages to process a product further.|أجور إضافية لاستكمال تصنيع منتج.|i
A share of the president's salary assigned to a product line.|حصة من راتب الرئيس محملة على خط منتجات.|u
The book value of obsolete inventory.|القيمة الدفترية لمخزون متقادم.|s
Profit lost on regular sales when capacity is used for a special order.|ربح مفقود من مبيعات عادية عند استخدام الطاقة لطلب خاص.|o
Shipping required only if a new customer is accepted.|شحن مطلوب فقط إذا قُبل عميل جديد.|i
Interest that could be earned on funds tied up in inventory.|فوائد يمكن كسبها على أموال محتجزة في المخزون.|o`);
drill('e1', '# Which element is illustrated?', '# أي عنصر يوضحه ذلك؟', {
  p: ['Pressure', 'الضغط', 'الضغط: احتياج أو هدف بيزق الشخص.'], o: ['Opportunity', 'الفرصة', 'الفرصة: رقابة ضعيفة أو سلطة من غير مراجعة.'], r: ['Rationalization', 'التبرير', 'التبرير: كلام يقنع بيه نفسه إنه مش غلط.'], c: ['Collusion', 'التواطؤ', 'التواطؤ: اتفاق أكتر من شخص، ومش من أضلاع المثلث.'] }, `
An employee faces large medical bills.|يواجه موظف فواتير علاج كبيرة.|p
One person controls both cash and the records.|شخص واحد يتحكم في النقدية والسجلات.|o
"I will pay it back next month."|"سأعيده الشهر القادم."|r
A clerk and a supplier agree to submit false invoices.|يتفق موظف ومورد على تقديم فواتير مزورة.|c
Managers must meet unrealistic profit targets to keep their jobs.|يجب على المديرين بلوغ أهداف ربح غير واقعية للاحتفاظ بوظائفهم.|p
Bank reconciliations have not been done for a year.|لم تُعد تسويات البنك منذ سنة.|o
"Everyone here does it."|"الجميع هنا يفعل ذلك."|r
A manager lives beyond his means and has heavy debts.|يعيش مدير فوق إمكانياته وعليه ديون ثقيلة.|p
Inventory is kept in an unlocked room with no counts.|يُحفظ المخزون في غرفة غير مقفلة دون جرد.|o
"The company treats me unfairly, so it owes me."|"الشركة تظلمني، لذلك هي مدينة لي."|r
A cashier and a customer share the proceeds of fake refunds.|يتقاسم أمين صندوق وعميل متحصلات مرتجعات وهمية.|c
Nobody reviews the expense reports of senior managers.|لا أحد يراجع تقارير مصروفات كبار المديرين.|o
A bonus depends entirely on reported earnings.|تعتمد المكافأة كليًا على الأرباح المعلنة.|p
"It is only a small amount and nobody is hurt."|"إنه مبلغ صغير ولا يتضرر أحد."|r`);
drill('e1', '# This scheme is called:', '# يسمى هذا الأسلوب:', {
  s: ['Skimming', 'القشط', 'Skimming: سرقة كاش قبل تسجيله.'], l: ['Lapping', 'تدوير التحصيلات', 'Lapping: تغطية تحصيل بتحصيل بعده.'], k: ['Kiting', 'تدوير الشيكات', 'Kiting: استغلال زمن المقاصة بين بنكين.'], b: ['A kickback', 'عمولة سرية', 'Kickback: عمولة سرية من مورد.'], g: ['A ghost employee scheme', 'الموظف الوهمي', 'موظف وهمي: مرتب لشخص مش موجود.'], v: ['A shell company scheme', 'الشركة الوهمية', 'شركة وهمية: فواتير من مورد مالوش وجود.'], f: ['Fraudulent financial reporting', 'التقرير المالي الاحتيالي', 'تقرير احتيالي: تلاعب بالقوائم نفسها.'] }, `
A cashier keeps cash from sales that were never rung up.|يحتفظ أمين صندوق بنقدية مبيعات لم تُسجل.|s
Customer B's check is posted to customer A to hide an earlier theft.|يُرحل شيك العميل B إلى العميل A لإخفاء سرقة سابقة.|l
Checks are written between two banks to inflate balances during clearing time.|تُكتب شيكات بين بنكين لتضخيم الأرصدة خلال فترة المقاصة.|k
A buyer secretly receives 5% of each contract from the vendor.|يتلقى مشترٍ سرًا 5% من كل عقد من المورد.|b
Paychecks are issued to a person who does not work there.|تُصدر رواتب لشخص لا يعمل بالشركة.|g
An employee submits invoices from a fake vendor that he owns.|يقدم موظف فواتير من مورد وهمي يملكه.|v
Year-end sales are recorded for goods not yet shipped.|تُسجل مبيعات نهاية السنة لبضاعة لم تُشحن.|f
A terminated worker stays on the payroll and the supervisor cashes the checks.|يبقى عامل منتهية خدمته على كشف الرواتب ويصرف المشرف الشيكات.|g
Liabilities are hidden from the auditors to improve ratios.|تُخفى التزامات عن المراجعين لتحسين النسب.|f
A parking attendant pockets fees without giving receipts.|يأخذ عامل موقف الرسوم دون إصدار إيصالات.|s`);
drill('e2', '# Which IMA ethical standard applies most directly?', '# أي معيار أخلاقي من معايير IMA ينطبق بشكل مباشر أكثر؟', {
  c: ['Competence', 'الكفاءة', 'الكفاءة: مهارة وتطوير والتزام بالقوانين ودقة.'], f: ['Confidentiality', 'السرية', 'السرية: مافيش إفصاح ولا استخدام غير مصرح.'], i: ['Integrity', 'النزاهة', 'النزاهة: تضارب المصالح وسمعة المهنة.'], r: ['Credibility', 'المصداقية', 'المصداقية: إفصاح عادل وكامل وموضوعي.'] }, `
An accountant takes courses to stay current with new standards.|يحضر محاسب دورات لمواكبة المعايير الجديدة.|c
An accountant discusses a client's costs with a friend at another company.|يناقش محاسب تكاليف عميل مع صديق في شركة أخرى.|f
An accountant tells the employer that a bidder is a close relative.|يخبر محاسب صاحب العمل أن أحد مقدمي العروض قريب له.|i
A report omits information that would change the reader's conclusion.|يغفل تقرير معلومات من شأنها تغيير استنتاج القارئ.|r
A tax return is prepared without checking the current law.|يُعد إقرار ضريبي دون مراجعة القانون الساري.|c
An employee uses unreleased results to trade shares.|يستخدم موظف نتائج غير معلنة للتداول في الأسهم.|f
An accountant refuses a vacation offered by a supplier.|يرفض محاسب رحلة عرضها مورد.|i
Known delays in the reporting process are disclosed to management.|يُفصح للإدارة عن تأخيرات معروفة في إعداد التقارير.|r
An accountant admits that a valuation needs a specialist.|يقر محاسب بأن التقييم يحتاج إلى متخصص.|c
Assistants are instructed on how to protect sensitive data.|يُوجه المساعدون بشأن حماية البيانات الحساسة.|f
An accountant avoids an activity that would discredit the profession.|يتجنب محاسب نشاطًا يسيء إلى المهنة.|i
Bad news is reported as clearly as good news.|تُعرض الأخبار السيئة بنفس وضوح الأخبار الجيدة.|r
Recommendations are supported by accurate and timely data.|تُدعم التوصيات ببيانات دقيقة وفي وقتها.|c
A laptop with payroll files is left open in a public place.|يُترك حاسوب به ملفات الرواتب مفتوحًا في مكان عام.|f
An accountant steps aside because a decision affects a family business.|يتنحى محاسب لأن القرار يمس شركة عائلية.|i
Assumptions behind a forecast are clearly stated.|تُذكر بوضوح الافتراضات التي يقوم عليها التوقع.|r`);
