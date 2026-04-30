"use client";

import React, { useMemo } from "react";
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';

const COLORS: Record<string, string> = {
  "EQUITIES":              "#4472C4",
  "MM Prescribed":         "#ED7D31",
  "MM UnPrescribed":       "#FF9F40",
  "Bond Prescribed":       "#A5A5A5",
  "Bond UnPrescribed":     "#D3D3D3",
  "PROPERTY":              "#FFC000",
  "UNIT TRUSTS":           "#5B9BD5",
};

interface FumSums {
  moneyMarketPrescribedTotal:   number;
  moneyMarketUnPrescribedTotal: number;
  equityTotal:                   number;
  propertyTotal:                 number;
  bondPrescribedTotal:           number;
  bondUnprescribedTotal:         number;
  cashTotal:                     number;
}

interface Props {
  sums?:    FumSums | null;
  loading?: boolean;
  error?:   string | null;
}

const DonutChart_FundsUnderManagement = ({ sums, loading, error }: Props) => {
  const chartdata = useMemo(() => {
    if (!sums) return [];

    // Show prescribed and unprescribed as separate slices
    const slices = [
      { name: "EQUITIES",           val: sums.equityTotal ?? 0 },
      { name: "MM Prescribed",      val: sums.moneyMarketPrescribedTotal ?? 0 },
      { name: "MM UnPrescribed",    val: sums.moneyMarketUnPrescribedTotal ?? 0 },
      { name: "Bond Prescribed",    val: sums.bondPrescribedTotal ?? 0 },
      { name: "Bond UnPrescribed",  val: sums.bondUnprescribedTotal ?? 0 },
      { name: "PROPERTY",           val: sums.propertyTotal ?? 0 },
      { name: "UNIT TRUSTS",        val: sums.cashTotal ?? 0 },
    ];

    return slices.map(s => ({
      name:  s.name,
      y:     s.val,
      color: COLORS[s.name],
    }));
  }, [sums]);

  const options: Highcharts.Options = {
    chart: {
      type: 'pie',
      backgroundColor: 'transparent',
      height: 280,
      spacing: [4, 4, 4, 4],
    },
    title: { text: undefined },
    tooltip: {
      pointFormat:
        '<span style="color:{point.color}">●</span> {series.name}: ' +
        '<b>{point.y:,.2f}</b> ({point.percentage:.1f}%)<br/>',
    },
    plotOptions: {
      pie: {
        innerSize: '55%',
        borderWidth: 2,
        borderColor: '#ffffff',
        startAngle: 0,
        dataLabels: {
          enabled: true,
          formatter: function (this: any) {
            if (!this.y || (this.percentage ?? 0) < 1) return null;
            const pct = Math.round(this.percentage ?? 0);
            return (
              '<div style="' +
              'background:#2d2d2d;color:#ffffff;' +
              'padding:2px 6px;border-radius:2px;' +
              'font-weight:700;font-size:11px;' +
              'line-height:1.4;text-align:center;">' +
              `${pct}%` +
              '</div>'
            );
          },
          useHTML: true,
          distance: -30,
          style: { textOutline: 'none' },
        },
        showInLegend: true,
      },
    },
    legend: {
      align: 'right',
      verticalAlign: 'middle',
      layout: 'vertical',
      itemStyle: {
        fontWeight: '600',
        fontSize: '11px',
        color: '#333333',
      },
      itemHoverStyle: { color: '#000000' },
      itemMarginBottom: 8,
      symbolRadius: 0,
      symbolWidth: 12,
      symbolHeight: 12,
    },
    credits: { enabled: false },
    series: [
      {
        type: 'pie',
        name: 'Valuation',
        data: chartdata,
      },
    ],
  };

  if (loading) {
    return (
      <div className="w-full flex flex-col items-center justify-center gap-2" style={{ height: 280 }}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-400" />
        <p className="text-sm text-slate-500">Loading Valuation Data…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full flex flex-col items-center justify-center" style={{ height: 280 }}>
        <p className="text-red-500 text-sm">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="w-full" style={{ height: 280 }}>
      <HighchartsReact
        highcharts={Highcharts}
        options={options}
        containerProps={{ style: { width: "100%", height: "100%" } }}
      />
    </div>
  );
};

export default DonutChart_FundsUnderManagement;
