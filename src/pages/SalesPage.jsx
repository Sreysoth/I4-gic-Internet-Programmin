import { useState } from "react";
import ReceiptModal from "../components/ReceiptModal";
import SalesReportModal from "../components/SalesReportModal";

function toLocalParts(iso) {
  const d = new Date(iso);
  const year = String(d.getFullYear());
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return {
    dayKey: `${year}-${month}-${day}`,
    monthKey: `${year}-${month}`,
    yearKey: year,
  };
}

function formatDayLabel(dayStr) {
  if (!dayStr) return "";
  const [y, m, d] = dayStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatMonthLabel(monthStr) {
  if (!monthStr) return "";
  const [y, m] = monthStr.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  });
}

function getTodayString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function SalesPage({ sales, user }) {
  const [todayStr] = useState(getTodayString);
  const thisMonthStr = todayStr.slice(0, 7);
  const thisYearStr = todayStr.slice(0, 4);

  const [search, setSearch] = useState("");
  const [cashierFilter, setCashierFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [periodType, setPeriodType] = useState("all");
  const [fromDay, setFromDay] = useState(todayStr);
  const [toDay, setToDay] = useState(todayStr);
  const [fromMonth, setFromMonth] = useState(thisMonthStr);
  const [toMonth, setToMonth] = useState(thisMonthStr);
  const [fromYear, setFromYear] = useState(thisYearStr);
  const [toYear, setToYear] = useState(thisYearStr);

  const [selectedSale, setSelectedSale] = useState(null);
  const [reportConfig, setReportConfig] = useState(null);

  const cashiers = ["All", ...new Set(sales.map((s) => s.cashier))];

  const filtered = sales.filter((sale) => {
    const { dayKey, monthKey, yearKey } = toLocalParts(sale.createdAt);

    if (periodType === "day") {
      if (fromDay && dayKey < fromDay) return false;
      if (toDay && dayKey > toDay) return false;
    } else if (periodType === "month") {
      if (fromMonth && monthKey < fromMonth) return false;
      if (toMonth && monthKey > toMonth) return false;
    } else if (periodType === "year") {
      if (fromYear && yearKey < fromYear) return false;
      if (toYear && yearKey > toYear) return false;
    }

    const matchCashier =
      cashierFilter === "All" || sale.cashier === cashierFilter;
    const matchMethod =
      paymentFilter === "All" || sale.paymentMethod === paymentFilter;
    const q = search.trim().toLowerCase();
    const matchText =
      !q ||
      sale.id.toLowerCase().includes(q) ||
      sale.cashier.toLowerCase().includes(q) ||
      sale.items.some((item) => item.name.toLowerCase().includes(q));

    return matchCashier && matchMethod && matchText;
  });

  const getRangeLabel = () => {
    if (periodType === "day") {
      const start = fromDay ? formatDayLabel(fromDay) : "Start";
      const end = toDay ? formatDayLabel(toDay) : "Now";
      return `${start} – ${end}`;
    }
    if (periodType === "month") {
      const start = fromMonth ? formatMonthLabel(fromMonth) : "Start";
      const end = toMonth ? formatMonthLabel(toMonth) : "Now";
      return `${start} – ${end}`;
    }
    if (periodType === "year") {
      return `${fromYear || "Start"} – ${toYear || "Now"}`;
    }
    return "All sales (Whole history)";
  };

  const openWholeOrRangeReport = () => {
    setReportConfig({
      sales: filtered,
      rangeLabel: getRangeLabel(),
      cashierLabel: cashierFilter,
      paymentLabel: paymentFilter,
      printedAt: new Date().toISOString(),
    });
  };

  const openSingleSaleReport = (sale) => {
    setReportConfig({
      sales: [sale],
      rangeLabel: `Single sale · ${sale.id}`,
      cashierLabel: sale.cashier,
      paymentLabel: sale.paymentMethod,
      printedAt: new Date().toISOString(),
    });
  };

  const totalRevenue = filtered.reduce((sum, s) => sum + s.total, 0);

  return (
    <div>
      <div className="no-print">
        <div className="page-header">
          <h1>Sales History</h1>
          <div className="action-cells">
            <div className="summary-pill">
              {filtered.length} sale{filtered.length === 1 ? "" : "s"} · Total $
              {totalRevenue.toFixed(2)}
            </div>
            <button
              type="button"
              className="btn-dark"
              disabled={filtered.length === 0}
              onClick={openWholeOrRangeReport}
            >
              Print Report
            </button>
          </div>
        </div>

        <div className="report-filter-panel">
          <div className="filter-bar">
            <select
              value={periodType}
              onChange={(e) => setPeriodType(e.target.value)}
            >
              <option value="all">Whole Selling (All)</option>
              <option value="day">Day to Day</option>
              <option value="month">Month to Month</option>
              <option value="year">Year to Year</option>
            </select>

            {periodType === "day" && (
              <>
                <input
                  type="date"
                  value={fromDay}
                  onChange={(e) => setFromDay(e.target.value)}
                />
                <span className="range-sep">to</span>
                <input
                  type="date"
                  value={toDay}
                  onChange={(e) => setToDay(e.target.value)}
                />
              </>
            )}

            {periodType === "month" && (
              <>
                <input
                  type="month"
                  value={fromMonth}
                  onChange={(e) => setFromMonth(e.target.value)}
                />
                <span className="range-sep">to</span>
                <input
                  type="month"
                  value={toMonth}
                  onChange={(e) => setToMonth(e.target.value)}
                />
              </>
            )}

            {periodType === "year" && (
              <>
                <input
                  type="number"
                  min="2000"
                  max="2100"
                  className="small-input"
                  value={fromYear}
                  onChange={(e) => setFromYear(e.target.value)}
                />
                <span className="range-sep">to</span>
                <input
                  type="number"
                  min="2000"
                  max="2100"
                  className="small-input"
                  value={toYear}
                  onChange={(e) => setToYear(e.target.value)}
                />
              </>
            )}
          </div>

          <div className="filter-bar" style={{ marginBottom: 0 }}>
            <input
              type="text"
              placeholder="Search by receipt #, cashier, or item"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              value={cashierFilter}
              onChange={(e) => setCashierFilter(e.target.value)}
            >
              {cashiers.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All cashiers" : c}
                </option>
              ))}
            </select>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
            >
              <option value="All">All payments</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="QR">QR</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="empty-state">
            No sales found for the selected filter/date range.
          </p>
        ) : (
          <table className="data-table clickable-rows">
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Date & Time</th>
                <th>Cashier</th>
                <th>Items</th>
                <th>Payment</th>
                <th>Discount</th>
                <th>Total</th>
                <th>Print / View</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((sale) => {
                const itemCount = sale.items.reduce((sum, i) => sum + i.qty, 0);
                return (
                  <tr key={sale.id} onClick={() => setSelectedSale(sale)}>
                    <td>
                      <strong>{sale.id}</strong>
                    </td>
                    <td>{new Date(sale.createdAt).toLocaleString()}</td>
                    <td>{sale.cashier}</td>
                    <td>{itemCount}</td>
                    <td>{sale.paymentMethod}</td>
                    <td>${sale.discount.toFixed(2)}</td>
                    <td>
                      <strong>${sale.total.toFixed(2)}</strong>
                    </td>
                    <td
                      className="action-cells"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => setSelectedSale(sale)}
                      >
                        Receipt
                      </button>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => openSingleSaleReport(sale)}
                      >
                        Report
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {selectedSale && (
        <ReceiptModal
          sale={selectedSale}
          onClose={() => setSelectedSale(null)}
        />
      )}

      {reportConfig && (
        <SalesReportModal
          sales={reportConfig.sales}
          rangeLabel={reportConfig.rangeLabel}
          cashierLabel={reportConfig.cashierLabel}
          paymentLabel={reportConfig.paymentLabel}
          printedBy={user?.name || "Admin"}
          printedAt={reportConfig.printedAt}
          onClose={() => setReportConfig(null)}
        />
      )}
    </div>
  );
}
