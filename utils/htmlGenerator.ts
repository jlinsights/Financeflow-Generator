import { FinancialReport, ReportType, OutputLanguage } from '../types';

const getCss = () => `
<style>
    /* Reset & Base */
    * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Pretendard', sans-serif; }
    
    /* Accessibility Utilities */
    .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border-width: 0; }
    
    /* Container */
    main.fs-container { display: block; width: 100%; max-width: 1000px; margin: 0 auto; padding: 2rem; background: rgba(54, 54, 54, 0.1); backdrop-filter: blur(10px); border-radius: 20px; border: 1px solid rgba(255, 255, 255, 0.1); box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37); color: #f5f5f0; }
    
    /* Header */
    header.fs-header { text-align: center; margin-bottom: 3rem; padding-bottom: 1.5rem; border-bottom: 1px solid rgba(255, 255, 255, 0.1); }
    header.fs-header h1 { font-size: 2rem; margin-bottom: 0.75rem; color: #f5f5f0; line-height: 1.2; }
    
    /* Header Sub-info */
    .fs-sub-info { display: flex; align-items: center; justify-content: center; gap: 0.75rem; font-size: 1rem; color: rgba(245, 245, 240, 0.9); }
    .fs-period { font-weight: 600; background: rgba(255, 255, 255, 0.1); padding: 0.2rem 0.6rem; border-radius: 4px; }
    .fs-divider { opacity: 0.3; }
    .fs-type { opacity: 0.8; }

    /* Sections */
    section.fs-section { display: block; background: rgba(54, 54, 54, 0.2); margin-bottom: 2rem; padding: 1.5rem; border-radius: 15px; backdrop-filter: blur(5px); border: 1px solid rgba(255, 255, 255, 0.05); }
    section.fs-section h2 { margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 1px solid rgba(255, 255, 255, 0.1); font-size: 1.5rem; color: #f5f5f0; }
    section.fs-section h3 { margin-bottom: 0.75rem; font-size: 1.2rem; color: #e0e0e0; }
    section.fs-section p { margin-bottom: 1rem; line-height: 1.6; color: rgba(245,245,245,0.9); }
    
    /* Tables */
    table.fs-table { width: 100%; border-collapse: separate; border-spacing: 0 0.4rem; margin-bottom: 0.5rem; }
    table.fs-table thead th { text-align: right; padding: 0.5rem; font-size: 0.9rem; opacity: 0.7; font-weight: 500; }
    table.fs-table thead th:first-child { text-align: left; }
    
    table.fs-table tbody tr td, 
    table.fs-table tbody tr th { background: rgba(54, 54, 54, 0.2); padding: 0.6rem 1rem; vertical-align: middle; }
    
    table.fs-table tbody tr th { text-align: left; font-weight: normal; border-top-left-radius: 8px; border-bottom-left-radius: 8px; color: #f5f5f0; }
    table.fs-table tbody tr td { text-align: right; border-top-right-radius: 8px; border-bottom-right-radius: 8px; font-family: 'Roboto Mono', monospace; }
    /* Fix for multi-column tables radius */
    table.fs-table tbody tr td:not(:last-child) { border-radius: 0; }
    table.fs-table tbody tr th:not(:last-child) { border-radius: 0; border-top-left-radius: 8px; border-bottom-left-radius: 8px; }
    table.fs-table tbody tr td:last-child { border-top-left-radius: 0; border-bottom-left-radius: 0; border-top-right-radius: 8px; border-bottom-right-radius: 8px; }

    /* Section Footers */
    footer.fs-section-footer { display: block; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(255, 255, 255, 0.1); }
    
    .fs-flex-item { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; background: rgba(54, 54, 54, 0.2); border-radius: 8px; font-weight: bold; }
    aside.fs-summary { display: block; background: rgba(54, 54, 54, 0.4); padding: 1.5rem; border-radius: 15px; margin-top: 2rem; border: 1px solid rgba(255, 255, 255, 0.1); }
    
    /* Utilities */
    .fs-percent { color: rgba(245, 245, 240, 0.7); font-size: 0.9em; margin-left: 0.5rem; font-weight: normal; }
    .fs-note { display: block; font-size: 0.8rem; color: rgba(255,255,255,0.6); margin-top: 0.25rem; font-style: italic; }
    .fs-positive { color: #4CAF50; }
    .fs-negative { color: #FF5252; }
    
    /* Text Content */
    .fs-text-content { white-space: pre-wrap; }

    /* Split Layout */
    .fs-split-top { border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important; border-bottom: none !important; margin-bottom: 0 !important; padding-bottom: 1rem !important; }
    .fs-split-bottom { border-top-left-radius: 0 !important; border-top-right-radius: 0 !important; border-top: none !important; margin-top: 0 !important; padding-top: 1rem !important; }

    @media (max-width: 600px) { 
        header.fs-header h1 { font-size: 1.5rem; } 
        table.fs-table tbody tr td, table.fs-table tbody tr th { font-size: 0.85rem; padding: 0.5rem; }
        .fs-sub-info { flex-direction: column; gap: 0.25rem; }
        .fs-divider { display: none; }
        /* Scrollable tables for complex reports */
        figure.fs-figure { overflow-x: auto; }
        table.fs-table { min-width: 500px; }
    }
</style>
`;

