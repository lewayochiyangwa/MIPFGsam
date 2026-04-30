"use client";

import React, { useEffect, useState } from "react";
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';

// Initialize 3D module on client side
if (typeof Highcharts === 'object' && typeof window !== 'undefined') {
  const init3D = require('highcharts/highcharts-3d');
  if (typeof init3D === 'function') {
    init3D(Highcharts);
  } else if (init3D && typeof init3D.default === 'function') {
    init3D.default(Highcharts);
  }
}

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

const COLORS = [
  "#4472C4", // Total Deposits - Blue
  "#ED7D31", // Total Withdrawals - Orange
  "#A5A5A5", // Asset Maturities - Grey
  "#FFC000", // Liability Maturities - Yellow
  "#5B9BD5", // Asset Placements - Light Blue
  "#70AD47", // Liability Placements - Green
];

interface Props {
  selectedDate?: Date | string | null;
}

interface TransactionItem {
  deposits?:   string | number;
  withdrawal?: string | number;
}

interface ChartSlice {
  name:  string;
  y:     number;
  color: string;
}

export default function PieChart_CashMovementVV({ selectedDate }: Props) {
  const [chartdata, setChartdata] = useState<ChartSlice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChartData = async () => {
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
          { name: "Total Deposits", y: totalDeposits, color: COLORS[0] },
          { name: "Total Withdrawals", y: totalWithdrawals, color: COLORS[1] },
          { name: "Asset Maturities", y: assetMaturities, color: COLORS[2] },
          { name: "Liability Maturities", y: liabilityMaturities, color: COLORS[3] },
          { name: "Asset Placements", y: assetPlacements, color: COLORS[4] },
          { name: "Liability Placements", y: liabilityPlacements, color: COLORS[5] }
        ];

        // Filter out zero values if needed, but per design all might be shown.
        // Actually, if a value is 0, it shouldn't have a label in the pie, but it can stay in legend.
        // Let's keep them all. Highcharts handles 0 values.
        setChartdata(rawData);
      } catch (err: any) {
        setError(err.message);
        console.error("Error fetching chart data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [selectedDate]);

  if (loading) {
    return (
      <div className="w-full h-72 flex flex-col items-center justify-center">
        <p>Loading chart data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-72 flex flex-col items-center justify-center">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  const options = {
    chart: {
      type: 'pie',
      backgroundColor: 'transparent',
      margin: [0, 0, 0, 0],
      spacing: [0, 0, 0, 0]
    },
    title: {
      text: null
    },
    tooltip: {
      pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b>'
    },
    plotOptions: {
      pie: {
        allowPointSelect: true,
        cursor: 'pointer',
        size: '100%',
        showInLegend: true,
        dataLabels: {
          enabled: true,
          useHTML: true,
          distance: -40, // Put labels inside the pie
          formatter: function (this: any) {
            if (this.percentage === 0) return null;
            return `<div style="background-color: #333; color: white; padding: 2px 6px; border-radius: 2px; font-weight: bold; font-size: 11px;">${Math.round(this.percentage)}%</div>`;
          }
        }
      }
    },
    legend: {
      align: 'right',
      verticalAlign: 'middle',
      layout: 'vertical',
      itemStyle: {
        fontWeight: 'normal',
        fontSize: '12px'
      },
      symbolRadius: 0 // Square legend symbols
    },
    credits: {
      enabled: false
    },
    series: [{
      type: 'pie',
      name: 'Percentage',
      data: chartdata
    }]
  };

  return (
    <div className="w-full flex flex-col items-center justify-center h-[400px]">
      <HighchartsReact
        highcharts={Highcharts}
        options={options}
        containerProps={{ style: { width: "100%", height: "100%" } }}
      />
    </div>
  );
}
