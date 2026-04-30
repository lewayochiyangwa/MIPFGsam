"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

const data = [
  {
    revenue: 2400,
    expenses: 1398,
    month: "Jan",
  },
  {
    revenue: 1398,
    expenses: 2400,
    month: "Feb",
  },
  {
    revenue: 9800,
    expenses: 2400,
    month: "Mar",
  },
  {
    revenue: 3908,
    expenses: 2400,
    month: "Apr",
  },
  {
    revenue: 4800,
    expenses: 2400,
    month: "May",
  },
  {
    revenue: 3800,
    expenses: 2400,
    month: "Jun",
  },
  {
    revenue: 4300,
    expenses: 2400,
    month: "Jul",
  },
]

export function CashflowChart() {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Cashflow Overview</CardTitle>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={data}>
            <XAxis
              dataKey="month"
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#8884d8"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="expenses"
              stroke="#82ca9d"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}