const TRANSLATIONS = {
    KO: {
        incomeTitle: '손익계산서',
        balanceTitle: '재무상태표',
        budgetCompTitle: '예산 결산 비교',
        nextBudgetTitle: '내년도 예산 안',
        businessPlanTitle: '내년도 사업계획서',
        priorCompTitle: '전년 대비 비교',
        revenueHeader: 'Ⅰ. 수익',
        revenueTotal: '수익 총계',
        expenseHeader: 'Ⅱ. 비용',
        expenseTotal: '비용 총계',
        netIncomeHeader: 'Ⅲ. 당기순이익',
        netIncomeLabel: '당기 순이익',
        assetsHeader: 'Ⅰ. 자산',
        assetsTotal: '자산 총계',
        budget: '예산(E)',
        actual: '실적',
        variance: '차이',
        current: '당기',
        proposed: '차기(안)',
        rationale: '산출 근거',
        category: '항목',
        change: '증감',
        note: '비고',
        prior: '전기'
    },
    EN: {
        incomeTitle: 'Income Statement',
        balanceTitle: 'Balance Sheet',
        budgetCompTitle: 'Budget vs Actual',
        nextBudgetTitle: 'Next Year Budget Proposal',
        businessPlanTitle: 'Next Year Business Plan',
        priorCompTitle: 'YoY Comparison',
        revenueHeader: 'I. Revenue',
        revenueTotal: 'Total Revenue',
        expenseHeader: 'II. Expenses',
        expenseTotal: 'Total Expenses',
        netIncomeHeader: 'III. Net Income',
        netIncomeLabel: 'Net Income',
        assetsHeader: 'I. Assets',
        assetsTotal: 'Total Assets',
        budget: 'Budget(E)',
        actual: 'Actual',
        variance: 'Var',
        current: 'Current',
        proposed: 'Proposed',
        rationale: 'Rationale',
        category: 'Category',
        change: 'Change',
        note: 'Note',
        prior: 'Prior'
    }
};

