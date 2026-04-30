"use client";

import React, { useEffect, useState } from "react";
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function toTransactionRange(date: Date | string | null | undefined) {
  let d: Date;
  if (!date) d = new Date();
  else if (typeof date === 'string') d = new Date(date);
  else d = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  const year  = d.getFullYear();
  const month = d.getMonth();
  const last  = new Date(year, month + 1, 0).getDate();
  return {
    startDate: `01 ${MONTH_NAMES[month]} ${year}`,
    endDate:   `${String(last).padStart(2, '0')} ${MONTH_NAMES[month]} ${year}`,
  };
}

interface Props {
  selectedDate?: Date | string | null;
}

interface TransactionItem {
  deposits?:   string | number;
  withdrawal?: string | number;
}

interface TableDataItem {
  name: string;
  value: number;
  weight: number;
}

interface TableData {
  items: TableDataItem[];
  totalValue: number;
}

export default function Table_CashMovementVV({ selectedDate }: Props) {
  const [tableData, setTableData] = useState<TableData>({ items: [], totalValue: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTableData = async () => {
      try {
        setLoading(true);

        let targetDateStr = "";
        if (!selectedDate) {
          targetDateStr = new Date().toISOString();
        } else if (typeof selectedDate === 'string') {
          targetDateStr = selectedDate;
        } else if (selectedDate instanceof Date) {
          // Adjust for timezone offset if it's a local Date
          targetDateStr = new Date(selectedDate.getTime() - (selectedDate.getTimezoneOffset() * 60000)).toISOString();
        } else {
          targetDateStr = new Date().toISOString();
        }

        // Endpoints to consume
        const endpoints = [
          {
            url: getApiUrl(API_CONFIG.ANALYTICS.TRANSACTION),
            payload: toTransactionRange(selectedDate)
          },
          {
            url: getApiUrl(API_CONFIG.ANALYTICS.MATURITIESCASHMOVEMENT),
            payload: { endDate: targetDateStr }
          },
          {
            url: getApiUrl(API_CONFIG.ANALYTICS.PLACEMENTSCASHMOVEMENT),
            payload: { endDate: targetDateStr }
          }
        ];

        const [txRes, matRes, placeRes] = await Promise.all(
          endpoints.map(ep => fetch(ep.url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(ep.payload)
          }))
        );

        const txResult = await txRes.json();
        const matResult = await matRes.json();
        const placeResult = await placeRes.json();

        // 1. Transaction Data (Deposits & Withdrawals)
        let totalDeposits = 0;
        let totalWithdrawals = 0;
        if (txResult.status === "Ok" && txResult.data) {
          txResult.data.forEach((item: TransactionItem) => {
            if (item.deposits)   totalDeposits    += parseFloat(String(item.deposits).replace(/,/g, ""));
            if (item.withdrawal) totalWithdrawals += parseFloat(String(item.withdrawal).replace(/,/g, ""));
          });
        }

        // 2. Maturities Cash Movement
        let assetMaturities = 0;
        let liabilityMaturities = 0;
        if (matResult.status === "Ok" && matResult.data && matResult.data.length > 0) {
          const matData = matResult.data[0];
          assetMaturities = parseFloat(matData.totalMaturities || 0);
          liabilityMaturities = parseFloat(matData.totalMaturitiesLiability || 0);
        }

        // 3. Placements Cash Movement
        let assetPlacements = 0;
        let liabilityPlacements = 0;
        if (placeResult.status === "Ok" && placeResult.data && placeResult.data.length > 0) {
          const placeData = placeResult.data[0];
          assetPlacements = parseFloat(placeData.totalPlacements || 0);
          liabilityPlacements = parseFloat(placeData.totalPlacementsLiability || 0);
        }

        const rawData = [
          { name: "Total Deposits", value: totalDeposits },
          { name: "Total Withdrawals", value: totalWithdrawals },
          { name: "Asset Maturities", value: assetMaturities },
          { name: "Liability Maturities", value: liabilityMaturities },
          { name: "Asset Placements", value: assetPlacements },
          { name: "Liability Placements", value: liabilityPlacements }
        ];

        const totalValue = rawData.reduce((acc, curr) => acc + curr.value, 0);

        const finalData = rawData.map(item => ({
          ...item,
          weight: totalValue > 0 ? (item.value / totalValue) * 100 : 0
        }));

        setTableData({ items: finalData, totalValue });
      } catch (err: any) {
        setError(err.message);
        console.error("Error fetching table data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTableData();
  }, [selectedDate]);

  if (loading) {
    return (
      <div className="w-full h-[400px] flex flex-col items-center justify-center">
        <p>Loading table data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-[400px] flex flex-col items-center justify-center">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  const { items, totalValue } = tableData;

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  };

  return (
    <div className="w-full flex flex-col items-center justify-center h-[400px] overflow-auto px-4">
      <table className="w-full text-sm border-collapse border border-black text-black">
        <thead>
          <tr>
            <th className="border border-black p-2 text-left font-normal bg-white"></th>
            <th className="border border-black p-2 text-left font-normal bg-white">Values</th>
            <th className="border border-black p-2 text-left font-normal bg-white">Weight</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.name}>
              <td className="border border-black p-2 text-left">{item.name}</td>
              <td className="border border-black p-2 text-right">{formatNumber(item.value)}</td>
              <td className="border border-black p-2 text-right">{formatNumber(item.weight)}%</td>
            </tr>
          ))}
          <tr>
            <td className="border border-black p-2 text-left">Total</td>
            <td className="border border-black p-2 text-right">US${formatNumber(totalValue)}</td>
            <td className="border border-black p-2 text-right">100%</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
