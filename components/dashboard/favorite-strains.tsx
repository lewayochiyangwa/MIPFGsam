"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Cell } from "recharts"

const data = [
  {
    name: "OG Kush",
    total: 432,
  },
  {
    name: "Blue Dream",
    total: 367,
  },
  {
    name: "Girl Scout Cookies",
    total: 345,
  },
  {
    name: "Sour Diesel",
    total: 289,
  },
  {
    name: "Purple Haze",
    total: 234,
  },
]

export function FavoriteStrains() {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Favorite Cannabis Strains</CardTitle>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data}>
            <XAxis
              dataKey="name"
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
              tickFormatter={(value) => `${value}`}
            />
            <Bar
              dataKey="total"
              radius={[4, 4, 0, 0]}
            >
              {data.map((entry, index) => {
                // Determine colors based on value ranking
                const sortedData = [...data].sort((a, b) => b.total - a.total);
                const max = sortedData[0].total;
                const secondHighest = sortedData[1].total;
                const lowest = sortedData[sortedData.length - 1].total;

                let color;
                if (entry.total === max) {
                  color = "#22c55e"; // Green for highest
                } else if (entry.total === secondHighest) {
                  color = "#3b82f6"; // Blue for second highest
                } else if (entry.total === lowest) {
                  color = "#ef4444"; // Red for lowest
                } else {
                  color = "#8b5cf6"; // Purple for others
                }

                return <Cell key={`cell-${index}`} fill={color} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}