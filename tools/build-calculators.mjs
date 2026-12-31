/* ===================================================================
   build-calculators.mjs
   -------------------------------------------------------------------
   Generates the 14 standalone calculator pages and rewrites the hub
   page (calculate-your-hustle.html) to match.

   RUN:  node tools/build-calculators.mjs
         node tools/build-calculators.mjs --check   (writes nothing)

   WHY A GENERATOR AND NOT 14 HAND-WRITTEN FILES
   Every page carries the same sidebar, the same footer hooks, the
   same schema shape and the same disclaimer. Hand-maintaining that
   across 15 files is how one page ends up with a stale nav and a
   canonical pointing at the wrong URL. The prose lives in
   calc-content.mjs; nothing here needs editing to change wording.

   WHAT IT DOES NOT DO
   Footers. tools/stamp-footers.mjs owns those and must run after
   this. The template emits the FOOTER:START/END markers empty and
   the stamper fills them.
   =================================================================== */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CALCS, STAGES, NEAR } from './calc-content.mjs';
import { BUSINESS } from './calc-widgets-business.mjs';
import { navFor } from './nav-template.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://hustlin.org';
const CHECK = process.argv.includes('--check');
const FRESH = process.argv.includes('--fresh');
const R = (p) => readFileSync(join(ROOT, p), 'utf8');

/* THE SHARED NAV, EMITTED ALREADY STAMPED. Added 2026-08-10.

   This template used to write its own two-line <nav> with just the logo in it,
   and no NAV:START / NAV:END markers around it. Every calculator rebuild
   therefore un-stamped all fifteen pages, and the next deploy stopped at stage
   2a00b with "a nav block is stale or missing". Nothing looked wrong in a
   browser — the nav rendered, it just was not owned by stamp-nav.mjs any more —
   so it was only ever caught by the gate, and the fix was a --migrate step
   nobody remembers until the deploy fails.

   Reading nav.template.html here, with the same markers stamp-nav.mjs uses,
   means the pages come out of the builder already correct and
   `stamp-nav.mjs --check` passes with no extra step. The two must stay
   byte-identical: stamp-nav compares the block against this same file, so if
   the marker strings below ever drift from the ones in stamp-nav.mjs, every
   calculator page fails the gate at once. */
const NAV_BLOCK = '<!-- NAV:START -->\n' + navFor(0) + '\n<!-- NAV:END -->';

/* `quickTable` on a CALCS entry emits an optional reference table straight
   after the worked example: { h, intro, body }. `body` is raw HTML and should
   use class="cyh-tbl", which calculators.css already styles.

   WHY IT EXISTS. Search Console showed people arriving at the utilization page
   on pure arithmetic — "what is 30 of 2000 credit limit", "30 of 400 credit
   limit", "30 of 1000 credit limit". A JavaScript widget cannot win those:
   Google needs the answer as text in the HTML. A static lookup table can.
   Use it for any calculator whose queries include the sum itself.

   Optional. Omit it and nothing renders. */

/* `extraScript` on a CALCS entry emits a second <script> after
   calculators.js. The Business group uses it for calculators-business.js,
   which is loaded only where it is needed rather than adding 10KB to every
   personal-finance page. It must load AFTER calculators.js, which is where
   window.CYH comes from. The root *.js glob in deploy-site.ps1 step 10 picks
   the file up automatically; no allowlist edit is needed. */

/* ---------- current rates, baked at build time ---------------------
   Same principle as the Markets pages: the number goes into static
   HTML so a crawler sees "6.69%" as text on first fetch, and the cost
   is paid per build rather than per visitor. The 30-year rate comes
   from the FRED series MORTGAGE30US already collected in the market
   snapshot; there is no second API call and no client-side fetch.

   Since 2026-12-23 the 30-year rate also sits in an MKT:mortgageRate block that
   the daily GitHub Action rewrites (renderMortgageRate in
   inject-market-data.mjs; keep the two markups the same). calculators.js copies
   data-rate into the rate field, so the page and the default never disagree.
   The auto rate is still typed in below: check it against FRED BRMALR0102. */
let RATES = {
  mortgage30: { value: 7.15, date: '2026-12-17', src: 'FRED MORTGAGE30US (Freddie Mac PMMS)' },
  auto60:     { value: 7.05, date: '2026-12-16', src: 'Bankrate Monitor national index (FRED BRMALR0102), 60-month new car' }
};
try {
  const snap = JSON.parse(R('tools/.market-snapshot.json'));
  const m = snap.figures && snap.figures.mortgage30;
  if (m && isFinite(m.value)) RATES.mortgage30 = { value: m.value, date: m.date, src: RATES.mortgage30.src };
} catch { /* fall back to the literals above */ }

