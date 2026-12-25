/* English for the worked problems [title, question, tip, middle scenes], flash cards, journal notes and number-template notes, all in the same order as the Arabic */
const SEN = {
v1: ['Cash from operations', 'Net income is 120,000, depreciation 18,000, gain on sale of equipment 6,000, receivables rose 9,000, and payables rose 7,000. What is cash from operations?', 'An asset went up? Subtract. A liability went up? Add.', ['Always start with net income: 120,000.', 'Depreciation reduced income without any cash leaving, so add it back: plus 18,000.', 'The gain is inside income, but its money belongs in investing. Subtract it: minus 6,000.', 'Receivables rose, which means sales not yet collected: minus 9,000.', 'Payables rose, which means we have not paid yet: plus 7,000. The result is 130,000.']],
v2: ['EOQ and reorder point', 'Annual demand is 14,400 units over 360 days, order cost is 50, holding cost is 4 per unit a year, lead time is 6 days, and safety stock is 80. What is the economic order quantity? In the video we also find the reorder point.', 'Safety stock belongs in the reorder point, not in the economic order quantity.', ['Start with the quantity. On top: two times annual demand times order cost. That is 1,440,000.', 'Divide by the holding cost of 4: the result is 360,000.', 'Take the square root: 600 units per order.', 'The reorder point needs daily demand: 14,400 over 360 is 40.', 'Multiply by 6 days of lead time and add safety stock of 80: 320 units.']],
v3: ['Double-declining balance depreciation', 'A machine costs 60,000, with salvage value of 6,000 and a life of 5 years. What is third-year depreciation using double-declining balance?', 'Salvage value is a floor for book value, not part of the calculation.', ['The rate is two over the life: two over five is 40%.', 'Year one: 60,000 times 40% is 24,000. Salvage value is not subtracted here.', 'Book value is now 36,000. Year two: 14,400.', 'Book value is now 21,600. Year three: 8,640.', 'Check that we did not go below salvage: 12,960 is more than 6,000. Good.']],
v4: ['Cost of goods sold with FIFO and LIFO', 'Beginning inventory is 50 units at 20. Purchases are 80 units at 22, then 70 units at 25. 150 units are sold. What is cost of goods sold with FIFO?', 'Check your answer: cost of goods sold plus ending inventory must equal goods available for sale.', ['Available for sale: 1,000 plus 1,760 plus 1,750. The total is 4,510.', 'With FIFO the oldest go out first: 50 units at 20 is 1,000.', 'Then 80 units at 22 is 1,760. That makes 130 units out.', '20 units remain from the last purchase at 25: 500. The total is 3,260.', 'For comparison, LIFO: 70 at 25 and 80 at 22. The total is 3,510, higher because prices are rising.']],
v5: ['Allocating a contract price', 'A 2,400 contract includes a device that sells alone for 1,800, installation for 300, and one year of maintenance for 900. The device was delivered and installed on October 1, and maintenance began the same day. How much revenue is earned by December 31?', 'The remaining 540 of maintenance stays as a contract liability, not revenue.', ['Total of the separate prices: 1,800 plus 300 plus 900 is 3,000.', 'The contract price is 80% of that total: 2,400 over 3,000.', 'The device is 1,440 and installation is 240. Both are finished, so both are fully recognized: 1,680.', 'Maintenance gets 720 for the year. 3 of 12 months have passed: 180.', 'Revenue this year: 1,680 plus 180 is 1,860.']],
v6: ['Liquidity and the collection cycle', 'Cash is 30,000, receivables 60,000, inventory 90,000, and current liabilities 75,000. Credit sales are 547,500. Receivables were the same at the start and end of the year. What is the average collection period in days?', 'Compare the days with your credit terms. If you give customers 30 days, 40 is late.', ['Start with the current ratio: 180,000 over 75,000 is 2.4.', 'The quick ratio leaves out inventory: 90,000 over 75,000 is 1.2.', 'The big gap between them means liquidity depends on inventory.', 'Receivables turnover: 547,500 over 60,000 is 9.125 times.', 'Collection days: 365 over 9.125 is 40 days.']],
v7: ['DuPont analysis', 'Sales are 1,000,000, net income 60,000, assets 500,000, and equity 200,000. What is return on equity, in percent?', 'A large part of the 30% comes from debt, not from efficiency. That adds risk.', ['Profit margin: 60,000 over one million is 6%.', 'Asset turnover: one million over 500,000 is 2 times.', 'Return on assets: 6% times 2 is 12%.', 'Equity multiplier: 500,000 over 200,000 is 2.5.', 'Return on equity: 12% times 2.5 is 30%.']],
v8: ['Flexible budget variances', 'Budget: 10,000 units, price 12, variable cost 7, fixed cost 30,000. Actual: 11,000 units and actual income of 22,000. What is the flexible budget variance?', 'Income beat the budget by 2,000, but an efficiency or price problem is hiding behind the extra volume.', ['Contribution per unit: 12 minus 7 is 5.', 'Static budget income: 50,000 minus 30,000 is 20,000.', 'Flexible budget income at 11,000 units: 55,000 minus 30,000 is 25,000.', 'Volume variance: 25,000 minus 20,000. 5,000 favorable.', 'Flexible budget variance: 22,000 minus 25,000. 3,000 unfavorable.']],
v9: ['From sales to material purchases', 'Sales are 8,000 units. Desired ending finished goods are 1,200 and beginning are 700. Each unit needs 2 kilos. Desired ending materials are 3,000 kilos and beginning are 2,500. How many kilos do we buy?', 'Convert units to kilos after you finish the production calculation, not before.', ['Production first: 8,000 of sales plus 1,200 ending.', 'Subtract beginning inventory of 700: production is 8,500 units.', 'Materials needed for production: 8,500 times 2 is 17,000 kilos.', 'Add the desired ending 3,000: that makes 20,000.', 'Subtract the 2,500 on hand: we buy 17,500 kilos.']],
v10: ['Cash budget and borrowing', 'May sales are 90,000 and June sales 120,000. Collections are 60% in the same month and 40% in the next. June cash payments are 125,000, and separately there is depreciation of 10,000. Cash on June 1 is 15,000 and the minimum is 20,000. How much do we borrow?', 'Borrowing covers the shortage and the minimum balance together, not the shortage alone.', ['Collections from June sales: 60% of 120,000 is 72,000.', 'Collections from May sales: 40% of 90,000 is 36,000. The total is 108,000.', 'Available: 15,000 of opening cash plus 108,000 is 123,000.', 'Payments are 125,000 in cash. Depreciation is separate, so we ignore it. The shortage is 2,000.', 'To reach 20,000 we borrow 22,000.']],
v11: ['Splitting cost with high-low', 'January: 4,000 hours at 29,000. February: 6,500 hours at 41,500. March: 6,000 hours at 42,000. What cost do we expect at 5,000 hours?', 'The exam puts a higher cost in a month with less activity. Follow the activity.', ['Choose by hours: the highest is February at 6,500, not March, even though March costs more.', 'Change in cost: 41,500 minus 29,000 is 12,500.', 'Over a change of 2,500 hours: variable cost is 5 per hour.', 'Fixed cost from January: 29,000 minus 20,000 is 9,000.', 'At 5,000 hours: 9,000 plus 25,000 is 34,000.']],
v12: ['Applying overhead', 'Budgeted overhead is 540,000 for 30,000 hours. Actual is 31,000 hours and overhead of 550,000. By how much was overhead over or underapplied?', 'The rate: budgeted over budgeted. Applying: the rate times actual.', ['The rate is budgeted over budgeted: 540,000 over 30,000 is 18.', 'Apply it to actual hours: 18 times 31,000 is 558,000.', 'Compare with the actual 550,000.', 'Applied is higher by 8,000, so overhead is overapplied.', 'If the difference is small, close it by reducing cost of goods sold.']],
v13: ['Material and labor variances', 'Standard: 3 kilos per unit at 8, and half an hour at 24. Actual: 2,000 units, 6,300 kilos at 7.80, and 1,050 hours at 25. What is the materials efficiency variance?', 'Cheaper material, more waste, and more hours: material quality is the likely cause.', ['Allowed for actual output: 2,000 times 3 is 6,000 kilos, and 1,000 hours.', 'Material price: minus 0.20 times 6,300. 1,260 favorable.', 'Material efficiency: 300 extra kilos times 8. 2,400 unfavorable.', 'Labor rate: 1 times 1,050. 1,050 unfavorable.', 'Labor efficiency: 50 hours times 24. 1,200 unfavorable.']],
v14: ['Breakeven and after-tax profit', 'Price is 40, variable cost 24, fixed cost 96,000, and the tax rate is 20%. You want an after-tax profit of 51,200. How many units must you sell?', 'Divide by one minus the tax rate. Do not multiply by one plus the tax rate.', ['Contribution margin: 40 minus 24 is 16.', 'Breakeven: 96,000 over 16 is 6,000 units.', 'Convert the target to before tax: 51,200 over 0.80 is 64,000.', 'Add fixed cost and the target: 160,000.', 'Over 16: 10,000 units. The margin of safety is 40%.']]
};
const CEN = `Record revenue when earned and expense when incurred, whatever happens to cash
An expense is recorded in the same period as the revenue it helped earn
The assumption that the company will continue its activity
Information is material if leaving it out would affect a user's decision
A list of account balances that checks debits equal credits
Cash received in advance: a liability
An expense incurred but not yet paid
An account that reduces another account, such as accumulated depreciation
Separating authorization, recording, custody, and reconciliation
The risk that controls fail to prevent or detect a material misstatement
Customers pay to a box run by the bank, to speed up collection
The quantity that minimizes total ordering and holding cost
Extra inventory that protects against running out
Days in inventory + days to collect − days to pay
Expected selling price less costs to complete and sell
A reserve that reduces receivables to the amount expected to be collected
First in, first out: remaining inventory is the most recent
Acquisition price above the fair value of net assets; not amortized under GAAP for public companies
A promise in a contract to transfer a distinct good or service
Shares the company bought back from the market; reduces equity
The amount paid above the par value of the share
Every line as a percentage of sales or of total assets
Cash, marketable securities, and receivables ÷ current liabilities
EBIT ÷ interest expense
Total assets ÷ equity, a measure of leverage
Overstating cost or understating revenue to make the target easy
The employee's goals match the company's goals
The complete budget: operating and financial
A budget adjusted to the actual activity level
A budget that adds a new period each time one ends
Every item is justified from zero each cycle
The activity range in which cost behavior holds true
A projected financial statement
Anything whose cost you want to measure
Direct materials + direct labor
Direct labor + manufacturing overhead
A cost expensed in its period that never enters inventory
Actual materials and labor, with overhead at a predetermined rate
Partly finished units expressed as whole units
Allocating overhead by activities and what drives them
Applied overhead is less than actual
(Actual price − standard price) × actual quantity
(Actual quantity − standard quantity allowed) × standard price
Focusing only on the variances that matter
Income less the required return on assets
Sales less variable costs
Actual sales less breakeven sales
A cost already incurred that no decision will change
The benefit of the best alternative you gave up
The cost of producing one more unit
Pressure, opportunity, and rationalization
Stealing or misusing company assets
Hiding a stolen payment with a later payment
Inflating a balance by using the clearing time between banks
Management bypassing the controls it set
IMA standard: skill, following the law, and accuracy
IMA standard: no disclosure unless authorized or legally required
IMA standard: avoiding conflicts of interest
IMA standard: fair and objective disclosure
The behavior of top management that sets the control culture
The business's accounts are kept apart from the owner's
Revenue earned but not yet received
A balance sheet account that is not closed at year-end
An entry with more than one debit or credit
The risk of misstatement before considering controls
High but not absolute assurance
A balance that must stay at the bank as a loan condition
Grouping receivables by how late they are, to estimate bad debts
The inventory level at which you place an order
A drop in value when book value cannot be recovered and exceeds fair value
Spreading the cost of an intangible asset over its life
Accelerated depreciation at twice the straight-line rate on book value
Received from the customer before the obligation is performed
Part of the price that depends on a future event, such as a bonus
A distribution of shares that does not change total equity
Net income + other comprehensive income
This year's amount ÷ base year × 100
ROE = margin × asset turnover × equity multiplier
365 ÷ receivables turnover
Top management sets the numbers and passes them down
Managers take part in setting the numbers
Actual less flexible budget
Flexible budget less static budget
Spending on a long-term asset
The unit used to evaluate activities in zero-based budgeting
Splitting fixed and variable cost using the highest and lowest activity
A cost that jumps when activity passes a limit
The factor that causes the cost
Budgeted overhead ÷ budgeted base
The cost of production finished during the period
Budgeted fixed overhead less applied
Standard per unit × actual output
Contribution less the segment's direct fixed costs
Responsible for profit and invested assets
A future cost that differs between alternatives
The point where joint products separate
Stealing cash before it is recorded
A secret payment in return for a purchasing decision
A confidential channel for reporting violations
A personal interest that affects a professional decision`.split('\n');
const JEN = `Cash went up with a debit and equity went up with a credit.
An asset went up and a liability went up. No cash yet.
A loan is a liability, not revenue.
Revenue is earned even if cash has not arrived.
Revenue was recorded earlier. Now one asset replaces another.
The service is not performed yet, so this is a liability.
The liability went down and revenue was earned. No cash.
It stays an asset until time passes.
The asset turns into an expense over time.
An expense incurred but not yet paid.
The expense was already recorded. Now we settle the liability.
We use accumulated depreciation, not the asset account.
Accrued interest does not change the loan principal.
Used = 5,000 − 1,400 = 3,600.
Two entries in one: sales revenue, and goods leaving at cost.
We record it in the allowance because we do not yet know which customer.
The expense was already recorded in the estimate.
Par value goes to common stock and the excess to additional paid-in capital.
The liability begins on the declaration date.
We settle the liability with cash.
Treasury stock reduces equity and is not a loss.
Book value is 6,000, so the gain is 1,500.
Book value is 7,000, so the loss is 2,000.
Only 2,100 of the payment reduces the loan.
Goods are an asset until they are sold.
The discount of 2% × 9,000 = 180 reduces inventory cost.
Direct items go straight to work in process.
Applying moves cost from overhead to work in process.
From work in process to finished goods. Cost of sales comes when they are sold.
Accrued revenue: an asset and revenue.`.split('\n');
const GWEN = `You added instead of subtracting|That is liabilities|Arithmetic slip
That is what is still an asset|That is the full payment|That is one month
Signs of receivables and payables are reversed|A drop in payables is subtracted|You left out depreciation
You left out safety stock|You subtracted safety stock|You added a day of lead time
You left out salvage value|You added salvage value|That is twice straight-line
That is the cost percentage|Arithmetic slip|You divided profit by cost
You included inventory|Cash only|Receivables and inventory without cash
That is at the static budget volume|You left out fixed cost|You changed fixed cost with volume
You reversed the signs|You added both inventories|You did not subtract beginning
That is variable cost at the lowest activity|That is the change in cost|Arithmetic slip
Applied is less than actual|You compared with budgeted overhead|That is only the effect of the hours
You used more, so it is unfavorable|You used the actual price|That is the price variance
That is the required return|That is the whole income|Arithmetic slip
You divided by price|You divided by variable cost|You added 20% for no reason
That is breakeven only|You subtracted the target profit|You divided by price
You added dividends|You left out contributions|You left out dividends
That is only the change in equity|You subtracted dividends from the change|You added dividends twice
That is still a liability|That is all the cash received|That is one month
You left out the ending balance|You left out the beginning balance|You added the ending balance
That is gross profit|You left out cost of goods sold|You added the expenses
That is only the net change|You added investing|You subtracted financing
You added days payable|You left out days payable|You reversed the signs
You left out the discount|You added the discount|You took an extra 10%
You left out the 2|You doubled the answer|That is average inventory
That is the first year|That is straight-line|That is book value
That is the target balance|Add only if the balance is a debit|That is the old balance
That is the selling price|You compared with original cost|That is book value
You used the first price for everything|You used the last price for everything|That is the weighted average
That is the separate price before allocation|You gave the whole discount to the service|You split the price in half
You left out preferred dividends|You added preferred dividends|You divided by twice the shares
That is everything received|That is par value|You added par value
That is the index, not the growth|You divided by the new year|Half of the rate
That is the share of other assets|You inverted the ratio|Half of the ratio
That is the turnover|You doubled the answer|You multiplied instead of dividing
That is ROA|You subtracted from 100|You doubled the answer
That is over assets|Inverted|That is the equity multiplier
You used income after interest|You used net income|You added interest
The direction is reversed|You doubled the difference|That is the whole variable cost
Average cost at the low point|Average cost at the high point|Arithmetic slip
You reversed the inventories|You ignored inventory|You left out beginning inventory
You left out the rest of March|That is April sales|You swapped the percentages
You covered only the shortage|That is only the minimum|You left out the opening balance
That is prime cost|That is the full cost|Materials + overhead
You treated the rest as complete|You left out work in process|You used the unfinished percentage
You reversed beginning and ending|You ignored work in process|You added everything
That is the budgeted amount|You added the extra hours without the rate|The direction is reversed
The direction is reversed|That is the whole standard cost|That is the whole actual cost
The direction is reversed|You doubled the difference|That is the whole standard cost
Higher output is favorable, and the reverse|That is the whole budget|That is the unit difference without the rate
That is profit margin|That comes from asset turnover|Arithmetic slip
That is contribution margin|You added common costs|You subtracted common costs too
That is the breakeven percentage|You divided by breakeven sales|Half of the ratio
You divided by the variable percentage|You multiplied instead of dividing|You added fixed cost to the answer
You included fixed cost|That is all the revenue|That is the allocated fixed cost
You did not convert profit to before tax|That is breakeven only|You multiplied by (1 + tax)`.split('\n').map(x => x.split('|'));
