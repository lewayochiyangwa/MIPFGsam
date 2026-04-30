"use client";

import React, { useEffect, useState } from "react";
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';

// Initialize 3D defaults
if (typeof Highcharts === 'object' && typeof window !== 'undefined') {
  const init3D = require('highcharts/highcharts-3d');
  if (typeof init3D === 'function') {
    init3D(Highcharts);
  } else if (init3D && typeof init3D.default === 'function') {
    init3D.default(Highcharts);
  }
}

const COLORS = [
  "#264478", // Dark Blue
  "#70AD47", // Green
  "#ED7D31", // Orange
  "#FFC000", // Yellow
];

interface Props {
  selectedDate?: Date | string | null;
}

interface ShareMovementItem {
  dealTypeName?: string;
  totalCost?:    number | string;
}

const BarChart_ShareMovement = ({ selectedDate }: Props) => {
  const [chartdata, setChartdata]   = useState<{ name: string; y: number; color: string }[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setLoading(true);
        let targetDateStr = "";
        
        if (!selectedDate) {
          targetDateStr = new Date().toISOString().split('T')[0];
        } else if (typeof selectedDate === 'string') {
          targetDateStr = selectedDate.split('T')[0];
        } else if (selectedDate instanceof Date) {
          targetDateStr = new Date(selectedDate.getTime() - (selectedDate.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
        } else {
          targetDateStr = new Date().toISOString().split('T')[0];
        }

        const response = await fetch(
          getApiUrl(API_CONFIG.ANALYTICS.SHAREMOVEMENT),
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ selectedDate: targetDateStr })
          }
        );
        const result = await response.json();

        if (result.status === "Ok" && result.data) {
          const fetchedCategories = result.data.map((item: ShareMovementItem) => item.dealTypeName || "Unknown");
          const fetchedData = result.data.map((item: ShareMovementItem, index: number) => {
            let numericVal = 0;
            if (typeof item.totalCost === 'string') {
               numericVal = parseFloat(item.totalCost.replace(/,/g, ''));
            } else if (typeof item.totalCost === 'number') {
               numericVal = item.totalCost;
            }
            return {
              name: item.dealTypeName || "Unknown",
              y: numericVal,
              color: COLORS[index % COLORS.length]
            };
          });

          setCategories(fetchedCategories);
          setChartdata(fetchedData);
        } else {
          setError(result.message || "Failed to fetch data");
        }
      } catch (err: any) {
        setError(err.message);
        console.error("Error fetching share movement:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [selectedDate]);

  const options = {
    chart: {
      type: 'column',
      options3d: {
        enabled: true,
        alpha: 15,
        beta: 15,
        depth: 50,
        viewDistance: 25
      },
      backgroundColor: 'transparent'
    },
    title: {
      text: null
    },
    xAxis: {
      categories: categories,
      labels: {
        skew3d: true,
        style: {
          fontSize: '13px',
          fontWeight: 'bold',
          color: '#333'
        }
      }
    },
    yAxis: {
      allowDecimals: true,
      min: 0,
      title: {
        text: 'Total Cost',
        skew3d: true,
        style: {
          fontWeight: 'bold',
        }
      }
    },
    tooltip: {
      pointFormat: '<span style="color:{point.color}">\u25CF</span> {series.name}: <b>{point.y:,.2f}</b><br/>'
    },
    plotOptions: {
      column: {
        depth: 25,
        dataLabels: {
          enabled: true,
          format: '{point.y:,.2f}',
          style: {
            textOutline: 'none',
            fontSize: '12px'
          }
        }
      }
    },
    credits: {
      enabled: false
    },
    series: [{
      name: 'Total Cost',
      data: chartdata,
      showInLegend: false
    }]
  };

  if (loading) {
    return (
      <div className="w-full h-[350px] flex flex-col items-center justify-center">
        <p>Loading Share Movement...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-[350px] flex flex-col items-center justify-center">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center items-center h-[350px]">
      <HighchartsReact
        highcharts={Highcharts}
        options={options}
        containerProps={{ style: { width: "100%", height: "100%" } }}
      />
    </div>
  );
};

export default BarChart_ShareMovement;
