"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Icons } from "@/components/icons"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"
import API_CONFIG, { getApiUrl } from "@/config/apiConfig"

interface StatCardProps {
  title: string
  value: string
  icon: keyof typeof Icons
  percentageChange: number
  trend: "up" | "down"
  subtitle: string
  color: "green" | "blue" | "purple" | "amber"
  className?: string
}

interface CashFlowData {
  flowin: string
  flowout: string
}

interface MaturitiesData {
  totalMaturities: string
}

function StatCard({ title, value, icon, percentageChange, trend, subtitle, color, className }: StatCardProps) {
  const Icon = Icons[icon]

  return (
    <Card className={cn(
      "relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 w-full",
      "border border-gray-200",
      "bg-white",
      className
    )}>
      {/* Decorative corner accent */}
      <div className="absolute top-0 right-0 w-20 h-20 -mr-10 -mt-10 rounded-full bg-gray-50 blur-2xl" />

      <CardContent className="p-0 h-full flex relative z-10">
        {/* Left Content */}
        <div className="flex-1 p-8 flex flex-col justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 tracking-wide uppercase">FORECAST {title}</p>
            <p className="mt-2 text-4xl font-bold tracking-tighter text-gray-900">
              {value}
            </p>
          </div>
          <p className="text-sm text-gray-600 font-medium">Actual {title} : {subtitle}</p>
        </div>

        {/* Right Side - Trend Badge */}
        <div className="flex items-center justify-center p-8">
          <div className={cn(
            "flex flex-col items-center gap-2 rounded-2xl px-6 py-4 font-semibold",
            trend === "up" ? "text-emerald-600 bg-emerald-50 border border-emerald-200/50" : "text-red-600 bg-red-50 border border-red-200/50"
          )}>
            <Icons.trendingUp className={cn(
              "h-8 w-8",
              trend === "down" && "rotate-180"
            )} />
            <span className="text-lg">{Math.abs(percentageChange)}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function DashboardStats({ selectedDate }: { selectedDate: any }) {
  const [cashFlowData, setCashFlowData] = useState<CashFlowData | null>(null)
  const [maturitiesData, setMaturitiesData] = useState<MaturitiesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCashForecast = async () => {
      try {
        setLoading(true)

        // Use provided selectedDate or default to today
        const dateToUse = selectedDate ? new Date(selectedDate) : new Date()

        // Calculate endDate as startDate minus 7 days
        const endDateObj = new Date(dateToUse)
        endDateObj.setDate(endDateObj.getDate() - 7)

        // Format dates in ISO format
        const startDateISO = dateToUse.toISOString()
        const endDateISO = endDateObj.toISOString()

        // Keep formatted version for display logs
        const formattedStartDate = dateToUse.toLocaleString('en-US', {
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        })

        const formattedEndDate = endDateObj.toLocaleString('en-US', {
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        })

        const castFlowRequestBody = {
          startDate: formattedEndDate,
          endDate: formattedStartDate
        }

        const maturitiesRequestBody = {
          startDate: endDateISO,
          endDate: startDateISO,
          clientID: 0,
          showAll: true,
          groupByDate: "string"
        }

        console.log('📤 POST Request Body XX:', castFlowRequestBody)
        console.log('📅 Start Date: XX', formattedStartDate)
        console.log('📅 End Date (Start - 7 days XX):', formattedEndDate)

        // Fetch Cash Forecast
        const forecastResponse = await fetch(getApiUrl(API_CONFIG.ANALYTICS.CashForeCast), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(castFlowRequestBody)
        })

        if (!forecastResponse.ok) {
          throw new Error('Failed to fetch cash forecast data')
        }

        const forecastResult = await forecastResponse.json()
        console.log('📥 Forecast API Response:', forecastResult)

        if (forecastResult.status === 'Ok' && forecastResult.data && forecastResult.data.length > 0) {
          console.log('✅ Setting Cash Flow Data:', forecastResult.data[0])
          setCashFlowData(forecastResult.data[0])
        } else {
          console.warn('⚠️ No forecast data available in response')
          setError('No data available')
        }

        // Fetch Maturities Actual Cash
        const maturitiesResponse = await fetch(getApiUrl(API_CONFIG.ANALYTICS.MaturitiesActualCash), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(maturitiesRequestBody)
        })

        console.log('📤 POST Request Body for Maturities:', maturitiesRequestBody);

        if (!maturitiesResponse.ok) {
          throw new Error('Failed to fetch maturities data')
        }

        const maturitiesResult = await maturitiesResponse.json()
        console.log('📥 Maturities API Response:', maturitiesResult)

        if (maturitiesResult.status === 'Ok' && maturitiesResult.data && maturitiesResult.data.length > 0) {
          console.log('✅ Setting Maturities Data:', maturitiesResult.data[0])
          setMaturitiesData(maturitiesResult.data[0])
        } else {
          console.warn('⚠️ No maturities data available in response')
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An error occurred'
        setError(errorMessage)
        console.error('Error fetching cash forecast:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchCashForecast()
  }, [selectedDate])

  return (
    <div className="grid w-full gap-4 md:grid-cols-2 lg:grid-cols-2">
      <StatCard
        className="w-full h-full"
        title="Cash Inflow"
        value={loading ? "⟳ Fetching..." : `$${parseFloat(cashFlowData?.flowin || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
        icon="dollar"
        percentageChange={5.2}
        trend="up"
        subtitle={loading ? "Loading..." : `$${parseFloat(maturitiesData?.totalMaturities || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
        color="purple"
      />
      <StatCard
        className="w-full h-full"
        title="Cash Outflow"
        value={loading ? "⟳ Fetching..." : `$${parseFloat(cashFlowData?.flowout || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
        icon="cart"
        percentageChange={3.1}
        trend="down"
        subtitle={loading ? "Loading..." : `$${parseFloat(maturitiesData?.totalMaturities || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
        color="amber"
      />
    </div>
  )
}