const esc = (s) => String(s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const strip = (s) => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/* ---------- the three new calculator widgets ---------------------- */
const STATE_OPTIONS = ('Alabama Alaska Arizona Arkansas California Colorado Connecticut Delaware ' +
 'District of Columbia|Florida Georgia Hawaii Idaho Illinois Indiana Iowa Kansas Kentucky Louisiana Maine ' +
 'Maryland Massachusetts Michigan Minnesota Mississippi Missouri Montana Nebraska Nevada|New Hampshire|' +
 'New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio Oklahoma Oregon Pennsylvania ' +
 'Rhode Island|South Carolina|South Dakota|Tennessee Texas Utah Vermont Virginia Washington ' +
 'West Virginia|Wisconsin Wyoming').split(/[ |]/).filter(Boolean);
/* the split above mangles two-word states; rebuild explicitly */
const STATES = ['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware',
 'District of Columbia','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky',
 'Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana',
 'Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota',
 'Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas',
 'Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming'];

const NEW_SECTIONS = {
withhold: `<section class="cyh-tool" id="withhold">
  <span class="cyh-num">Calculator 02</span>
  <h2>Paycheck Calculator</h2>
  <p class="cyh-sub">What actually lands in your account. Real 2027 federal brackets, the real Social Security wage base, and your state's own rates.</p>
  <div class="cyh-grid">
    <div>
      <div class="cyh-field">
        <label for="cyh-whYear">Tax year</label>
        <select id="cyh-whYear" onchange="cyhWithhold()">
          <option value="2027" selected>2027 (paychecks from January 2027)</option>
          <option value="2026">2026</option>
        </select>
        <div class="cyh-hint">Federal brackets, standard deduction and Social Security wage base for that year.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-whGross">Gross pay per period</label>
        <input type="number" id="cyh-whGross" value="2308" oninput="cyhWithhold()">
        <div class="cyh-hint">Before any deductions &mdash; not what hits your account.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-whFreq">Pay frequency</label>
        <select id="cyh-whFreq" onchange="cyhWithhold()">
          <option value="weekly">Weekly (52 per year)</option>
          <option value="biweekly" selected>Every two weeks (26)</option>
          <option value="semimonthly">Twice a month (24)</option>
          <option value="monthly">Monthly (12)</option>
          <option value="annual">Annual salary</option>
        </select>
      </div>
      <div class="cyh-field">
        <label for="cyh-whStatus">Filing status</label>
        <select id="cyh-whStatus" onchange="cyhWithhold()">
          <option value="single" selected>Single</option>
          <option value="joint">Married filing jointly</option>
          <option value="hoh">Head of household</option>
        </select>
      </div>
    </div>
    <div>
      <div class="cyh-field">
        <label for="cyh-whState">State</label>
        <select id="cyh-whState" onchange="cyhWithhold()">
${STATES.map(s => `          <option value="${s}"${s === 'Tennessee' ? ' selected' : ''}>${s}</option>`).join('\n')}
        </select>
        <div class="cyh-hint">Local income tax (NYC, Philadelphia, most of Ohio) is not included. State figures use 2026 law plus changes already enacted for 2027.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-wh401k">401(k) contribution (% of pay)</label>
        <input type="number" id="cyh-wh401k" value="0" step="1" oninput="cyhWithhold()">
        <div class="cyh-hint">Cuts income tax but not Social Security or Medicare.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-whHealth">Health premium per period ($)</label>
        <input type="number" id="cyh-whHealth" value="0" oninput="cyhWithhold()">
      </div>
      <div class="cyh-field">
        <label for="cyh-whExtra">Extra federal withholding per period ($)</label>
        <input type="number" id="cyh-whExtra" value="0" oninput="cyhWithhold()">
      </div>
    </div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat gold"><b id="cyh-whNet">$0</b><span>Take-Home Per Check</span></div>
    <div class="cyh-stat"><b id="cyh-whFed">$0</b><span>Federal Income Tax</span></div>
    <div class="cyh-stat"><b id="cyh-whFica">$0</b><span>Social Security + Medicare</span></div>
    <div class="cyh-stat"><b id="cyh-whStateTax">$0</b><span>State Income Tax</span></div>
    <div class="cyh-stat"><b id="cyh-whRate">&ndash;</b><span>Effective Tax Rate</span></div>
    <div class="cyh-stat pos"><b id="cyh-whAnnual">$0</b><span>Take-Home Per Year</span></div>
  </div>
  <div class="cyh-msg" id="cyh-whMsg" style="display:none"></div>
</section>`,

/* SSI and work (2026-12-26). Federal rules for an adult: 20 CFR 416.1112 and
   416.1124. The yearly numbers live in SSI_2027 in calculators.js and in the
   copy in calc-content.mjs. Every January: check ssa.gov/oact/cola/SSI.html
   and studentEIE.html, then change both. */
billfirst: `<section class="cyh-tool" id="billfirst">
  <span class="cyh-num">Calculator 00</span>
  <h2>Which Bill First</h2>
  <p class="cyh-sub">Not enough to pay everything? Put in what you have and what is due before your next check.</p>
  <div class="cyh-grid">
    <div>
      <div class="cyh-field">
        <label for="cyh-bfCash">Money you have right now ($)</label>
        <input type="number" id="cyh-bfCash" value="1500" min="0" inputmode="decimal" oninput="cyhBillFirst()">
      </div>
      <div class="cyh-field">
        <label for="cyh-bfFood">Food and medicine ($)</label>
        <input type="number" id="cyh-bfFood" value="300" min="0" inputmode="decimal" oninput="cyhBillFirst()">
      </div>
      <div class="cyh-field">
        <label for="cyh-bfHome">Rent or mortgage ($)</label>
        <input type="number" id="cyh-bfHome" value="950" min="0" inputmode="decimal" oninput="cyhBillFirst()">
      </div>
      <div class="cyh-field">
        <label for="cyh-bfPower">Power, heat and water ($)</label>
        <input type="number" id="cyh-bfPower" value="180" min="0" inputmode="decimal" oninput="cyhBillFirst()">
      </div>
    </div>
    <div>
      <div class="cyh-field">
        <label for="cyh-bfCar">Car payment, insurance, gas or bus pass ($)</label>
        <input type="number" id="cyh-bfCar" value="240" min="0" inputmode="decimal" oninput="cyhBillFirst()">
        <div class="cyh-hint">What gets you to work.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-bfCourt">Child support and court payments ($)</label>
        <input type="number" id="cyh-bfCourt" value="0" min="0" inputmode="decimal" oninput="cyhBillFirst()">
      </div>
      <div class="cyh-field">
        <label for="cyh-bfRest">Cards, medical bills, old debts ($)</label>
        <input type="number" id="cyh-bfRest" value="220" min="0" inputmode="decimal" oninput="cyhBillFirst()">
        <div class="cyh-hint">What they want from you now, not the whole balance.</div>
      </div>
    </div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat"><b id="cyh-bfOwed">$1,890</b><span>Due Now</span></div>
    <div class="cyh-stat neg"><b id="cyh-bfShort">$390</b><span>Short</span></div>
    <div class="cyh-stat pos"><b id="cyh-bfLeft">$0</b><span>Left Over</span></div>
  </div>
  <table class="cyh-tbl">
    <thead><tr><th>Pay in this order</th><th>Put toward it</th><th>Still short</th></tr></thead>
    <tbody id="cyh-bfRows"></tbody>
  </table>
  <div class="cyh-msg" id="cyh-bfMsg"></div>
  <button type="button" class="cyh-add" style="margin-top:14px" onclick="cyhSend(this,'Not enough to pay every bill? This free tool shows which one to pay first. No account: hustlin.org/which-bill-first-calculator')">Copy a message to send someone (none of your numbers)</button>
</section>`,
refund: `<section class="cyh-tool" id="refund">
  <span class="cyh-num">Calculator 00</span>
  <h2>Tax Refund Planner</h2>
  <p class="cyh-sub">Put in the refund you expect and what each problem would take to fix. It fills the list from the top, worst problem first.</p>
  <div class="cyh-grid">
    <div>
      <div class="cyh-field">
        <label for="cyh-rfAmt">The refund you expect ($)</label>
        <input type="number" id="cyh-rfAmt" value="2900" min="0" inputmode="decimal" oninput="cyhRefund()">
      </div>
      <div class="cyh-field">
        <label for="cyh-rfHold">Are you claiming the Earned Income Tax Credit or the Additional Child Tax Credit?</label>
        <select id="cyh-rfHold" onchange="cyhRefund()">
          <option value="no" selected>No, or not sure</option>
          <option value="yes">Yes</option>
        </select>
      </div>
      <div class="cyh-field">
        <label for="cyh-rfHome">Back rent or mortgage ($)</label>
        <input type="number" id="cyh-rfHome" value="1200" min="0" inputmode="decimal" oninput="cyhRefund()">
        <div class="cyh-hint">What it takes to stop the eviction or foreclosure. Ask, it may not be the full amount.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-rfPower">Power, heat or water shutoff ($)</label>
        <input type="number" id="cyh-rfPower" value="260" min="0" inputmode="decimal" oninput="cyhRefund()">
      </div>
      <div class="cyh-field">
        <label for="cyh-rfCar">Car, insurance or license you need for work ($)</label>
        <input type="number" id="cyh-rfCar" value="340" min="0" inputmode="decimal" oninput="cyhRefund()">
      </div>
    </div>
    <div>
      <div class="cyh-field">
        <label for="cyh-rfCourt">Child support and court payments ($)</label>
        <input type="number" id="cyh-rfCourt" value="0" min="0" inputmode="decimal" oninput="cyhRefund()">
      </div>
      <div class="cyh-field">
        <label for="cyh-rfKeep">Money to keep in savings ($)</label>
        <input type="number" id="cyh-rfKeep" value="500" min="0" inputmode="decimal" oninput="cyhRefund()">
        <div class="cyh-hint">Even $300 can stop the next flat tire from starting this over.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-rfPayday">Payday or title loan ($)</label>
        <input type="number" id="cyh-rfPayday" value="400" min="0" inputmode="decimal" oninput="cyhRefund()">
      </div>
      <div class="cyh-field">
        <label for="cyh-rfYou">Something you need or enjoy ($)</label>
        <input type="number" id="cyh-rfYou" value="100" min="0" inputmode="decimal" oninput="cyhRefund()">
        <div class="cyh-hint">Yes, on purpose. A plan with nothing in it for you tends not to last.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-rfSmall">One small debt you can finish ($)</label>
        <input type="number" id="cyh-rfSmall" value="100" min="0" inputmode="decimal" oninput="cyhRefund()">
      </div>
    </div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat pos"><b id="cyh-rfFixed">3 of 3</b><span>Emergencies Closed</span></div>
    <div class="cyh-stat gold"><b id="cyh-rfKept">$500</b><span>Kept In Savings</span></div>
    <div class="cyh-stat neg"><b id="cyh-rfShort">$0</b><span>Still Short</span></div>
  </div>
  <table class="cyh-tbl">
    <thead><tr><th>Where it goes</th><th>Amount</th><th>Still short</th></tr></thead>
    <tbody id="cyh-rfRows"></tbody>
  </table>
  <div class="cyh-msg" id="cyh-rfMsg"></div>
  <button type="button" class="cyh-add" style="margin-top:14px" onclick="cyhSend(this,'Getting a tax refund and behind on bills? This free tool shows what to pay first. No account: hustlin.org/refund-planner-calculator')">Copy a message to send someone (none of your numbers)</button>
</section>`,
raise: `<section class="cyh-tool" id="raise">
  <span class="cyh-num">Calculator 00</span>
  <h2>Raise and Benefits</h2>
  <p class="cyh-sub">For Tennessee. See about what a raise or more hours does to SNAP, child care help and TennCare. Uses the amounts for October 2026 to September 2027.</p>
  <div class="cyh-grid">
    <div>
      <div class="cyh-field">
        <label for="cyh-tnPay">Hourly pay now ($)</label>
        <input type="number" id="cyh-tnPay" value="15" min="0" inputmode="decimal" oninput="cyhRaise()">
      </div>
      <div class="cyh-field">
        <label for="cyh-tnHrs">Hours a week now</label>
        <input type="number" id="cyh-tnHrs" value="32" min="0" inputmode="decimal" oninput="cyhRaise()">
      </div>
      <div class="cyh-field">
        <label for="cyh-tnPay2">Hourly pay after ($)</label>
        <input type="number" id="cyh-tnPay2" value="17" min="0" inputmode="decimal" oninput="cyhRaise()">
      </div>
      <div class="cyh-field">
        <label for="cyh-tnHrs2">Hours a week after</label>
        <input type="number" id="cyh-tnHrs2" value="32" min="0" inputmode="decimal" oninput="cyhRaise()">
      </div>
      <div class="cyh-field">
        <label for="cyh-tnSize">People in your household</label>
        <select id="cyh-tnSize" onchange="cyhRaise()">
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3" selected>3</option>
          <option value="4">4</option>
          <option value="5">5</option>
          <option value="6">6</option>
          <option value="7">7</option>
          <option value="8">8</option>
        </select>
      </div>
      <div class="cyh-field">
        <label for="cyh-tnOther">Other income a month ($)</label>
        <input type="number" id="cyh-tnOther" value="0" min="0" inputmode="decimal" oninput="cyhRaise()">
        <div class="cyh-hint">Child support, SSI, SSDI, unemployment. Leave out SNAP.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-tnOlder">Is anyone 60 or older, or getting disability?</label>
        <select id="cyh-tnOlder" onchange="cyhRaise()">
          <option value="no" selected>No</option>
          <option value="yes">Yes</option>
        </select>
      </div>
    </div>
    <div>
      <div class="cyh-field">
        <label for="cyh-tnSnap">Do you get SNAP (food stamps)?</label>
        <select id="cyh-tnSnap" onchange="cyhRaise()">
          <option value="no">No</option>
          <option value="yes" selected>Yes</option>
        </select>
      </div>
      <div class="cyh-field">
        <label for="cyh-tnHome">Rent plus utilities a month ($)</label>
        <input type="number" id="cyh-tnHome" value="1100" min="0" inputmode="decimal" oninput="cyhRaise()">
      </div>
      <div class="cyh-field">
        <label for="cyh-tnSS">Does Smart Steps help pay for child care?</label>
        <select id="cyh-tnSS" onchange="cyhRaise()">
          <option value="no" selected>No</option>
          <option value="yes">Yes</option>
        </select>
      </div>
      <div class="cyh-field">
        <label for="cyh-tnCare">Other child care you pay for a month ($)</label>
        <input type="number" id="cyh-tnCare" value="0" min="0" inputmode="decimal" oninput="cyhRaise()">
      </div>
      <div class="cyh-field">
        <label for="cyh-tnAdult">Do you, the parent, have TennCare?</label>
        <select id="cyh-tnAdult" onchange="cyhRaise()">
          <option value="no" selected>No</option>
          <option value="yes">Yes</option>
        </select>
      </div>
      <div class="cyh-field">
        <label for="cyh-tnKids">Do your kids have TennCare?</label>
        <select id="cyh-tnKids" onchange="cyhRaise()">
          <option value="no" selected>No</option>
          <option value="yes">Yes</option>
        </select>
      </div>
    </div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat"><b id="cyh-tnMore">$275</b><span>Extra Pay, Before Tax</span></div>
    <div class="cyh-stat"><b id="cyh-tnSnapOut">$492 to $393</b><span>SNAP, Now To After</span></div>
    <div class="cyh-stat"><b id="cyh-tnCareOut">&mdash;</b><span>Smart Steps Co-Pay</span></div>
    <div class="cyh-stat pos"><b id="cyh-tnKeep">$155</b><span>You Keep, A Month</span></div>
  </div>
  <div class="cyh-msg" id="cyh-tnMsg"></div>
  <button type="button" class="cyh-add" style="margin-top:14px" onclick="cyhSend(this,'Will a raise cost you SNAP, TennCare or child care help? Check first with this free Tennessee tool: hustlin.org/raise-and-benefits-calculator')">Copy a message to send someone (none of your numbers)</button>
</section>`,
payday: `<section class="cyh-tool" id="payday">
  <span class="cyh-num">Calculator 00</span>
  <h2>Payday Loan</h2>
  <p class="cyh-sub">What the loan really costs, and what happens each time you cannot pay it all back.</p>
  <div class="cyh-grid">
    <div>
      <div class="cyh-field">
        <label for="cyh-pdAmt">How much you would borrow ($)</label>
        <input type="number" id="cyh-pdAmt" value="300" min="0" inputmode="decimal" oninput="cyhPayday()">
      </div>
      <div class="cyh-field">
        <label for="cyh-pdFee">Fee for each $100 ($)</label>
        <input type="number" id="cyh-pdFee" value="15" min="0" inputmode="decimal" oninput="cyhPayday()">
        <div class="cyh-hint">$15 is common. The range is about $10 to $30.</div>
      </div>
    </div>
    <div>
      <div class="cyh-field">
        <label for="cyh-pdDays">Days until it is due</label>
        <input type="number" id="cyh-pdDays" value="14" min="0" inputmode="decimal" oninput="cyhPayday()">
      </div>
      <div class="cyh-field">
        <label for="cyh-pdAgain">Times you might have to renew it</label>
        <input type="number" id="cyh-pdAgain" value="3" min="0" inputmode="decimal" oninput="cyhPayday()">
        <div class="cyh-hint">Or pay it off and borrow again.</div>
      </div>
    </div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat neg"><b id="cyh-pdFees">$180</b><span>Fees You Pay</span></div>
    <div class="cyh-stat"><b id="cyh-pdTotal">$480</b><span>Total Out Of Pocket</span></div>
    <div class="cyh-stat neg"><b id="cyh-pdApr">391%</b><span>Yearly Rate (APR)</span></div>
    <div class="cyh-stat pos"><b id="cyh-pdCu">$24.97</b><span>Credit Union, 6 Months</span></div>
  </div>
  <table class="cyh-tbl">
    <thead><tr><th>If you renew it</th><th>Fees so far</th><th>You still owe</th></tr></thead>
    <tbody id="cyh-pdRows"></tbody>
  </table>
  <div class="cyh-msg" id="cyh-pdMsg"></div>
  <button type="button" class="cyh-add" style="margin-top:14px" onclick="cyhSend(this,'Thinking about a payday loan? See what it really costs first, free: hustlin.org/payday-loan-calculator')">Copy a message to send someone (none of your numbers)</button>
</section>`,

ssi: `<section class="cyh-tool" id="ssi">
  <span class="cyh-num">Calculator 06</span>
  <h2>SSI Income Limit Calculator</h2>
  <p class="cyh-sub">What happens to your SSI check if you work. Uses the 2027 federal amounts.</p>
  <div class="cyh-grid">
    <div>
      <div class="cyh-field">
        <label for="cyh-ssWho">Who gets SSI?</label>
        <select id="cyh-ssWho" onchange="cyhSsi()">
          <option value="one" selected>One person</option>
          <option value="couple">A couple, and both get SSI</option>
        </select>
      </div>
      <div class="cyh-field">
        <label for="cyh-ssWage">Wages per month, before taxes ($)</label>
        <input type="number" id="cyh-ssWage" value="1000" min="0" inputmode="decimal" oninput="cyhSsi()">
        <div class="cyh-hint">For a couple, add both together.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-ssOther">Other income per month ($)</label>
        <input type="number" id="cyh-ssOther" value="0" min="0" inputmode="decimal" oninput="cyhSsi()">
        <div class="cyh-hint">SSDI, a pension, unemployment, cash gifts. Leave out SSI and SNAP.</div>
      </div>
    </div>
    <div>
      <div class="cyh-field">
        <label for="cyh-ssCost">Disability costs you pay so you can work ($)</label>
        <input type="number" id="cyh-ssCost" value="0" min="0" inputmode="decimal" oninput="cyhSsi()">
        <div class="cyh-hint">Per month, and not paid back to you. Special transportation or equipment, for example.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-ssStudent">Under 22 and in school?</label>
        <select id="cyh-ssStudent" onchange="cyhSsi()">
          <option value="no" selected>No</option>
          <option value="yes">Yes</option>
        </select>
        <div class="cyh-hint">Yes leaves out up to $2,500 of wages a month, until you reach $10,080 for the year.</div>
      </div>
    </div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat gold"><b id="cyh-ssCheck">$571.50</b><span>Your SSI Check</span></div>
    <div class="cyh-stat pos"><b id="cyh-ssTotal">$1,571.50</b><span>Total Cash, Before Taxes</span></div>
    <div class="cyh-stat"><b id="cyh-ssCount">$457.50</b><span>Income That Counts</span></div>
    <div class="cyh-stat"><b id="cyh-ssZero">$2,143</b><span>Wages Where The Check Hits $0</span></div>
  </div>
  <div class="cyh-msg" id="cyh-ssMsg"></div>
</section>`,

mortgage: `<section class="cyh-tool" id="mortgage">
  <span class="cyh-num">Calculator 13</span>
  <h2>Mortgage Calculator</h2>
  <p class="cyh-sub">The full monthly payment &mdash; principal, interest, tax, insurance, HOA and PMI. Not the principal-and-interest figure that makes a house look affordable.</p>
  <div class="cyh-ratebox">
    <!-- MKT:mortgageRate:START -->
    <span>Current 30-year fixed average</span> <b id="cyh-mgLive" data-rate="${RATES.mortgage30.value.toFixed(2)}">${RATES.mortgage30.value.toFixed(2)}%</b> <span>as of ${RATES.mortgage30.date} &middot; ${RATES.mortgage30.src}</span>
    <!-- MKT:mortgageRate:END -->
  </div>
  <div class="cyh-grid">
    <div>
      <div class="cyh-field">
        <label for="cyh-mgPrice">Home price</label>
        <input type="number" id="cyh-mgPrice" value="400000" oninput="cyhMortgage()">
      </div>
      <div class="cyh-field">
        <label for="cyh-mgDownPct">Down payment (%)</label>
        <input type="number" id="cyh-mgDownPct" value="20" step="0.5" oninput="cyhMortgage()">
        <div class="cyh-hint">That is <b id="cyh-mgDownAmt">$80,000</b>. Below 20% adds PMI.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-mgRate">Interest rate (%)</label>
        <input type="number" id="cyh-mgRate" value="${RATES.mortgage30.value.toFixed(2)}" step="0.01" oninput="cyhMortgage()">
        <div class="cyh-hint">Your credit score moves this more than anything else you control.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-mgYears">Loan term (years)</label>
        <input type="number" id="cyh-mgYears" value="30" oninput="cyhMortgage()">
      </div>
    </div>
    <div>
      <div class="cyh-field">
        <label for="cyh-mgTax">Property tax (% of value per year)</label>
        <input type="number" id="cyh-mgTax" value="1.1" step="0.05" oninput="cyhMortgage()">
        <div class="cyh-hint">US average is about 1.1%; the range runs from 0.3% to over 2%.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-mgIns">Home insurance ($ per year)</label>
        <input type="number" id="cyh-mgIns" value="1800" oninput="cyhMortgage()">
      </div>
      <div class="cyh-field">
        <label for="cyh-mgHoa">HOA ($ per month)</label>
        <input type="number" id="cyh-mgHoa" value="0" oninput="cyhMortgage()">
      </div>
    </div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat gold"><b id="cyh-mgTotal">$0</b><span>Full Monthly Payment</span></div>
    <div class="cyh-stat"><b id="cyh-mgPI">$0</b><span>Principal &amp; Interest</span></div>
    <div class="cyh-stat neg"><b id="cyh-mgPmi">$0</b><span>PMI Per Month</span></div>
    <div class="cyh-stat neg"><b id="cyh-mgInterest">$0</b><span>Total Interest Over Term</span></div>
  </div>
  <div class="cyh-msg" id="cyh-mgMsg" style="display:none"></div>
</section>`,

auto: `<section class="cyh-tool" id="auto">
  <span class="cyh-num">Calculator 14</span>
  <h2>Auto Loan Calculator</h2>
  <p class="cyh-sub">What the car really costs, and whether the deal clears the 20/4/10 rule. Negotiate the price, never the monthly payment.</p>
  <div class="cyh-ratebox">
    <span>Current 60-month new car average</span>
    <b>${RATES.auto60.value.toFixed(2)}%</b>
    <span>as of ${RATES.auto60.date} &middot; ${RATES.auto60.src}</span>
  </div>
  <div class="cyh-grid">
    <div>
      <div class="cyh-field">
        <label for="cyh-auPrice">Vehicle price</label>
        <input type="number" id="cyh-auPrice" value="30000" oninput="cyhAuto()">
        <div class="cyh-hint">The negotiated out-the-door price, not the sticker.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-auDown">Down payment ($)</label>
        <input type="number" id="cyh-auDown" value="6000" oninput="cyhAuto()">
      </div>
      <div class="cyh-field">
        <label for="cyh-auTrade">Trade-in value ($)</label>
        <input type="number" id="cyh-auTrade" value="0" oninput="cyhAuto()">
      </div>
      <div class="cyh-field">
        <label for="cyh-auTax">Sales tax (%)</label>
        <input type="number" id="cyh-auTax" value="7" step="0.25" oninput="cyhAuto()">
      </div>
    </div>
    <div>
      <div class="cyh-field">
        <label for="cyh-auRate">Interest rate (APR %)</label>
        <input type="number" id="cyh-auRate" value="${RATES.auto60.value.toFixed(2)}" step="0.01" oninput="cyhAuto()">
        <div class="cyh-hint">Used-car rates typically run 1&ndash;3 points higher than new.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-auTerm">Loan term (months)</label>
        <select id="cyh-auTerm" onchange="cyhAuto()">
          <option value="36">36 months (3 years)</option>
          <option value="48">48 months (4 years)</option>
          <option value="60" selected>60 months (5 years)</option>
          <option value="72">72 months (6 years)</option>
          <option value="84">84 months (7 years)</option>
        </select>
      </div>
      <div class="cyh-field">
        <label for="cyh-auIncome">Gross monthly income ($)</label>
        <input type="number" id="cyh-auIncome" value="5000" oninput="cyhAuto()">
        <div class="cyh-hint">Optional &mdash; enables the third leg of the 20/4/10 check.</div>
      </div>
    </div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat gold"><b id="cyh-auPay">$0</b><span>Monthly Payment</span></div>
    <div class="cyh-stat neg"><b id="cyh-auInterest">$0</b><span>Total Interest</span></div>
    <div class="cyh-stat"><b id="cyh-auTotal">$0</b><span>Total Cost</span></div>
    <div class="cyh-stat"><b id="cyh-auRule">&ndash;</b><span>20/4/10 Rule Met</span></div>
  </div>
  <div class="cyh-msg" id="cyh-auMsg" style="display:none"></div>
</section>`,

/* Step-up in basis. The output nothing else on the site produces is
   "Tax Saved By Inheriting" - the identical asset priced twice, once
   with the section 1014 reset at death and once with the section 1015
   carryover of a lifetime gift. That comparison is the whole subject,
   and it is the one nobody runs before signing a deed over to a child.
   Taught in Stage 5, Module 11.

   Deliberately models a TAXABLE asset only. A traditional IRA or 401(k)
   gets no step-up at all and is taxed as ordinary income, so folding it
   in here would need a second and different engine - the message block
   says so rather than the tool quietly answering the wrong question. */
stepup: `<section class="cyh-tool" id="stepup">
  <span class="cyh-num">Calculator 15</span>
  <h2>Step-Up in Basis Calculator</h2>
  <p class="cyh-sub">Die owning an appreciated asset and the gain built up over your lifetime is never taxed &mdash; the heir&rsquo;s cost basis resets to the value on the date of death. Hand the same asset over while you are alive and your old basis goes with it. This prices both, side by side.</p>
  <div class="cyh-grid">
    <div>
      <div class="cyh-field">
        <label for="cyh-suCost">What the original owner paid ($)</label>
        <input type="number" id="cyh-suCost" value="30000" oninput="cyhStepUp()">
        <div class="cyh-hint">The cost basis, plus capital improvements on a property. The number nobody can find afterwards.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-suDod">Value on the date of death ($)</label>
        <input type="number" id="cyh-suDod" value="300000" oninput="cyhStepUp()">
        <div class="cyh-hint">For shares, the average of that day&rsquo;s high and low &mdash; not the close. For a house, a written date-of-death appraisal.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-suSale">Sale price ($)</label>
        <input type="number" id="cyh-suSale" value="300000" oninput="cyhStepUp()">
        <div class="cyh-hint">Leave it level with the date-of-death value to see the step-up on its own.</div>
      </div>
    </div>
    <div>
      <div class="cyh-field">
        <label for="cyh-suStatus">Heir&rsquo;s filing status</label>
        <select id="cyh-suStatus" onchange="cyhStepUp()">
          <option value="single" selected>Single</option>
          <option value="joint">Married filing jointly</option>
          <option value="hoh">Head of household</option>
        </select>
      </div>
      <div class="cyh-field">
        <label for="cyh-suIncome">Heir&rsquo;s other income this year ($)</label>
        <input type="number" id="cyh-suIncome" value="60000" oninput="cyhStepUp()">
        <div class="cyh-hint">Long-term gains stack on top of this, so the same inheritance costs two heirs two different amounts.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-suState">State tax on the gain (%)</label>
        <input type="number" id="cyh-suState" value="0" step="0.1" oninput="cyhStepUp()">
        <div class="cyh-hint">Many states tax capital gains as ordinary income and several do not tax them at all. Leave it at 0 if yours does not.</div>
      </div>
    </div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat pos"><b id="cyh-suInhTax">$0</b><span>Tax If Inherited</span></div>
    <div class="cyh-stat"><b id="cyh-suGiftTax">$0</b><span>Tax If Gifted Instead</span></div>
    <div class="cyh-stat gold"><b id="cyh-suSaved">$0</b><span>Tax Saved By Inheriting</span></div>
    <div class="cyh-stat"><b id="cyh-suErased">$0</b><span>Gain Erased At Death</span></div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat"><b id="cyh-suRate">0%</b><span>Effective Rate If Gifted</span></div>
    <div class="cyh-stat"><b id="cyh-suNetInh">$0</b><span>Net To Heir &mdash; Inherited</span></div>
    <div class="cyh-stat"><b id="cyh-suNetGift">$0</b><span>Net To Heir &mdash; Gifted</span></div>
  </div>
  <div class="cyh-msg" id="cyh-suMsg"></div>
</section>`,

/* Roth conversion. The two outputs that make this different from a generic
   future-value tool are "Room Left in Bracket" and the two payment-source
   scenarios — those are the levers Stage 5 Module 06 actually teaches, and
   neither shows up in the usual conversion calculators. */
roth: `<section class="cyh-tool" id="roth">
  <span class="cyh-num">Calculator 13</span>
  <h2>Roth Conversion Calculator</h2>
  <p class="cyh-sub">Moving pre-tax retirement money into a Roth means paying tax now to never pay it again. This sizes the bill, shows how much room is left in your bracket, and tells you whether the trade is worth making this year.</p>
  <div class="cyh-grid">
    <div>
      <div class="cyh-field">
        <label for="cyh-rcAmt">Amount to convert ($)</label>
        <input type="number" id="cyh-rcAmt" value="30000" oninput="cyhRoth()">
        <div class="cyh-hint">From a Traditional IRA or old 401(k).</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-rcIncome">Your other income this year ($)</label>
        <input type="number" id="cyh-rcIncome" value="70000" oninput="cyhRoth()">
        <div class="cyh-hint">Everything else before the conversion. The conversion stacks on top.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-rcStatus">Filing status</label>
        <select id="cyh-rcStatus" onchange="cyhRoth()">
          <option value="single" selected>Single</option>
          <option value="joint">Married filing jointly</option>
          <option value="hoh">Head of household</option>
        </select>
      </div>
      <div class="cyh-field">
        <label for="cyh-rcPayFrom">Pay the tax from</label>
        <select id="cyh-rcPayFrom" onchange="cyhRoth()">
          <option value="outside" selected>Savings outside the account</option>
          <option value="inside">The converted money itself</option>
        </select>
        <div class="cyh-hint">Paying from inside shrinks the balance &mdash; and under 59&frac12; it is an early withdrawal.</div>
      </div>
    </div>
    <div>
      <div class="cyh-field">
        <label for="cyh-rcYrs">Years until you withdraw</label>
        <input type="number" id="cyh-rcYrs" value="20" oninput="cyhRoth()">
      </div>
      <div class="cyh-field">
        <label for="cyh-rcReturn">Expected annual return (%)</label>
        <input type="number" id="cyh-rcReturn" value="7" step="0.5" oninput="cyhRoth()">
      </div>
      <div class="cyh-field">
        <label for="cyh-rcLater">Your expected tax rate in retirement (%)</label>
        <input type="number" id="cyh-rcLater" value="24" step="1" oninput="cyhRoth()">
        <div class="cyh-hint">The whole decision turns on this against the rate you pay now.</div>
      </div>
    </div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat neg"><b id="cyh-rcTax">$0</b><span>Tax Due This Year</span></div>
    <div class="cyh-stat"><b id="cyh-rcEff">0%</b><span>Effective Rate on Conversion</span></div>
    <div class="cyh-stat gold"><b id="cyh-rcRoom">$0</b><span>Room Left in Bracket</span></div>
    <div class="cyh-stat pos"><b id="cyh-rcDiff">$0</b><span>Converting Wins By</span></div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat"><b id="cyh-rcRoth">$0</b><span>Roth Value, Tax-Free</span></div>
    <div class="cyh-stat"><b id="cyh-rcTrad">$0</b><span>If You Don't Convert, After Tax</span></div>
  </div>
  <div class="cyh-msg" id="cyh-rcMsg"></div>
</section>`,
retdraw: `<section class="cyh-tool" id="retdraw">
  <span class="cyh-num">Calculator 14</span>
  <h2>Retirement Withdrawal Calculator</h2>
  <p class="cyh-sub">Every other calculator here is about putting money in. This is the other half. It runs your savings forward year by year, applies the required minimum distributions the IRS forces on you from 73 or 75, and then reruns the identical plan with one bad year at the front &mdash; because the order of the returns matters more than the average, and nobody tells you that until it has already happened.</p>
  <div class="cyh-grid">
    <div>
      <div class="cyh-field">
        <label for="cyh-rwAge">Your age now</label>
        <input type="number" id="cyh-rwAge" value="65" min="30" max="100" oninput="cyhRetDraw()">
        <div class="cyh-hint">Sets your RMD start age &mdash; 73 or 75, depending on your birth year.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-rwBal">Retirement savings today ($)</label>
        <input type="number" id="cyh-rwBal" value="500000" oninput="cyhRetDraw()">
        <div class="cyh-hint">401(k), 403(b), IRA &mdash; everything invested. Not the house.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-rwSpend">What you want from savings, year one ($)</label>
        <input type="number" id="cyh-rwSpend" value="20000" oninput="cyhRetDraw()">
        <div class="cyh-hint">Not your whole budget &mdash; only the part the portfolio has to carry. Raised with inflation every year after.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-rwOther">Guaranteed income a year ($)</label>
        <input type="number" id="cyh-rwOther" value="24000" oninput="cyhRetDraw()">
        <div class="cyh-hint">Social Security, a pension, an annuity. Income you cannot outlive.</div>
      </div>
    </div>
    <div>
      <div class="cyh-field">
        <label for="cyh-rwReturn">Expected annual return (%)</label>
        <input type="number" id="cyh-rwReturn" value="5.5" step="0.25" oninput="cyhRetDraw()">
        <div class="cyh-hint">A retirement-stage mix is usually more conservative than the one that got you here.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-rwInfl">Inflation (%)</label>
        <input type="number" id="cyh-rwInfl" value="2.5" step="0.25" oninput="cyhRetDraw()">
      </div>
      <div class="cyh-field">
        <label for="cyh-rwTo">Plan to age</label>
        <input type="number" id="cyh-rwTo" value="95" min="70" max="115" oninput="cyhRetDraw()">
        <div class="cyh-hint">Not your life expectancy. About half of people beat that.</div>
      </div>
      <div class="cyh-field">
        <label for="cyh-rwStressPick">Stress test the first year with</label>
        <select id="cyh-rwStressPick" onchange="cyhRetDraw()">
          <option value="-37">2008 &mdash; the S&amp;P fell 37%</option>
          <option value="-25" selected>A hard year &mdash; down 25%</option>
          <option value="-15">A normal bear &mdash; down 15%</option>
        </select>
        <div class="cyh-hint">One bad year at the front, then two flat years, then your expected return. Nothing else changes.</div>
      </div>
    </div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat gold"><b id="cyh-rwLast">&mdash;</b><span>Savings Last Until</span></div>
    <div class="cyh-stat"><b id="cyh-rwRate">0%</b><span>Starting Withdrawal Rate</span></div>
    <div class="cyh-stat pos"><b id="cyh-rwIncome">$0</b><span>Year-One Income, Pre-Tax</span></div>
    <div class="cyh-stat"><b id="cyh-rwLeft">$0</b><span>Left At Your Plan-To Age</span></div>
  </div>
  <div class="cyh-out">
    <div class="cyh-stat neg"><b id="cyh-rwStress">&mdash;</b><span>With A Bad First Year</span></div>
    <div class="cyh-stat"><b id="cyh-rwSafe">$0</b><span>Withdrawal That Reaches Your Age</span></div>
    <div class="cyh-stat"><b id="cyh-rwRmdAge">&mdash;</b><span>Your RMDs Begin At</span></div>
    <div class="cyh-stat"><b id="cyh-rwRmd1">$0</b><span>First RMD, Estimated</span></div>
  </div>
  <div class="cyh-msg" id="cyh-rwMsg"></div>
</section>`
};

/* ---------- assemble every section, correctly numbered ------------- */
const existing = JSON.parse(R('tools/calc-widgets.json'));
const SECTIONS = {};
for (const c of CALCS) {
  /* Three sources now, checked in this order: the inline NEW_SECTIONS block
     above, the Business group's own module, then the legacy JSON. The JSON
     cannot carry a comment, which is why the business widgets do not live
     in it. */
  let html = NEW_SECTIONS[c.id] || BUSINESS[c.id] || existing[c.id];
  if (!html) throw new Error('No widget markup for calculator: ' + c.id);
  html = html.replace(/<span class="cyh-num">Calculator \d+<\/span>/,
                      `<span class="cyh-num">Calculator ${c.num}</span>`);
  /* Strip the hub's "Learn it" chip row — standalone pages carry a
     richer cross-link block generated below, and two link rows on one
     page is noise. */
  html = html.replace(/\n\s*<div class="cyh-link">[\s\S]*?<\/div>\s*(?=<\/section>)/, '\n');
  SECTIONS[c.id] = html;
}

/* ---------- sidebar (identical on every page) ---------------------- */
function sidebar(currentSlug) {
  let out = '', lastGroup = null;
  for (const c of CALCS) {
    if (c.group !== lastGroup) {
      out += `        <div class="cyh-side-group">${c.group}</div>\n`;
      lastGroup = c.group;
    }
    const cur = c.slug === currentSlug;
    const name = c.h1.replace(/ Calculator$/, '').replace(/ Number Calculator$/, ' Number');
    /* No NEW badge. Removed 2026-08-15 on Adam's call.
       Fifteen of twenty-six carried `isNew: true`, and nothing ever expired it
       - the flag was set when a calculator shipped and then stayed set, so by
       August the sidebar was more than half gold NEW tags advertising tools
       that were months old. A badge that never comes off is not information,
       and on a page whose whole job is "pick the right tool" it was noise
       pointing at the wrong ones. The `isNew` keys are gone from
       calc-content.mjs too; do not reintroduce one without an expiry rule. */
    out += `        <a href="${c.slug}.html"${cur ? ' aria-current="page"' : ''}>${name}</a>\n`;
  }
  return `<aside class="cyh-side">
  <details open>
    <summary class="cyh-side-mobile">All ${CALCS.length} calculators</summary>
    <script>
    /* Closed on phones, open on desktop. Open, this list is two screens tall
       and sits above the calculator. Runs here, before first paint. Ships open
       in the HTML so desktop and no-JS readers always get the links. */
    (function(){
      var d = document.currentScript.parentNode;
      var m = window.matchMedia ? window.matchMedia('(max-width:940px)') : null;
      if (!m) return;
      d.open = !m.matches || /calculate-your-hustle/.test(location.pathname);
      if (m.addEventListener) m.addEventListener('change', function(e){ d.open = !e.matches; });
    })();
    </script>
    <div class="cyh-side-inner">
      <p class="cyh-side-title cyh-side-desktop-title">All ${CALCS.length} calculators</p>
${out}        <div class="cyh-side-group">More</div>
        <a href="calculate-your-hustle.html">The whole list</a>
        <a href="financial-literacy.html">Financial Literacy resource</a>
    </div>
  </details>
</aside>`;
}

/* ---------- page template ------------------------------------------ */
function page(c) {
  const url = `${SITE}/${c.slug}.html`;
  const links = c.stages.map(k => {
    const [href, label] = STAGES[k];
    return `      <a href="${href}">${label}</a>`;
  }).join('\n');

  const near = (NEAR[c.slug] || []).map(([to, label]) => {
    const [file, part] = to.split('#');
    if (!existsSync(join(ROOT, file)) || (part && !R(file).includes(`id="${part}"`))) throw new Error(`NEAR: ${c.slug} points at ${to}, which is gone`);
    return `    <a href="${to}">${esc(label)}</a>`;
  }).join('\n');

  const faqVisible = c.faq.map(f =>
    `      <details>
        <summary>${esc(f.q)}</summary>
        <p>${f.a}</p>
      </details>`).join('\n');

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['WebApplication', 'LearningResource'],
        'name': c.h1,
        /* alternateName carries the name people SEARCH for when it differs from
           the name we USE. Schema.org treats it as another label for the same
           entity, so Google can match the query without the word appearing in
           our copy. Added 2026-08-10 for the Life Just Happened Fund, which
           everyone else calls a sinking fund. Optional — omit `alsoKnownAs`
           in calc-content.mjs and the key is left out entirely. */
        ...(c.alsoKnownAs ? { 'alternateName': c.alsoKnownAs } : {}),
        'url': url,
        'applicationCategory': 'FinanceApplication',
        'operatingSystem': 'Any',
        'browserRequirements': 'Requires JavaScript',
        'description': strip(c.desc),
        'isAccessibleForFree': true,
        'learningResourceType': 'Interactive Resource',
        'educationalLevel': 'Beginner',
        'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD' },
        'isPartOf': { '@type': 'WebSite', 'name': "Hustlin' — Calculate Your Hustle", 'url': `${SITE}/calculate-your-hustle.html` },
        'publisher': { '@id': `${SITE}/#organization` }
      },
      {
        '@type': 'Organization', '@id': `${SITE}/#organization`, 'name': "Hustlin'", 'url': `${SITE}/`,
        'logo': { '@type': 'ImageObject', 'url': `${SITE}/assets/hustlin-logo.png` },
        'publishingPrinciples': `${SITE}/about.html`
      },
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': "Hustlin'", 'item': `${SITE}/` },
          { '@type': 'ListItem', 'position': 2, 'name': 'Calculate Your Hustle', 'item': `${SITE}/calculate-your-hustle.html` },
          { '@type': 'ListItem', 'position': 3, 'name': c.h1, 'item': url }
        ]
      },
      {
        '@type': 'FAQPage',
        'mainEntity': c.faq.map(f => ({
          '@type': 'Question', 'name': strip(f.q),
          'acceptedAnswer': { '@type': 'Answer', 'text': strip(f.a) }
        }))
      }
    ]
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<!-- =====================================================================
     GENERATED by tools/build-calculators.mjs — DO NOT EDIT BY HAND.
     Copy lives in tools/calc-content.mjs; layout lives in the builder.
     Any edit here is lost on the next build.
     ===================================================================== -->
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.desc)}">
<link rel="canonical" href="${url}">

