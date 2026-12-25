/* English answer explanations for the applied questions (bank to bank5): why|note on wrong 1|2|3, in question order */
const WEN = {};
const wen = (l, t) => (WEN[l] = WEN[l] || []).push(...t.trim().split('\n').map(x => x.split('|')));
wen('a1', `
Management accounting serves internal users and looks ahead. The other choices describe financial accounting.|That is required of financial accounting|Those are external users|Management accounting goes down to department and product
Equity = assets − liabilities = 480,000 − 190,000 = 290,000.|You added instead of subtracting|That is liabilities|That is total assets
120 + 30 + 45 − 15 = 180 thousand. You get 210 by adding dividends instead of subtracting them.|You added dividends|You left out contributions and dividends|You left out income and dividends
A corporation is a separate legal entity and shareholders lose only their investment. Sole proprietors and partners have unlimited liability.|The owner has unlimited liability|Partners have unlimited liability|Not a separate legal entity
The expense goes in the period of the revenue it helped earn: matching under accrual accounting.|That is asset measurement|That is the continuity assumption|That is keeping the same method
Equipment, an asset, went up, and payables, a liability, went up by the same amount. Equity is unchanged.|There is no expense or dividend|No cash was paid|Liabilities went up, not down
A production manager is inside the company and uses reports for daily decisions.|A bank is an outside lender|The tax authority is external|A shareholder owns but is not part of management
The asset stays at its purchase cost even if the market price rises.|That is about the timing of revenue|That is about matching expense with revenue|That is about disclosure, not measurement
Assets = 75,000 + 125,000 = 200,000.|That subtracts; the equation adds|That is equity only|That is liabilities only
Keeping the same method makes years comparable.|That is about the size of an amount|That assumes the company continues|That is caution under uncertainty
Cash and the loan fell by the same amount.|Loan principal is not an expense, so equity is unchanged|Cash goes down, not up|Repayment is not profit
The amount is too small to affect anyone's decision.|Matching would require depreciation|Historical cost is about measurement|Going concern is a general assumption
80 + 10 + income − 5 = 110, so income is 25 thousand.|That is the raw change in equity|You left out contributions|You subtracted dividends instead of adding them back
A general partner is liable with personal assets.|Double taxation applies to corporations|It is fairly easy to form|That is for listed companies
The cash basis follows only the movement of cash.|That is the accrual basis|An invoice is not a receipt|A contract alone creates no revenue
Change in equity = 70 − 25 = 45 thousand increase.|You added instead of subtracting|The direction is reversed|Assets grew more than liabilities
Accrual recognizes at the sale; cash recognizes at collection next year.|Cash comes later|Collection is in another year|Both recognize it, but at different times
It protects owners and gives flexible tax treatment.|Public offerings are for corporations|Records are always required|No legal form guarantees profit`);
wen('a2', `
Prepaid insurance is an asset, and assets increase with a debit. The others are liabilities or equity.|A liability increases with a credit|Equity increases with a credit|A liability increases with a credit
18,000 ÷ 6 = 3,000 a month. November and December = 6,000. The 12,000 is what remains as an asset.|That is the full payment|That is one month|That is what remains as an asset
A missing side makes debits differ from credits. The other errors leave the trial balance in balance.|A whole entry is missing, so it still balances|Wrong account but the right side|Both sides were repeated, so it balances
Journal entry, posting, trial balance, adjustments, statements, closing.|Posting comes after the entry, not before|Posting comes before the trial balance|Closing is the last step
Cash came in but the service is not done, so it is a liability called unearned revenue.|The revenue is not earned yet|The entry is reversed|No customer owes money, and cash came in, not out
Expenses are temporary accounts and are closed. The rest are permanent balance sheet accounts.|A permanent balance sheet account|A permanent account that receives the closing|A permanent asset
An asset goes up with a debit and a liability goes up with a credit.|The entry is reversed|A purchase on account is not cash|Nothing has been used or paid yet
2,000 + 5,000 − 1,500 = 5,500.|That is what was available before subtracting the remainder|You left out the beginning balance|You added the remainder instead of subtracting
An expense incurred but not yet paid is an accrued expense.|That is the payment entry next year|Cash has not moved yet|The work is already done, so it is not prepaid
Moving entries from journal to ledger is called posting.|That is recording in the journal|That is zeroing temporary accounts|That is adding up the columns
It is a contra asset, so its balance is the opposite of an asset: credit.|That is the balance of the asset itself|It accumulates and is not reset|It has a fixed nature
Expense too low = income too high.|The liability would be too low, not too high|Assets are not affected|The expense would be too low
24,000 ÷ 12 × 3 = 6,000.|That is all the cash received|That is the remaining liability|That is only one month
Revenues increase with a credit.|An asset with a debit balance|Reduces equity and has a debit balance|An expense with a debit balance
Debit the expense and credit accumulated depreciation.|That is part of a disposal entry|Depreciation involves no cash|Reversed, and it wrongly raises the asset
Both sides were recorded at the same wrong amount, so it still balances.|The error is on both sides|The error is on both sides|Both accounts are on the balance sheet, not in income
The liability is still at its old amount and the revenue was not recorded.|The direction is reversed|Assets are not involved|Assets are unaffected and equity is too low
90 − 64 − 10 = 16 thousand increase.|You left out dividends|That is only the effect of dividends|You added dividends`);
wen('a3', `
The balance sheet is a picture of one day. The others cover a period.|Covers a period|Covers a period|Covers a period
90 + 12 − 7 + 4 = 99 thousand. More receivables reduce cash, and more payables raise it.|You added the rise in receivables|You subtracted payables instead of adding|You subtracted depreciation instead of adding
Dividends paid are a dealing with owners: financing.|That is for daily activity|That is for long-term assets|Cash dividends are cash
Selling a long-term asset is investing, and the full amount goes there.|Not a daily activity|Financing is for owners and loans|Cash did come in
A gain on selling an asset is on the income statement. Dividends are in equity and the rest are on the balance sheet.|Reduces equity and is not an expense|Equity on the balance sheet|A liability on the balance sheet
That is the definition of a liability. An expense uses up resources during the period.|Using up resources during the period|A decrease from a side activity|An account that reduces an asset
400 − 250 − 90 = 60 thousand.|That is gross profit|You left out cost of goods sold|You left out sales
It is settled within a year.|A long-term liability|A contra asset account|Equity
All the cash received goes in investing.|That is the gain, which is subtracted in operating|That is book value, not cash|No money went out
The gain is inside income and the full amount is in investing, so we subtract it to avoid counting twice.|That is for a loss|Selling equipment is investing, not financing|It must be adjusted because it is in net income
No cash is involved, so it is disclosed separately.|No cash came in|No cash went out|Not related to operating
It starts with opening equity and ends with closing equity.|It explains income only|It explains the change in cash|Not a financial statement at all
25 + 60 − 45 + 10 = 50 thousand.|That is the net change without the opening balance|You added investing instead of subtracting|You subtracted financing instead of adding
US GAAP puts interest paid in operating.|Repaying principal is financing|That is for buying and selling assets|Interest is paid in cash
It will be sold within the operating cycle.|A long-term intangible asset|Not in use and not to be sold soon|A long-term investment
75 + 20 − 12 + 5 = 88 thousand.|You added the gain instead of subtracting|You subtracted the drop in inventory instead of adding|You left out the gain
Credit sales and inventory tie up cash in spite of profit.|Depreciation is added back and raises operating cash|That is financing, not operating|That raises cash
210 + 60 − 245 = 25 thousand.|That is the increase in retained earnings|You added the increase to income|That is net income`);
wen('a4', `
Holding cash and recording it in one pair of hands allows theft and hiding it.|That separation is sound|That separation is sound|That separation is sound
A reconciliation finds the difference after it happened, so it is detective.|Preventive comes before the event|Corrective fixes rather than finds|Directive means instructions and policies
Collusion breaks segregation of duties. The others are control activities, not limitations.|A control activity|A control activity|A control activity
Tone at the top is the basis of the control environment.|That evaluates whether controls continue|That moves information|That identifies risks
Cost and human limits make assurance reasonable, not absolute.|There is no absolute assurance|That is a term for examination reports|That is the level of a review, not of controls
Prenumbering and checking the sequence reveal any missing invoice.|Stops unauthorized access but does not show a missing invoice|Does not reveal the sequence|Protects goods, not invoices
It stops a wrong purchase before it happens.|That finds problems after the event|That fixes after discovery|That replaces a missing control
Inherent risk is the risk before controls.|That is the failure of the control itself|That is the auditor failing to detect|That is the risk of missing company goals
The owner's review makes up for limited segregation.|That removes an important control|That increases the risk|That destroys the paper trail
Management is responsible for design and operation.|The external auditor evaluates and does not design|A shareholder owns but does not operate|It only sets rules
A three-way match proves the goods were ordered and received.|That is credit control over sales|Not related to purchasing|That is a human resources control
Monitoring checks whether controls still work.|That is the company's culture and values|That identifies risks|Those are the policies and procedures themselves
Whoever prepares payroll should not be able to add employees.|The payment method does not stop a fake name|Timing has no effect|That opens the door to fraud
The cost-benefit principle.|That is about measuring assets|Not related|Audit fees are not the test
System permissions are logical access controls.|Those are locks and cameras|Those are totals that check input|That is for recovering data
He creates and he approves, so he could invent a vendor.|That is the sales cycle|Not related to purchasing|That is the sales cycle
Agreement between two people cancels the benefit of segregation.|Documents are not the cause|That is risk before controls|Cost is not the cause
Both are paperwork, with no custody of cash or goods and no approval.|Could steal and write off the account|Could hide a check in the reconciliation|Could order for himself and pay`);
wen('a5', `
350 − 210 = 140 thousand.|You added instead of subtracting|That is liabilities|That is assets
√(2 × 8,000 × 100 ÷ 4) = √400,000 ≈ 632. Leaving out the 2 gives 447.|You left out the 2|You doubled too much|Not the result of the formula
60 + 45 − 35 = 70 days. Payables are subtracted because suppliers are financing you.|You added days payable|You subtracted collection and added payment|Not the result of the formula
200 × 5 + 300 = 1,300. Leaving out safety stock gives 1,000.|You left out safety stock|You subtracted safety stock|Not the result of the formula
Emergencies = precautionary. Transaction is for normal operations and speculative is for opportunities.|That is for daily operations|That is to use opportunities|A balance the bank requires
Tightening removes risky customers: fewer bad debts and lower sales.|That happens when credit is loosened|The collection period usually falls|Balances and sales fall
2% off within 10 days, otherwise the full amount within 30.|You swapped the numbers|It is a discount, not a penalty|The full term is 30 days
5,000 × 99% = 4,950.|Payment was within the discount period|That is a 10% discount|The discount is subtracted, not added
1 ÷ 99 × 360 ÷ 20 = 18.2%.|That is the cost of 2/10 net 30|You used 30 days instead of 20|That is the rate for one time
Fewer days to collect = a shorter cycle.|Raises days in inventory|Reduces days payable, so the cycle grows|Raises days to collect
The bank receives checks and deposits them at once.|That is managing payments|That is a safe, not a collection system|Not related to inventory
Fewer orders but more inventory.|That is when quantity falls|Ordering cost falls, not rises|Holding cost rises, not falls
The older the balance, the more likely it is not collected.|That is for inventory|Not related to receivables|That is scheduling payables
More safety and liquidity in return for a lower return.|That is an aggressive policy|Conservative relies on long-term financing|That is very aggressive
Average is 600 ÷ 2 = 300, and orders are 12,000 ÷ 600 = 20.|The average is half the quantity|You divided by the average|Both are wrong
20,000 × 3 = 60,000.|You divided instead of multiplying|That is one day|Decimal place error
60,000 × 5% = 3,000 less 2,400 = 600.|You left out the cost|You added the cost|That is the cost only
10 a day × 8 = 80.|You divided annual demand by 8|That is daily demand|You divided the days by lead time`);
wen('b1', `
(62,000 − 8,000) ÷ 6 = 9,000. You get 10,333 by leaving out salvage value.|You left out salvage value|You added salvage value instead of subtracting|Not the result of the formula
Year 1: 50,000 × 40% = 20,000. Year 2: 30,000 × 40% = 12,000. Salvage value is not subtracted at the start.|That is year 1|You subtracted salvage value first|You subtracted salvage value and used year 2
FIFO sends old, cheap units to cost, so income and inventory are higher.|That is LIFO|Inventory is higher, not lower|Cost is lower, not higher
Both fell by 4,000: 196,000 − 10,000 = 186,000. The net amount is unchanged.|You reduced receivables only|You reduced the allowance only|That is the gross amount without the allowance
Repairing damage from carelessness is not needed to prepare the asset, so it is an expense.|Needed to get the asset there|Needed to prepare it|Needed to install it
For FIFO and average cost: the lower of cost or NRV.|That is for LIFO, with limits|You must subtract selling costs|Not the measurement basis here
The coupon is below market, so investors pay less: a discount.|That is when the coupon is higher|That is when the rates are equal|That is the value at maturity
Both conditions together: probable and can be estimated. Otherwise disclose.|That needs disclosure only|Usually nothing is recorded|Disclosure, because the estimate is missing
What you will really receive after completion and selling costs.|Inventory is not depreciated|The costs are subtracted|That is replacement cost
100 × 10 + 20 × 12 = 1,240.|That is LIFO|That is the weighted average|You used the first price for everything
LIFO leaves the old units: 80 × 10 = 800.|That is FIFO|That is the weighted average|That is cost of goods sold under LIFO
Book value is 30,000 and the price is 26,000, so a loss of 4,000.|You must subtract book value|You compared with original cost|The price is below book value, so it is a loss
The shorter of the two lives: 60,000 ÷ 10.|You used the longer legal life|A patent has a limited life, so it is amortized|You divided by an average of 15 years
Book value cannot be recovered and is above fair value.|That is the opposite of impairment|That is a change in estimate that lowers depreciation|Every asset in use has accumulated depreciation
The percentage-of-sales method gives the expense directly: 10,000.|You subtract only with the receivables method|The old balance is not added to the expense|That is the old balance
Needed 15,000 less existing 4,000 = 11,000.|That is the target balance, not the expense|Add only if the balance is a debit|That is the old balance
40,000 ÷ 100,000 × 18,000 = 7,200.|You left out salvage value|That is straight-line over 5 years|That is straight-line without salvage value
103% of face value.|That is face value|That is if it sold at 97|The price is a percentage, not an amount to add
The premium falls each period until the amount equals face value.|That is a discount|It changes each period|It reaches face value, not zero
Routine maintenance adds neither life nor efficiency.|Only improvements are capitalized|The benefit is already used up|That is for some major overhauls that extend life
Higher inventory = lower cost = higher income.|The direction is reversed|Cost is lower, not higher|Assets are higher, not lower
42,000 ÷ 6 × 3 ÷ 12 = 1,750.|That is a full year|You left out salvage value|That is 9 months
NRV = 55 − 8 = 47 thousand, which is below cost.|That is cost, and NRV is lower|That is the price before costs|You subtracted the costs from cost
Goodwill is recorded only in a purchase.|Internally built goodwill is not recorded|You may not value your own brand|That is a gain on a sale
The discount is hidden interest spread over the term.|You will repay more, so it is not a gain|Not related to shares|It is spread, not immediate
The same amount over more years.|Raises the depreciable amount|Fewer years means a higher charge|Raises cost and is not a change in estimate`);
wen('b2', `
Contract, obligations, price, allocation, and the last step is recognition.|That is step four|That is step three|That is step two
900 × 200 ÷ 1,000 = 180.|That is the separate price before allocation|You gave all the discount to support|Not in proportion to separate prices
(15 − 1) × 10,000 = 140,000. Par value of 10,000 goes to common stock.|That is everything received|That is par value|You added par value instead of subtracting
(620 − 20) ÷ 200 = 3.00. Leaving out preferred dividends gives 3.10.|You left out preferred stock|You added preferred dividends|Not the result of the formula
Cash fell, and treasury stock is a debit account in equity that reduces it.|Cash went down, not up|There is no new liability|Both go down
As soon as the board declares, the company owes it.|That identifies who will receive it|That settles the liability|That is only a trading date
Currency translation is an OCI item. The others are in net income.|In net income|In net income|In net income as a separate item
Over time: 1,200 ÷ 12 × 4 = 400.|The service is not fully delivered yet|That is the remainder|You counted only 3 months
Control passed at the moment of delivery.|The benefit is used as it is provided, over time|The customer controls the work as it is done, over time|A continuing service over time
More shares and lower value, with the same total.|The total does not change|That is a stock dividend|No assets came in
300 + 90 − 35 = 355 thousand.|Issuing shares does not enter retained earnings|You left out dividends|That number has no basis in the solution
600 − 15 − 5 = 580 thousand.|That is the gross amount|You left out the discount|You added instead of subtracting
A company's dealings in its own shares create no income.|No gain on your own shares|Not an OCI item|Not financing income
150 + 20 = 170 thousand.|Dividends are not in comprehensive income|You left out OCI|You added dividends
Priority in dividends and liquidation.|Votes usually go with common stock|Dividends are not interest|That is true of all shareholders, not just preferred
With no future benefit it is an expense.|An asset needs a future benefit|Deferral needs a benefit too|A liability is about payment, not benefit
Variable consideration enters the price if it will probably not reverse.|A bonus is price, not a promise of service|That is revenue, not cost|Recognition is not tied to cash
10,000 × 96% = 9,600.|Expected returns are deducted|That is what is expected back|You added instead of subtracting
Two performance obligations: the license now and the updates over time.|Part is not performed yet|The license has been delivered|Cash is not the test
400 + 70 − 20 − 30 = 420. Stock dividends do not change the total.|You subtracted the stock dividend|You left out treasury stock|You left out treasury stock and subtracted the stock dividend
100,000 + 60,000 × 6 ÷ 12 = 130,000.|You counted the new shares for a full year|You left out the issue|You used 8 months instead of 6
It still has to deliver, so this is a liability.|Control has not passed yet|An asset arises when you perform before being paid|The customer has already paid
200 − 30 = 170 thousand.|The loss is inside net income|You added the loss|That is the loss only`);
wen('b3', `
The balance sheet uses total assets as the denominator. Sales are for the income statement.|That is for the income statement|Not a presentation base|Only part of assets
(800 − 520) ÷ 800 = 35%. The 65% is the cost percentage.|That is the cost percentage|That is profit over cost|Not the result of the formula
310 ÷ 250 = 124%. The 24% is growth.|That is the growth|Inverted|That is the change in thousands
Percentages remove the effect of size.|That needs a market price|That is the cash flow statement|That is the tax return
Gross margin fell from 42% to 38%. Nothing tells us total sales.|Cost rose, so the margin fell|Operating margin also fell by 4|Percentages do not show sales volume
75 ÷ 500 = 15%.|You divided by sales|You inverted the ratio|That is assets over sales
18 ÷ 120 = 15%.|You divided by the new year|That is the index, not the growth|That is the change in thousands, not the percentage
Every line as a percentage of sales.|That is horizontal analysis|That is an activity ratio|Not in vertical statements
A earns 10% and B earns 5%.|Its profit is larger in dollars but the margin is lower|10% is not the same as 5%|Percentage analysis exists for different sizes
Cost is growing faster than sales.|The opposite is true|An index above 100 means an increase|An index does not compare the two amounts
The total is 100% of assets.|That is liabilities|That is both sides together|It cannot be more than 100% here
If the base is small, any increase looks huge.|It needs more than one period|It works for all statements|It does not need market prices
The numerator is growing faster than the denominator.|The reverse|They would have to grow at the same rate|A ratio is not a growth rate
15 ÷ 50 = a 30% decrease.|You divided by the new year|That is the percentage remaining|That is the change in thousands
A share far above the industry is a sign of slow stock.|Not related to receivables|That is a liability percentage|That is the income statement
A large difference in size must be removed with percentages.|The sizes are already equal|That is a bank reconciliation|That is a tax review
40 thousand became 42 thousand.|The direction is reversed|Those are margin points, not income|That is 2% of 700 thousand`);
wen('b4', `
(40 + 60) ÷ 80 = 1.25. Inventory and prepaid items are left out.|That is the current ratio with everything|You removed prepaid items only|You removed inventory but kept prepaid items
The average is 100,000, so turnover is 600 ÷ 100 = 6.|You used ending inventory|You used beginning inventory|You divided by the sum of both inventories
The ratio is above 1, so taking the same amount from both raises it. Working capital is unchanged.|That is when the ratio is below 1|It stays the same only at 1|Assets and liabilities fell together
Leverage = reliance on debt.|Activity|Liquidity|Profitability
72 ÷ 360 = 20%. The 12% is ROA and the 8% is profit margin.|That is ROA|That is profit margin|That is equity over sales
Turnover is 9.125, and 365 ÷ 9.125 = 40 days.|That is the turnover, not the days|Not the result of the formula|Not the result of the formula
EBIT ÷ interest = 240 ÷ 40 = 6.|You used income after interest|You used net income|You divided by roughly the tax amount
5% × 2 × 1.8 = 18%. The 10% is ROA.|That is ROA|You left out asset turnover|You added instead of multiplying
Inventory is in the current ratio but not the quick ratio, so more of it separates them.|That turns into cash and does not lower the quick ratio|It has no effect on this relationship|That raises the quick ratio
Equity is 400, and 600 ÷ 400 = 1.5. The 0.60 is debt to assets.|That is over assets|Inverted|Assets over liabilities
240 ÷ 120 = 2.|You removed inventory, which gives the quick ratio|The ratio is inverted|Inventory over liabilities
The ratio is below 1, so taking the same amount from both lowers it.|That is when the ratio is above 1|It stays the same only at exactly 1|The payment does not bring it to 1
1,200 ÷ 800 = 1.5.|Inverted|No basis in the numbers|No basis in the numbers
365 ÷ 5 = 73.|You multiplied instead of dividing|Not based on 300 days|That is the turnover, not the days
More days payable = paying suppliers more slowly.|That is DSO|That is days in inventory|Those are leverage ratios
90 ÷ 750 = 12%.|Inverted: 750 ÷ 90|That comes from assets of 600 thousand|That is income in thousands, not a ratio
900 ÷ 300 = 3.|That is debt to equity|Inverted|Assets over liabilities
Inventory became cash: the current ratio is the same and the quick ratio rose.|That lowers the quick ratio|That changes both|That raises both
Leverage magnifies gains and losses.|It raises the risk of default|Interest goes up|No certain effect on liquidity
(800 − 480 − 200) ÷ 800 = 15%.|That is gross margin|That is the expense percentage|That is the cost percentage
450 ÷ 750 = 60%.|That is debt to equity|That is the equity percentage|Inverted
Lower turnover = more days to collect.|Tightening usually raises turnover|That is inventory turnover|Delay raises the risk of bad debts
24 ÷ 8 = 3.|Inverted|You subtracted instead of dividing|You multiplied the two ratios
36 ÷ 3 = 12.|You multiplied instead of dividing|Inverted|You subtracted instead of dividing
1.60 ÷ 4.00 = 40%.|That is the retention rate|Inverted|No basis in the numbers
A short-term lender cares about payment soon.|That matters to an owner|That matters to a market investor|That is profitability, not liquidity
Receivables +9 and inventory −6, a net +3 thousand.|Receivables rose more|Profit entered current assets|The rise in receivables increases the ratio
The average is 50,000, and 600 ÷ 50 = 12.|You used the ending balance|You used the beginning balance|You divided by the sum
Assets earn more than debt costs, and the difference goes to owners.|That is if the cost is above 9%|Debt would raise the ratio|Risk would go up
Most current assets are slow-moving inventory.|That is strong liquidity|Those are good signs|Those are good signs
(48 − 8) ÷ 250 = 16%.|You left out preferred dividends|You added preferred dividends|That is preferred dividends over equity
200 ÷ 600 = 0.33.|That is the old ratio|You changed debt only|You changed equity only`);
