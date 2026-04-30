"use client"

import { useEffect, useState } from "react"
import { TrendingUp } from "lucide-react"
import { Label, Pie, PieChart, Sector } from "recharts"
import { PieSectorDataItem } from "recharts/types/polar/Pie"
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';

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

export const description = "A donut chart with an active sector"

const COLORS = [
  "#10b981", // green
  "#3b82f6", // blue
  "#eab308", // yellow
  "#f43f5e", // rose/pink
  "#8b5cf6", // purple
  "#f97316", // orange
  "#06b6d4", // cyan
  "#ec4899", // pink
  "#6366f1", // indigo
  "#14b8a6", // teal
]

const getRandomColor = (index: number) => {
  return COLORS[index % COLORS.length]
}

const chartConfig = {
  totalCost: {
    label: "Total Cost",
  },
  "Share Purchase": {
    label: "Share Purchase",
    color: COLORS[0],
  },
  "Share Sell": {
    label: "Share Sell",
    color: COLORS[1],
  },
} satisfies ChartConfig

export function DonutChartUsageExample() {
  const [chartData, setChartData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setLoading(true)
        const today = new Date()
        const formattedDate = today.toLocaleDateString('en-US', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        })

        const response = await fetch(getApiUrl(API_CONFIG.ANALYTICS.SHAREMOVEMENT), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            selectedDate: formattedDate
          })
        })
        const result = await response.json()

        if (result.status === "Ok" && result.data) {
          // Transform the data for the chart
          const transformedData = result.data.map(
            (item: { dealTypeName: string; totalCost: string }, index: number) => ({
              browser: item.dealTypeName,
              visitors: parseFloat(item.totalCost.replace(/,/g, "")),
              fill: getRandomColor(index),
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
  }, [])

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
      <ChartContainer
        config={chartConfig}
        className="mx-auto aspect-square max-h-[250px]"
      >
        <PieChart>
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Pie
            data={chartData}
            dataKey="visitors"
            nameKey="browser"
            innerRadius={60}
            strokeWidth={5}
            activeIndex={0}
            activeShape={({
              outerRadius = 0,
              ...props
            }: PieSectorDataItem) => (
              <Sector {...props} outerRadius={outerRadius + 10} />
            )}
          />
        </PieChart>
      </ChartContainer>
      <div className="mt-4 flex flex-wrap justify-center gap-4">
        {chartData.map(
          (item: { browser: string; fill: string }, index: number) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.fill }}
              />
              <span className="text-sm text-gray-700">
                {item.browser}
              </span>
            </div>
          )
        )}
      </div>
    </div>
  )
}
export default DonutChartUsageExample