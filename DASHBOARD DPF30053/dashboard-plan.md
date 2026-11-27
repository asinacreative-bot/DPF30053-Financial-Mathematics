# Dashboard Plan — DPF30053 Financial Mathematics

## Overview

**Goal:** Build an interactive, single-page dashboard for the DPF30053 Financial Mathematics course. The dashboard serves as a visual learning and calculation tool for students, covering the key topics taught: Cost/Revenue/Profit functions and Break-Even Point (BEP) analysis.

**Scope:**
- A clean navigation bar linking to three main sections.
- A Summary section with key financial metric cards.
- An interactive BEP Calculator that computes and displays results live.
- A Data Table showing cost/revenue/profit at different production levels.
- A Break-Even Graph visualising TR, TC, VC, FC lines and the BEP point.

**Out of Scope:**
- Chapter 3 (Sequences) — not included in this dashboard.
- Backend server or database — all calculations are done in the browser.
- User authentication or data persistence.

**Tech Stack:** Plain HTML + CSS + vanilla JavaScript (no framework, no build tools).
Runs by simply opening `index.html` in any browser. No installation required.

**Files to Create:**
- `index.html` — main page structure
- `style.css` — all styling
- `app.js` — all interactivity and chart rendering (uses Chart.js via CDN)

---

## Sub-Tasks

---

### Sub-Task 1 — Project Scaffold & Navigation

**Status:** `[x] done`

**Intent:**
Set up the base HTML file, link CSS and JS, and build the top navigation bar. This provides the structural skeleton that all other sub-tasks build upon.

**Expected Outcomes:**
- `index.html`, `style.css`, and `app.js` files exist in the project root.
- A responsive navigation bar is visible with links: **Summary**, **Calculator**, **Data Table**, **Graph**.
- Clicking a nav link smoothly scrolls to the corresponding section.
- The page has a consistent colour scheme and typography (professional, academic feel).

**Todo List:**
1. Create `index.html` with standard HTML5 boilerplate.
2. Add `<link>` to `style.css` and `<script>` to `app.js` and Chart.js CDN.
3. Create the `<nav>` element with anchor links to `#summary`, `#calculator`, `#table`, `#graph`.
4. Add a page header with course name "DPF30053 — Financial Mathematics Dashboard".
5. Create placeholder `<section>` elements with correct `id` attributes for each section.
6. In `style.css`: define CSS variables for colours, set global font (sans-serif), style the nav bar with active-link highlight on scroll.
7. In `app.js`: add smooth-scroll and active nav link highlighting using `IntersectionObserver`.

**Relevant Context:**
- Course name: **DPF30053 Financial Mathematics** (Lecturers: Roslina binti Ameerudin, Zakiah binti Shafie)
- Colour suggestion: use dark blue (`#1a3a5c`) as primary and gold/amber (`#f5a623`) as accent to reflect a professional academic theme.

---

### Sub-Task 2 — Summary Section (Metric Cards)

**Status:** `[x] done`

**Intent:**
Display the core financial metrics as summary cards at the top of the dashboard. These cards update dynamically whenever the user changes inputs in the Calculator section. They give students an at-a-glance view of the most important results.

**Expected Outcomes:**
- A row of 5 metric cards is visible under the "Summary" heading.
- Each card shows a label and a computed value.
- Cards update live when calculator inputs change.
- Cards clearly show the status: **Loss**, **Break-Even**, or **Profit**.

**Cards to display:**
| Card | Formula | Label |
|---|---|---|
| Total Revenue (TR) | Price × Quantity | RM value |
| Total Cost (TC) | FC + (VC × Quantity) | RM value |
| Profit / Loss | TR − TC | RM value + colour (green=profit, red=loss) |
| BEP in Units | FC ÷ (Price − VC) | units |
| BEP in RM | BEP units × Price | RM value |

**Todo List:**
1. Add a `<section id="summary">` with heading "Summary".
2. Create a `.card-grid` flex/grid container with 5 `.card` elements.
3. Each card has a `.card-label` and `.card-value` span with a unique `id` for JS targeting.
4. In `style.css`: style cards with shadow, rounded corners, and colour-coded Profit/Loss card.
5. In `app.js`: write a `calculateAll()` function that reads inputs from the calculator form and updates all card values.
6. Add event listeners on calculator inputs to call `calculateAll()` on every `input` event.

**Relevant Context:**
- Formulas from Chapter 1 (CHAPTER 1.pdf): TR = P × q; TC = FC + VC; Profit = TR − TC
- Formulas from Chapter 2 (CHAPTER 2.pdf): BEP(units) = FC ÷ CM; BEP(RM) = BEP(units) × P; CM = P − VC

---

### Sub-Task 3 — BEP Calculator Section

**Status:** `[x] done`

**Intent:**
Provide an interactive input form where students can enter their own business values and see all BEP calculations computed instantly. This mirrors the worked examples in the course notes (bakery example, software license example).

**Expected Outcomes:**
- A form with 4 inputs: **Selling Price (P)**, **Variable Cost per Unit (VC)**, **Fixed Costs (FC)**, **Quantity (q)**.
- A results panel below the form showing all 7 calculated values.
- All results update live (no submit button needed).
- Input validation: prevent division by zero, show helpful error message if P ≤ VC.

**Results to display:**
1. Contribution Margin (CM) = P − VC
2. Contribution Margin Ratio (CMR) = (CM ÷ P) × 100%
3. Total Cost (TC) = FC + (VC × q)
4. Total Revenue (TR) = P × q
5. Profit / Loss = TR − TC
6. BEP in Units = FC ÷ CM
7. BEP in RM = BEP(units) × P