<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.desc)}">
<meta property="og:image" content="${SITE}/assets/social/calculators.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(c.title)}">
<meta name="twitter:description" content="${esc(c.desc)}">
<meta name="twitter:image" content="${SITE}/assets/social/calculators.png">

<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css?v=DEPLOYSTAMP">
<link rel="stylesheet" href="calculators.css?v=DEPLOYSTAMP">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1249156793457835"
     crossorigin="anonymous"></script>
</head>
<body>

${NAV_BLOCK}

<div class="cyh-wrap">

<section class="cyh-hero cyh-hero-sm">
  <p class="cyh-crumb"><a href="index.html">Hustlin'</a> / <a href="calculate-your-hustle.html">Calculate Your Hustle</a> / ${esc(c.h1)}</p>
  <p class="cyh-eye">Free &middot; No Account &middot; Nothing Saved to a Server</p>
  <h1 class="cyh-h1">${esc(c.h1.replace(/ (Calculator|Planner)$/, ''))} <em>${/ Planner$/.test(c.h1) ? 'Planner' : 'Calculator'}.</em></h1>
  <p class="cyh-lede">${c.lede}</p>
  <div class="cyh-badges">
    <span class="cyh-badge">Free</span>
    <span class="cyh-badge">No Signup</span>
    <span class="cyh-badge">Runs In Your Browser</span>
  </div>