export const generateFinancialHtml = (
    data: FinancialReport, 
    type: ReportType, 
    currencySymbol: string, 
    language: OutputLanguage,
    period?: string
) => {
  const t = TRANSLATIONS[language];
  const displayPeriod = period || data.year;
  const formatMoney = (amount: number) => `${currencySymbol}${amount.toLocaleString()}`;
  
  // Determine Title based on Type
  let mainTitle = data.title;
  let subTitle = '';
  
  switch(type) {
      case ReportType.INCOME_STATEMENT: subTitle = t.incomeTitle; break;
      case ReportType.BALANCE_SHEET: subTitle = t.balanceTitle; break;
      case ReportType.BUDGET_COMPARISON: subTitle = t.budgetCompTitle; break;
      case ReportType.NEXT_YEAR_BUDGET: subTitle = t.nextBudgetTitle; break;
      case ReportType.BUSINESS_PLAN: subTitle = t.businessPlanTitle; break;
      case ReportType.PRIOR_YEAR_COMPARISON: subTitle = t.priorCompTitle; break;
  }

  const headerBlock = `
    <header class="fs-header">
        <h1>${mainTitle}</h1>
        <div class="fs-sub-info">
            <span class="fs-period">${displayPeriod}</span>
            <span class="fs-divider">|</span>
            <span class="fs-type">${subTitle}</span>
        </div>
    </header>
  `;

  let bodyContent = '';

  // 1. INCOME STATEMENT
  if (type === ReportType.INCOME_STATEMENT) {
    const createRows = (items: typeof data.revenueItems) => items.map(item => `
        <tr>
            <th scope="row">${item.label} <span class="fs-percent">(${item.percentage}%)</span></th>
            <td>${formatMoney(item.amount)}</td>
        </tr>
    `).join('');

    bodyContent += `
        <section class="fs-section">
            <h2>${t.revenueHeader}</h2>
            <figure class="fs-figure"><table class="fs-table"><tbody>${createRows(data.revenueItems)}</tbody></table></figure>
            <footer class="fs-section-footer"><div class="fs-flex-item"><span>${t.revenueTotal}</span><span>${formatMoney(data.totalRevenue)}</span></div></footer>
        </section>
        <section class="fs-section">
            <h2>${t.expenseHeader}</h2>
            <figure class="fs-figure"><table class="fs-table"><tbody>${createRows(data.expenseItems)}</tbody></table></figure>
            <footer class="fs-section-footer"><div class="fs-flex-item"><span>${t.expenseTotal}</span><span>${formatMoney(data.totalExpense)}</span></div></footer>
        </section>
        <aside class="fs-summary">
            <h2>${t.netIncomeHeader}</h2>
            <div class="fs-flex-item"><span>${t.netIncomeLabel}</span><span class="${data.netIncome >= 0 ? 'fs-positive' : 'fs-negative'}">${formatMoney(data.netIncome)}</span></div>
        </aside>
    `;
  } 
  
  // 2. BALANCE SHEET
  else if (type === ReportType.BALANCE_SHEET) {
    const assets = data.assets;
    const createRows = (items: any[]) => items.map(item => `<tr><th scope="row">${item.label}</th><td>${formatMoney(item.amount)}</td></tr>`).join('');
    
    bodyContent += `
        <section class="fs-section">
            <h2>${t.assetsHeader}</h2>
            <figure class="fs-figure">
                <table class="fs-table">
                    <tbody>
                        ${assets?.current?.length ? `<tr class="fs-sub-header"><th colspan="2">Current Assets</th></tr>${createRows(assets.current)}` : ''}
                        ${assets?.nonCurrent?.length ? `<tr class="fs-sub-header"><th colspan="2">Non-Current Assets</th></tr>${createRows(assets.nonCurrent)}` : ''}
                    </tbody>
                </table>
            </figure>
            <footer class="fs-section-footer"><div class="fs-flex-item"><span>${t.assetsTotal}</span><span>${formatMoney(assets?.total || 0)}</span></div></footer>
        </section>
    `;
  }

  // 3. BUDGET COMPARISON
  else if (type === ReportType.BUDGET_COMPARISON && data.budgetComparison) {
      const { items, totalBudget, totalActual } = data.budgetComparison;
      const rows = items.map(item => `
        <tr>
            <th scope="row">${item.category}
                ${item.note ? `<span class="fs-note">${item.note}</span>` : ''}
            </th>
            <td>${formatMoney(item.budget)}</td>
            <td>${formatMoney(item.actual)}</td>
            <td class="${item.variance >= 0 ? 'fs-positive' : 'fs-negative'}">${item.variancePercent}</td>
        </tr>
      `).join('');

      bodyContent += `
        <section class="fs-section">
            <h2>Budget Execution Review</h2>
            <figure class="fs-figure">
                <table class="fs-table">
                    <thead>
                        <tr>
                            <th>${t.category}</th>
                            <th>${t.budget}</th>
                            <th>${t.actual}</th>
                            <th>${t.variance}</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </figure>
            <footer class="fs-section-footer">
                <div class="fs-flex-item">
                    <span>Total Actual vs Budget</span>
                    <span>${formatMoney(totalActual)} / ${formatMoney(totalBudget)}</span>
                </div>
            </footer>
        </section>
      `;
  }

  // 4. NEXT YEAR BUDGET
  else if (type === ReportType.NEXT_YEAR_BUDGET && data.nextYearBudget) {
      const { items, totalCurrent, totalProposed } = data.nextYearBudget;
      const rows = items.map(item => `
        <tr>
            <th scope="row">${item.category}
                <span class="fs-note">${item.rationale}</span>
            </th>
            <td>${formatMoney(item.currentAmount)}</td>
            <td>${formatMoney(item.proposedAmount)}</td>
            <td class="${parseFloat(item.changePercent) > 0 ? 'fs-negative' : 'fs-positive'}">${item.changePercent}</td>
        </tr>
      `).join('');

      bodyContent += `
        <section class="fs-section">
            <h2>Fiscal Proposal</h2>
            <figure class="fs-figure">
                <table class="fs-table">
                    <thead>
                        <tr>
                            <th>${t.category}</th>
                            <th>${t.current}</th>
                            <th>${t.proposed}</th>
                            <th>${t.change}</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </figure>
            <footer class="fs-section-footer">
                <div class="fs-flex-item">
                    <span>Total Proposed Budget</span>
                    <span>${formatMoney(totalProposed)}</span>
                </div>
            </footer>
        </section>
      `;
  }

  // 5. BUSINESS PLAN
  else if (type === ReportType.BUSINESS_PLAN && data.businessPlan) {
      const sections = data.businessPlan.sections.map(sec => `
        <section class="fs-section">
            <h3>${sec.heading}</h3>
            <div class="fs-text-content">
                <p>${sec.content}</p>
            </div>
        </section>
      `).join('');
      
      bodyContent += `
        <div class="fs-doc-body">
            ${sections}
        </div>
      `;
  }

  // 6. PRIOR YEAR COMPARISON (New)
  else if (type === ReportType.PRIOR_YEAR_COMPARISON && data.priorYearComparison) {
      const { items, totalCurrent, totalPrior } = data.priorYearComparison;
      const rows = items.map(item => `
        <tr>
            <th scope="row">${item.category}</th>
            <td>${formatMoney(item.priorAmount)}</td>
            <td>${formatMoney(item.currentAmount)}</td>
            <td class="${item.changeAmount >= 0 ? 'fs-positive' : 'fs-negative'}">${item.changePercent}</td>
        </tr>
      `).join('');

      bodyContent += `
        <section class="fs-section">
            <h2>Year-Over-Year Performance</h2>
            <figure class="fs-figure">
                <table class="fs-table">
                    <thead>
                        <tr>
                            <th>${t.category}</th>
                            <th>${t.prior}</th>
                            <th>${t.current}</th>
                            <th>${t.change}</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </figure>
            <footer class="fs-section-footer">
                <div class="fs-flex-item">
                    <span>Total Comparison (Prior / Current)</span>
                    <span>${formatMoney(totalPrior)} / ${formatMoney(totalCurrent)}</span>
                </div>
            </footer>
        </section>
      `;
  }
  else {
      bodyContent = `<section class="fs-section"><p>Data for this report type was not generated.</p></section>`;
  }

  // Wrap and return
  const fullHtml = `
${getCss()}
<main class="fs-container">
    ${headerBlock}
    ${bodyContent}
</main>
  `.trim();

  // Simple split logic
  const splitMarker = '</section>';
  const firstSectionIndex = bodyContent.indexOf(splitMarker, bodyContent.indexOf('<section class="fs-section"')); 
  let part1 = fullHtml;
  let part2 = "<!-- No Part 2 -->";

  if (firstSectionIndex !== -1) {
      const splitPoint = firstSectionIndex + splitMarker.length;
      part1 = `${getCss()}<main class="fs-container fs-split-top">${headerBlock}${bodyContent.substring(0, splitPoint)}</main>`;
      part2 = `<main class="fs-container fs-split-bottom">${bodyContent.substring(splitPoint)}</main>`;
  }

  return { full: fullHtml, part1, part2 };
};