const formatPHP = (amount) =>
  '\u20B1' + new Intl.NumberFormat('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount ?? 0);

const formatCurrencyNative = (amount, currency) => {
  if (!currency || currency === 'PHP') return formatPHP(amount);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount ?? 0);
};

const formatDate = (date) =>
  new Intl.DateTimeFormat('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
  }).format(new Date(date));

export const exportTransactionsPDF = (transactions, user, filters = {}) => {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + (t.amountInPHP || t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + (t.amountInPHP || t.amount), 0);

  const net = totalIncome - totalExpense;

  const filterParts = [];
  if (filters.type) filterParts.push(`Type: ${filters.type}`);
  if (filters.startDate) filterParts.push(`From: ${formatDate(filters.startDate)}`);
  if (filters.endDate) filterParts.push(`To: ${formatDate(filters.endDate)}`);

  const rows = transactions.map((t) => {
    const isIncome = t.type === 'income';
    const amountColor = isIncome ? '#22c55e' : '#e8eaf2';
    const typeColor = isIncome ? '#22c55e' : '#ef4444';
    const nativeAmount = t.currency && t.currency !== 'PHP'
      ? formatCurrencyNative(t.amount, t.currency)
      : '—';

    return `
      <tr>
        <td>${formatDate(t.date)}</td>
        <td>${t.description || t.merchant || t.category || '—'}</td>
        <td>${t.category}</td>
        <td style="color: ${typeColor}; font-weight: 600;">
          ${t.type.charAt(0).toUpperCase() + t.type.slice(1)}
        </td>
        <td class="right">${nativeAmount}</td>
        <td class="right" style="color: ${amountColor}; font-weight: 600;">
          ${isIncome ? '+' : '-'}${formatPHP(t.amountInPHP || t.amount)}
        </td>
      </tr>
    `;
  }).join('');

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>FinWise — Transaction Report</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700;800&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          font-family: 'DM Sans', sans-serif;
          background: #0d0f14;
          color: #e8eaf2;
          padding: 40px;
          font-size: 13px;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        /* Header */
        .header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 32px;
          padding-bottom: 20px;
          border-bottom: 1px solid #252835;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .brand-icon {
          width: 36px;
          height: 36px;
          background: rgba(79,110,247,0.15);
          border: 1px solid rgba(79,110,247,0.3);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #4f6ef7;
          font-size: 18px;
          font-family: 'Syne', sans-serif;
          font-weight: 800;
        }

        .brand-name {
          font-family: 'Syne', sans-serif;
          font-size: 22px;
          font-weight: 700;
          color: #e8eaf2;
          letter-spacing: -0.5px;
        }

        .header-right { text-align: right; }

        .report-title {
          font-family: 'Syne', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #e8eaf2;
          margin-bottom: 4px;
        }

        .report-meta { font-size: 11px; color: #8b90a7; line-height: 1.6; }

        /* Summary cards */
        .summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 28px;
        }

        .card {
          background: #1a1e28;
          border-radius: 10px;
          padding: 16px 18px;
        }

        .card-income { border: 1px solid rgba(34,197,94,0.3); }
        .card-expense { border: 1px solid rgba(239,68,68,0.3); }
        .card-net-pos { border: 1px solid rgba(34,197,94,0.3); }
        .card-net-neg { border: 1px solid rgba(239,68,68,0.3); }

        .card-label {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.6px;
          text-transform: uppercase;
          color: #8b90a7;
          margin-bottom: 8px;
        }

        .card-value {
          font-family: 'Syne', sans-serif;
          font-size: 20px;
          font-weight: 700;
        }

        .income-color { color: #22c55e; }
        .expense-color { color: #ef4444; }

        /* Filter info */
        .filters {
          font-size: 11px;
          color: #8b90a7;
          margin-bottom: 16px;
          padding: 8px 12px;
          background: #13161e;
          border-radius: 6px;
          border: 1px solid #252835;
        }

        /* Table */
        .table-wrap {
          background: #13161e;
          border: 1px solid #252835;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 16px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
        }

        col.date     { width: 12%; }
        col.desc     { width: 24%; }
        col.cat      { width: 16%; }
        col.type     { width: 10%; }
        col.original { width: 16%; }
        col.amount   { width: 22%; }

        thead tr {
          background: #1a1e28;
          border-bottom: 1px solid #252835;
        }

        th {
          padding: 10px 14px;
          text-align: left;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          color: #8b90a7;
        }

        th.right { text-align: right; }

        tbody tr {
          border-bottom: 1px solid #1c1f2b;
          transition: background 0.15s;
        }

        tbody tr:last-child { border-bottom: none; }
        tbody tr:nth-child(even) { background: #0f1218; }

        td {
          padding: 11px 14px;
          font-size: 12.5px;
          color: #e8eaf2;
          vertical-align: middle;
          word-wrap: break-word;
          overflow-wrap: break-word;
        }

        td.right { text-align: right; }

        /* Footer */
        .footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #1a1e28;
          border: 1px solid #252835;
          border-radius: 8px;
          padding: 12px 18px;
          margin-bottom: 32px;
        }

        .footer-count { font-size: 12px; color: #8b90a7; }

        .footer-net {
          font-family: 'Syne', sans-serif;
          font-size: 14px;
          font-weight: 700;
        }

        /* Page footer */
        .page-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 16px;
          border-top: 1px solid #252835;
          font-size: 10px;
          color: #555a72;
        }

        @media print {
          body { padding: 20px 30px; }
          @page { size: A4 landscape; margin: 10mm; }
          tbody tr:nth-child(even) { background: #0f1218 !important; }
        }
      </style>
    </head>
    <body>

      <div class="header">
        <div class="brand">
          <div class="brand-icon">F</div>
          <span class="brand-name">FinWise</span>
        </div>
        <div class="header-right">
          <div class="report-title">Transaction Report</div>
          <div class="report-meta">
            Generated ${formatDate(new Date())}<br>
            ${user?.name || ''}<br>
            ${transactions.length} transactions
          </div>
        </div>
      </div>

      <div class="summary">
        <div class="card card-income">
          <div class="card-label">Total Income</div>
          <div class="card-value income-color">${formatPHP(totalIncome)}</div>
        </div>
        <div class="card card-expense">
          <div class="card-label">Total Expenses</div>
          <div class="card-value expense-color">${formatPHP(totalExpense)}</div>
        </div>
        <div class="card ${net >= 0 ? 'card-net-pos' : 'card-net-neg'}">
          <div class="card-label">Net Balance</div>
          <div class="card-value ${net >= 0 ? 'income-color' : 'expense-color'}">${formatPHP(net)}</div>
        </div>
      </div>

      ${filterParts.length > 0 ? `
        <div class="filters">
          Filters applied: ${filterParts.join(' &nbsp;·&nbsp; ')}
        </div>
      ` : ''}

      <div class="table-wrap">
        <table>
          <colgroup>
            <col class="date" />
            <col class="desc" />
            <col class="cat" />
            <col class="type" />
            <col class="original" />
            <col class="amount" />
          </colgroup>
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Type</th>
              <th class="right">Original</th>
              <th class="right">Amount (PHP)</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>

      <div class="footer">
        <span class="footer-count">${transactions.length} transaction${transactions.length !== 1 ? 's' : ''}</span>
        <span class="footer-net ${net >= 0 ? 'income-color' : 'expense-color'}">
          Net: ${formatPHP(net)}
        </span>
      </div>

      <div class="page-footer">
        <span>FinWise — Personal Finance</span>
        <span>Generated on ${formatDate(new Date())}</span>
      </div>

      <script>
        window.onload = () => window.print();
      </script>

    </body>
    </html>
  `;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');

  // Clean up the blob URL after the window opens
  if (win) {
    win.onafterprint = () => URL.revokeObjectURL(url);
  }
};