</section>

<div class="cyh-body">
<div class="cyh-shell">

${sidebar(c.slug)}

<!-- id="calc" is the mobile deep-link target. Under 940px the sidebar
     stacks above <main>, so calculators.js rewrites rail links to
     "<slug>.html#calc" and the reader lands on the tool instead of the
     top of the hero. Do not rename without updating cyhMobileDeepLinks
     in calculators.js and the #calc scroll-margin rule in
     calculators.css. -->
<main id="calc">

${SECTIONS[c.id]}

<article class="cyh-art">
  <h2>How the math works</h2>
  <div class="cyh-formula">${esc(c.formula)}</div>

  <h3>How to use it</h3>
  <ol>
${c.how.map(s => `    <li>${s}</li>`).join('\n')}
  </ol>

  <h3>A worked example</h3>
  <div class="cyh-example"><p>${c.example}</p></div>
${c.quickTable ? `
  <h3>${c.quickTable.h}</h3>
  <p>${c.quickTable.intro}</p>
${c.quickTable.body}
` : ''}
  <h3>Where this sits in the Financial Literacy resource</h3>
  <p>A calculator tells you where you are. It does not tell you what to do next, and a number without a plan behind it tends to produce anxiety rather than progress. These stages are free, need no account, and cover the decision this calculator is measuring.</p>
  <div class="cyh-link">
    <span>Learn it</span>