**Todo List:**
1. Add `<section id="calculator">` with heading "BEP Calculator".
2. Create a form with 4 labeled `<input type="number">` fields with sensible default values (use the bakery example: P=50, VC=20, FC=3000, q=150).
3. Add a `.results-grid` displaying all 7 results with labels.
4. In `app.js`: extend `calculateAll()` to populate all 7 result fields.
5. Add validation: if P − VC ≤ 0, display warning "Selling price must be greater than variable cost" and clear BEP results.
6. Pre-populate with the bakery example from Chapter 2 as the default state.

**Relevant Context:**
- Bakery example (CHAPTER 2.pdf): P=RM50, VC=RM20, FC=RM3,000. Expected: CM=30, CMR=60%, BEP=100 units / RM5,000.
- Software license problem (CHAPTER 2.pdf): P=RM200, VC=RM80, FC=RM6,000. Use this as a second preset button.

---

### Sub-Task 4 — Data Table Section

**Status:** `[x] done`

**Intent:**
Display a dynamic table that shows Fixed Cost, Variable Cost, Total Cost, Total Revenue, and Profit/Loss across a range of production quantities. This directly matches the tables taught in Section 1.4.1 of the notes. The table regenerates whenever calculator inputs change.

**Expected Outcomes:**
- A table with columns: **Units Sold**, **Fixed Cost (RM)**, **Variable Cost (RM)**, **Total Cost (RM)**, **Total Revenue (RM)**, **Profit/Loss (RM)**.
- Rows auto-generated for quantities from 0 up to 2× the calculated BEP (rounded to sensible increments).
- The BEP row is visually highlighted (e.g. yellow background, bold text).
- Rows above BEP show profit values in green; rows below in red.

**Todo List:**
1. Add `<section id="table">` with heading "Cost & Revenue Table".
2. Create a `<table>` with `<thead>` and a `<tbody id="tableBody">`.
3. In `app.js`: write a `renderTable()` function that generates rows from q=0 to 2×BEP in increments of `Math.ceil(BEP / 5)`.
4. Apply CSS classes `.row-loss`, `.row-bep`, `.row-profit` for colour coding.
5. Call `renderTable()` inside `calculateAll()` after every input change.
6. Handle edge case: if BEP is very large (>10,000 units), cap the table at 20 rows.

**Relevant Context:**
- Table format from CHAPTER 1.pdf (Section 1.4.1): Units Sold | FC | VC | TC | TR | Profit/Loss
- Example data from CHAPTER 1.pdf: FC=1000, VC=5/unit, P=10/unit → BEP at 200 units.

---

### Sub-Task 5 — Break-Even Graph Section

**Status:** `[x] done`

**Intent:**
Render an interactive line chart showing the TR, TC, VC, and FC lines, with the BEP intersection point clearly marked. This directly corresponds to Section 1.4.2 and 2.3.2 of the course notes. The chart updates whenever calculator inputs change.

**Expected Outcomes:**
- A line chart rendered using Chart.js (loaded via CDN — no install needed).
- Four lines plotted: **Total Revenue (TR)**, **Total Cost (TC)**, **Variable Cost (VC)**, **Fixed Cost (FC)**.
- BEP point annotated on the chart with a vertical dashed line and label.
- Profit area (above BEP) shaded in light green; Loss area (below BEP) shaded in light red.
- Chart re-renders automatically when inputs change.
- Chart is responsive and readable on different screen sizes.

**Line colours:**
| Line | Colour |
|---|---|
| Total Revenue | Blue |
| Total Cost | Red |
| Variable Cost | Orange |
| Fixed Cost | Grey (dashed) |

**Todo List:**
1. Add `<section id="graph">` with heading "Break-Even Graph".
2. Add a `<canvas id="bepChart">` element inside the section.
3. In `app.js`: write a `renderChart(fc, vc, p, bepUnits)` function using `new Chart()`.
4. Generate data points from q=0 to 2×BEP for all four lines.
5. Use Chart.js `annotation` plugin (CDN) to draw a vertical dashed line at BEP x-value.
6. Add background fill datasets for loss area (q < BEP) and profit area (q > BEP) with low opacity.
7. Destroy and recreate the chart on each update (use a module-level `chartInstance` variable).
8. Set chart title to "Break-Even Analysis Graph" with axis labels "Units Sold" (x) and "Amount (RM)" (y).

**Relevant Context:**
- Graph description from CHAPTER 1.pdf (Section 1.4.2): FC is horizontal; VC starts at origin; TC starts at FC on y-axis; TR starts at origin and rises steeper than TC; BEP is intersection of TR and TC.
- Chart.js v4 CDN: `https://cdn.jsdelivr.net/npm/chart.js`
- Chart.js annotation plugin CDN: `https://cdn.jsdelivr.net/npm/chartjs-plugin-annotation`

---

## Implementation Notes

- All three files (`index.html`, `style.css`, `app.js`) go in the **project root**: `c:\Users\linaa\OneDrive\Documents\DASHBOARD DPF30053\`
- The dashboard must work by double-clicking `index.html` — no server required.
- Default values on page load should use the **bakery example** from Chapter 2 so students see a fully populated dashboard immediately.
- Use `RM` as the currency prefix throughout.
- All number outputs should be formatted to 2 decimal places.
