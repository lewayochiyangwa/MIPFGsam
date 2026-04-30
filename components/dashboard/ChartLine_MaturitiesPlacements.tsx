"use client"

import { TrendingUp } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis, Legend } from "recharts"
import { useEffect, useState } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';
export const description = "A comparison line chart for maturities and placements"

const chartConfig = {
  maturitiesBuy: {
    label: "Maturities Buy",
    color: "#10b981", // Green color
  },
  maturitiesSell: {
    label: "Maturities Sell",
    color: "#ef4444", // Red color
  },
  placementsBuy: {
    label: "Placements Buy",
    color: "#3b82f6", // Blue color
  },
  placementsSell: {
    label: "Placements Sell",
    color: "#f59e0b", // Amber color
  },
} satisfies ChartConfig

interface ChartDatapoint {
  month: string
  maturitiesBuy?: number
  maturitiesSell?: number
  placementsBuy?: number
  placementsSell?: number
}

export default function ChartLine_MaturitiesPlacements({ selectedDate }: { selectedDate: any }) {
  const [chartData, setChartData] = useState<ChartDatapoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setLoading(true)

        const endDate = selectedDate || new Date().toISOString().split('T')[0];
        const startDate = new Date(new Date(endDate).getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        const payload = {
          startDate: startDate,
          endDate: endDate,
          clientID: 1,
          showAll: false,
          groupByDate: "MaturityDate"
        };

        // Fetch Maturities Data
        const maturitiesResponse = await fetch(
          getApiUrl(API_CONFIG.ANALYTICS.MATURITIESCASHMOVEMENT),
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          }
        )
        const maturitiesResult = await maturitiesResponse.json()

        // Fetch Placements Data
        const placementsResponse = await fetch(
          getApiUrl(API_CONFIG.ANALYTICS.PLACEMENTSCASHMOVEMENT),
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          }
        )
        const placementsResult = await placementsResponse.json()

        // Merge both datasets by month
        const mergedData: { [key: string]: any } = {};

        if (maturitiesResult.status === "Ok" && maturitiesResult.data) {
          maturitiesResult.data.forEach((item: { month: string; buy: string; sell: string }) => {
            const monthKey = item.month;
            if (!mergedData[monthKey]) mergedData[monthKey] = { month: monthKey };
            mergedData[monthKey].maturitiesBuy = parseFloat((parseFloat(item.buy.replace(/,/g, "")) / 1e9).toFixed(2));
            mergedData[monthKey].maturitiesSell = parseFloat((parseFloat(item.sell.replace(/,/g, "")) / 1e9).toFixed(2));
          })
        } else {
          setError("Failed to fetch maturities chart data")
        }

        if (placementsResult.status === "Ok" && placementsResult.data) {
          placementsResult.data.forEach((item: { month: string; buy: string; sell: string }) => {
            const monthKey = item.month;
            if (!mergedData[monthKey]) mergedData[monthKey] = { month: monthKey };
            mergedData[monthKey].placementsBuy = parseFloat((parseFloat(item.buy.replace(/,/g, "")) / 1e9).toFixed(2));
            mergedData[monthKey].placementsSell = parseFloat((parseFloat(item.sell.replace(/,/g, "")) / 1e9).toFixed(2));
          })
        } else {
          setError("Failed to fetch placements chart data")
        }

        const transformedData = Object.values(mergedData);
        setChartData(transformedData)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error")
        console.error("Error fetching chart data:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchChartData()
  }, [selectedDate])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Loading chart data...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-red-500">Error: {error}</p>
      </div>
    )
  }

  return (
    <div>
      <ChartContainer config={chartConfig}>
        <LineChart
          accessibilityLayer
          data={chartData}
          margin={{
            left: 10,
            right: 12,
            top: 12,
            bottom: 12,
          }}
        >
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value) => value.slice(0, 3)}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value) => `${value.toFixed(1)}B`}
          />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent />}
          />
          <Legend />
          {/* Maturities Buy - Green solid line */}
          <Line
            dataKey="maturitiesBuy"
            type="linear"
            stroke="#10b981"
            strokeWidth={3}
            dot={{ r: 4, fill: "#10b981" }}
            activeDot={{ r: 6, fill: "#10b981" }}
            name="Maturities Buy"
          />
          {/* Maturities Sell - Red dotted line */}
          <Line
            dataKey="maturitiesSell"
            type="linear"
            stroke="#ef4444"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ r: 4, fill: "#ef4444", strokeWidth: 2 }}
            activeDot={{ r: 6, fill: "#ef4444" }}
            name="Maturities Sell"
          />
          {/* Placements Buy - Blue solid line */}
          <Line
            dataKey="placementsBuy"
            type="linear"
            stroke="#3b82f6"
            strokeWidth={3}
            dot={{ r: 4, fill: "#3b82f6" }}
            activeDot={{ r: 6, fill: "#3b82f6" }}
            name="Placements Buy"
          />
          {/* Placements Sell - Amber dotted line */}
          <Line
            dataKey="placementsSell"
            type="linear"
            stroke="#f59e0b"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ r: 4, fill: "#f59e0b", strokeWidth: 2 }}
            activeDot={{ r: 6, fill: "#f59e0b" }}
            name="Placements Sell"
          />
        </LineChart>
      </ChartContainer>
    </div>
  )
}