${links}
  </div>
  <div class="cyh-link">
    <span>Goes with it</span>
${near}
  </div>

  <!-- The follow ask. Added 2026-08-10. This is a free surface, so the small ask
       belongs here and the buy ask does not — a follow costs the reader nothing,
       which is what makes it the honest first rung. Reuses .cyh-msg from
       calculators.css rather than introducing a class; a new one used across
       fifteen pages would have to live in styles.css to clear stage 2a00.
       Full reasoning: PLAN-2026-08-10-RECIPROCITY-PITCH.md. Never put a price
       in this block. -->
  <div class="cyh-msg" style="margin-top:18px">
    <b>This one is free, and so is everything else here.</b> ${CALCS.length} calculators, every course and
    every article &mdash; no account, no email wall, nothing that stops halfway and asks for a card.
    If this was useful, the only thing we would ask is that you
    <a href="https://x.com/hustlin_org" target="_blank" rel="noopener">follow along</a>
    or send it to the one person you know who needs it. That costs nothing, and it is how a small
    operation keeps going. <a href="about.html#support">Why we ask, and when &rarr;</a>
  </div>

  <div class="cyh-faq">
    <h3>Common questions</h3>
${faqVisible}
  </div>

  <h3>What this calculator is not</h3>
  <p>${c.notThis || `It is an educational model, not a projection and certainly not advice. It knows nothing about your income, your state, your debts or your benefits status, and it ignores taxes and fees unless the page says otherwise. If you receive SSI or SSDI some of this math works differently and getting it wrong can cost you eligibility &mdash; start with the <a href="disability-wealth-guide.html">Disability Wealth Guide</a> instead. Our sourcing and correction policy is on the <a href="about.html">editorial standards page</a>.`}</p>
  <p><b>Nothing here is stored.</b> Every calculation runs in your browser. No numbers are transmitted, logged or saved to any server, and no account is required. Close the tab and it is gone.</p>
