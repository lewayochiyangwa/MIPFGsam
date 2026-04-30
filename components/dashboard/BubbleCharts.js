import {
  Chart,
  Series,
  CommonSeriesSettings,
  Legend,
  ValueAxis,
  ArgumentAxis,
  Label,
  Border,
  Tooltip,
  Export,
} from 'devextreme-react/chart'
import { useEffect, useState } from 'react'
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';
function BubbleCharts() {
  const [dataSource, setDataSource] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setLoading(true)
        setError(null)

        console.log('Fetching from: https://localhost:44356/api/Dashboard/Transaction')

        const response = await fetch(
          getApiUrl(API_CONFIG.ANALYTICS.COUNTERDETAILS),//'https://localhost:44356/api/Dashboard/CounterDetails',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ filter: true }),
          }
        )

        console.log('Response status:', response.status)
        console.log('Response statusText:', response.statusText)

        // Check if response is ok
        if (!response.ok) {
          const text = await response.text()
          console.error('Response text:', text)
          setError(`HTTP Error: ${response.status} ${response.statusText}`)
          setLoading(false)
          return
        }

        // Get response text first to debug
        const text = await response.text()
        // console.log('Raw response:', text)

        // Check if response is empty
        if (!text) {
          setError('Empty response from server')
          setLoading(false)
          return
        }

        // Parse JSON
        const result = JSON.parse(text)
        //   console.log('Parsed result:', result)

        if (result.status === 'Ok' && result.data) {
          // Transform the data for the bubble chart
          const transformedData = result.data.map((item) => ({
            name: item.name,
            argumentValue: item.price,
            valueValue: item.percentageDiffrence,
            sizeValue: Math.abs(item.percentageDiffrence),
            movement: item.movement,
            tag: `${item.name} (${item.counterIndustryTypeName})`,
          }))
          //  console.log('Transformed data:', transformedData)
          setDataSource(transformedData)
        } else {
          setError(`API Error: ${result.message || 'Unknown error'}`)
        }
      } catch (err) {
        console.error('Full error object:', err)
        console.error('Error name:', err.name)
        console.error('Error message:', err.message)
        console.error('Error stack:', err.stack)
        setError(`${err.name}: ${err.message}`)
      } finally {
        setLoading(false)
      }
    }

    fetchChartData()
  }, [])

  const customizeTooltip = (pointInfo) => ({
    text: `<strong>${pointInfo.point.tag}</strong><br/><strong>Current Price:</strong> ${pointInfo.argumentText}<br/><strong>Change:</strong> ${pointInfo.valueText}%<br/><strong>Movement:</strong> ${pointInfo.seriesName}`,
  })

  function seriesClick(e) {
    const series = e.target
    if (series.isVisible()) {
      series.hide()
    } else {
      series.show()
    }
  }

  const customizeText = (e) => `${e.value}`

  if (loading) {
    return (
      <div className="flex items-center justify-center h-80">
        <p>Loading chart data...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-80">
        <p className="text-red-500">Error: {error}</p>
      </div>
    )
  }

  // Separate data into Up and Down movements
  const upData = dataSource.filter((item) => item.movement === 'Up')
  const downData = dataSource.filter((item) => item.movement === 'Down')

  return (
    <Chart
      id="chart"
      title={''}
      palette={['#10b981', '#ef4444']}
      onSeriesClick={seriesClick}
      dataSource={dataSource}
      height="300px"
    >
      <Tooltip
        enabled={true}
        location="edge"
        customizeTooltip={customizeTooltip}
      />
      <CommonSeriesSettings type="bubble" />
      <ValueAxis title="Price Change %">
        <Label customizeText={customizeText} />
      </ValueAxis>
      <ArgumentAxis title="Current Price">
        <Label customizeText={customizeText} />
      </ArgumentAxis>
      <Series
        name="Up"
        dataSource={upData}
        argumentField="argumentValue"
        valueField="valueValue"
        sizeField="sizeValue"
        tagField="tag"
        color="#10b981"
      />
      <Series
        name="Down"
        dataSource={downData}
        argumentField="argumentValue"
        valueField="valueValue"
        sizeField="sizeValue"
        tagField="tag"
        color="#ef4444"
      />
      <Legend position="bottom" horizontalAlignment="center">
        <Border visible={false} />
      </Legend>
    </Chart>
  )
}
export default BubbleCharts

export const dataSource = []

