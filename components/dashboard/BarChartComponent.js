"use client";

import React, { useEffect, useState } from "react";
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
// Initialize 3D module on client side
if (typeof Highcharts === 'object' && typeof window !== 'undefined') {
  const init3D = require('highcharts/highcharts-3d');
  if (typeof init3D === 'function') {
    init3D(Highcharts);
  } else if (init3D && typeof init3D.default === 'function') {
    init3D.default(Highcharts);
  }
}

// Excel-like colors to match the design in the pictures
const COLORS = [
  "#4472C4", // blue
  "#ED7D31", // orange
  "#A5A5A5", // grey
  "#FFC000", // yellow
  "#5B9BD5",
  "#70AD47",
  "#264478",
  "#9E480E",
  "#636363",
  "#997300"
];

const BarChartComponent = () => {
  const [chartdata, setChartdata] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          getApiUrl(API_CONFIG.ANALYTICS.CLIENTDETAILS),
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ selectedDate: "string" })
          }
        );
        const result = await response.json();

        if (result.status === "Ok" && result.data) {
          // Filter valid data
          const validData = result.data.filter(
            (item) => item.counterpartyCategory && item.counterpartyCategory.trim() !== ""
          );

          // Calculate total sum
          let totalSum = 0;
          const originalPieces = validData.map((item) => {
            totalSum += item.recordCount;
            return {
              name: item.counterpartyCategory,
              y: item.recordCount,
            };
          });

          // Prepend the total so it takes the first color (Blue) and maps onto the array
          const transformedData = [
            { name: "Total no of clients", y: totalSum },
            ...originalPieces
          ].map((item, index) => ({
            ...item,
            color: COLORS[index % COLORS.length]
          }));

          setChartdata(transformedData);
        } else {
          setError("Failed to fetch chart data");
        }
      } catch (err) {
        setError(err.message);
        console.error("Error fetching chart data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, []);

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
      options3d: {
        enabled: true,
        alpha: 45,
        beta: 0
      },
      backgroundColor: 'transparent',
      margin: [10, 0, 10, 0],
      spacing: [0, 0, 0, 0]
    },
    title: null,
    tooltip: {
      pointFormat: '{series.name}: <b>{point.y}</b>'
    },
    plotOptions: {
      pie: {
        allowPointSelect: true,
        cursor: 'pointer',
        depth: 35,
        size: '100%',
        dataLabels: {
          enabled: true,
          useHTML: true,
          connectorWidth: 0,
          formatter: function () {
            // Apply the color of the point directly to the text
            return `<span style="color: ${this.point.color}; font-weight: bold; font-size: 13px;">${this.point.name}</span>`;
          },
          distance: 15, // Space from pie to label
          style: {
            textOutline: 'none'
          }
        }
      }
    },
    credits: {
      enabled: false
    },
    series: [{
      type: 'pie',
      name: 'Record Count',
      data: chartdata
    }]
  };

  return (
    <div className="w-full flex flex-col items-center justify-center relative z-10 h-[400px]">
      <HighchartsReact
        highcharts={Highcharts}
        options={options}
        containerProps={{ style: { width: "100%", height: "100%" } }}
      />
    </div>
  );
};

export default BarChartComponent;