</article>

</main>
</div>
</div>
</div>

<!-- The marker text below must match tools/stamp-footers.mjs byte for byte.
     It looks for this exact comment. An abbreviated marker does not
     match, and the stamper then silently falls through to its "no footer
     found" branch and appends a SECOND footer before the closing body
     tag - which is how these pages briefly ended up with two. -->
<!-- FOOTER:START — generated by tools/stamp-footers.mjs from footer.template.html. DO NOT EDIT BY HAND. -->
<!-- FOOTER:END -->

<script src="calculators.js?v=DEPLOYSTAMP"></script>${c.extraScript ? `\n<script src="${c.extraScript}?v=DEPLOYSTAMP"></script>` : ''}
</body>
</html>
`;
}

/* ---------- write ---------------------------------------------------- */
/* Preserve a footer that stamp-footers.mjs has already written.
   The template emits the FOOTER markers empty, so without this the two
   scripts fight: every build blanks the footer, every stamp refills it,
   and neither ever reports "unchanged". Carrying the existing footer
   forward makes the pair converge after one pass — which is what lets
   `--check` mean anything. */
const FOOTER_RE = /<!-- FOOTER:START[\s\S]*?<!-- FOOTER:END -->/;
function keepFooter(out, prev) {
  if (!prev || FRESH) return out;
  const existing = prev.match(FOOTER_RE);
  if (!existing) return out;
  return out.replace(FOOTER_RE, existing[0]);
}

/* IMPORT GUARD (2026-12-16). This module used to rewrite all 26 pages the
   moment anything imported it, so `import { CALCS } from` in a one-off script
   silently regenerated the site. sync-hub-sections.mjs imports SECTIONS and
   sidebar from here and never wanted the writes. The pages are now written
   only when this file is the script node was asked to run. */
/* Matched on the file name, case-insensitively, so it holds on Windows and
   under any shell or path spelling. An importer is always some other script. */
const IS_MAIN = /(^|[\\/])build-calculators\.mjs$/i.test(process.argv[1] || "");
if (IS_MAIN) {
let written = 0, same = 0;
const results = [];
for (const c of CALCS) {
  const path = join(ROOT, c.slug + '.html');
  const prev = existsSync(path) ? readFileSync(path, 'utf8') : null;
  const out = keepFooter(page(c), prev);
  /* Same cache-bust normalization as every other generator: deploy step 6
     rewrites ?v=DEPLOYSTAMP to the build stamp, which is not a real change. */
  const norm = (x) => x === null ? null : x.replace(/\.(js|css)\?v=[^"']*/g, '.$1?v=X');
  if (norm(prev) === norm(out)) { same++; results.push(['=', c.slug]); continue; }
  if (!CHECK) writeFileSync(path, out, 'utf8');
  written++; results.push([prev === null ? '+' : '~', c.slug]);
}
for (const [m, s] of results) console.log(`  ${m} ${s}.html`);
console.log(`\n  ${written} written, ${same} unchanged${CHECK ? '  (--check: nothing written)' : ''}`);
console.log(`  Rates baked: 30yr ${RATES.mortgage30.value}% (${RATES.mortgage30.date}), auto ${RATES.auto60.value}% (${RATES.auto60.date})`);
console.log(`\n  NEXT: node tools/stamp-footers.mjs`);
}

export { CALCS, SECTIONS, sidebar, RATES };
