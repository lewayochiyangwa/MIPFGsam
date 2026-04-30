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
export const description = "A comparison line chart for deposits and withdrawals"

const chartConfig = {
  deposits: {
    label: "Deposits",
    color: "#10b981", // Green color for deposits
  },
  withdrawal: {
    label: "Withdrawal",
    color: "#ef4444", // Red color for withdrawals
  },
} satisfies ChartConfig

export default function ChartLine_DepositsWithdrawals({ selectedDate }: { selectedDate: any }) {
  const [chartData, setChartData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setLoading(true)

        const payload = {
          selectedDate: selectedDate || new Date().toISOString().split('T')[0],
        };

        const response = await fetch(
          getApiUrl(API_CONFIG.ANALYTICS.TRANSACTION),
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          }
        )
        const result = await response.json()

        if (result.status === "Ok" && result.data) {
          // Transform the data for the chart - divide by 1 billion for better readability
          const transformedData = result.data.map(
            (item: { month: string; deposits: string; withdrawal: string }) => ({
              month: item.month,
              deposits: parseFloat((parseFloat(item.deposits.replace(/,/g, "")) / 1e9).toFixed(2)),
              withdrawal: parseFloat((parseFloat(item.withdrawal.replace(/,/g, "")) / 1e9).toFixed(2)),
            })
          )
          setChartData(transformedData)
        } else {
          setError("Failed to fetch chart data")
        }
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
          {/* Deposits - Green solid line */}
          <Line
            dataKey="deposits"
            type="linear"
            stroke="#10b981"
            strokeWidth={3}
            dot={{ r: 4, fill: "#10b981" }}
            activeDot={{ r: 6, fill: "#10b981" }}
          />
          {/* Withdrawal - Red dotted line */}
          <Line
            dataKey="withdrawal"
            type="linear"
            stroke="#ef4444"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ r: 4, fill: "#ef4444", strokeWidth: 2 }}
            activeDot={{ r: 6, fill: "#ef4444" }}
          />
        </LineChart>
      </ChartContainer>
    </div>
  )
}