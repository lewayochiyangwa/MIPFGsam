"use client";

import React, { useMemo } from "react";

// ── types ────────────────────────────────────────────────────────────────────
interface FumSums {
  moneyMarketPrescribedTotal:   number;
  moneyMarketUnPrescribedTotal: number;
  equityTotal:                   number;
  propertyTotal:                 number;
  bondPrescribedTotal:           number;
  bondUnprescribedTotal:         number;
  cashTotal:                     number;
}

interface FumRow {
  label:    string;
  value:    number;
  isTotal?: boolean;
}

// ── helpers ──────────────────────────────────────────────────────────────────
const fmt = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ── component ─────────────────────────────────────────────────────────────────
interface Props {
  sums?:    FumSums | null;
  loading?: boolean;
  error?:   string | null;
}

const Table_FundsUnderManagement = ({ sums, loading, error }: Props) => {
  const rows: FumRow[] = useMemo(() => {
    if (!sums) return [];

    // Show prescribed and unprescribed separately
    const base: FumRow[] = [
      { label: "EQUITIES",              value: sums.equityTotal ?? 0 },
      { label: "MM Prescribed",         value: sums.moneyMarketPrescribedTotal ?? 0 },
      { label: "MM UnPrescribed",       value: sums.moneyMarketUnPrescribedTotal ?? 0 },
      { label: "Bond Prescribed",       value: sums.bondPrescribedTotal ?? 0 },
      { label: "Bond UnPrescribed",     value: sums.bondUnprescribedTotal ?? 0 },
      { label: "PROPERTY",              value: sums.propertyTotal ?? 0 },
      { label: "UNIT TRUSTS",           value: sums.cashTotal ?? 0 },
    ];

    const total = base.reduce((acc, r) => acc + r.value, 0);
    base.push({ label: "TOTAL VALUATION", value: total, isTotal: true });
    return base;
  }, [sums]);

  // ── loading / error states ─────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="w-full flex flex-col items-center justify-center gap-2 py-10">
        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-blue-400" />
        <p className="text-sm text-slate-500">Loading Summary…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full py-6 text-center">
        <p className="text-red-500 text-sm">Error: {error}</p>
      </div>
    );
  }

  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <div className="w-full overflow-hidden rounded-md border border-[#bdd7ee] mt-2">
      <p className="text-[#1f6fbf] text-xs italic font-semibold px-1 pt-1 pb-0.5 bg-white">
        FUM – Summary
      </p>

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr style={{ background: "#4472C4" }}>
            <th className="text-left text-white font-bold py-2 px-3" style={{ width: "60%" }}>
              Portfolio Type
            </th>
            <th className="text-right text-white font-bold py-2 px-3">
              Valuation
            </th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row, idx) => {
            const isEven  = idx % 2 === 0;
            const isTotal = row.isTotal;

            return (
              <tr
                key={row.label}
                style={{
                  background: isTotal
                    ? "#dce6f1"
                    : isEven
                    ? "#ffffff"
                    : "#cfe2f3",
                }}
              >
                <td
                  className="py-1.5 px-3 font-bold text-slate-800"
                  style={{ borderBottom: "1px solid #bdd7ee" }}
                >
                  {row.label}
                </td>
                <td
                  className="py-1.5 px-3 text-right text-slate-700"
                  style={{ borderBottom: "1px solid #bdd7ee" }}
                >
                  {fmt(row.value)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default Table_FundsUnderManagement;
