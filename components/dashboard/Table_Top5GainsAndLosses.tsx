"use client";

import React, { useEffect, useState } from "react";
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TrendingUp, TrendingDown } from "lucide-react";

interface Props {
  category?: string;
}

interface GainLossItem {
  category?:             string;
  name?:             string;
  percentageDifference:  number;
  counterName?:          string;
  id?:                   string | number;
  previousPrice?:        number;
  price?:                number;
}

export default function Table_Top5GainsAndLosses({ category = "Gain" }: Props) {
  const [tableData, setTableData] = useState<GainLossItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTableData = async () => {
      try {
        setLoading(true);

        const response = await fetch(getApiUrl(API_CONFIG.ANALYTICS.TOP5_GAINS_LOSSES), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ exchangeID: 1 })
        });
        
        const result = await response.json();
        
        if (result.status === "Ok" && result.data) {
          const filteredData: GainLossItem[] = result.data.filter((item: GainLossItem) => item.category === category);

          if (category === "Gain") {
             filteredData.sort((a, b) => (b.percentageDifference ?? 0) - (a.percentageDifference ?? 0));
          } else {
             filteredData.sort((a, b) => (a.percentageDifference ?? 0) - (b.percentageDifference ?? 0));
          }
          
          setTableData(filteredData.slice(0, 5));
        } else {
          setError(result.message || "Failed to fetch data");
        }
      } catch (err: any) {
        setError(err.message);
        console.error("Error fetching top 5 gains/losses:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTableData();
  }, [category]);

  const formatNumber = (num: number | undefined | null) => {
    if(num === undefined || num === null) return "";
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  };
  
  const formatPercentage = (num: number | undefined | null) => {
     if(num === undefined || num === null) return "";
     return new Intl.NumberFormat('en-US', {
       minimumFractionDigits: 0,
       maximumFractionDigits: 2
     }).format(num);
  }

  if (loading) {
    return (
      <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center">
        <p>Loading Top 5 {category === "Gain" ? "Gains" : "Losses"}...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[300px] overflow-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Counter Name</TableHead>
            <TableHead>Prev. price</TableHead>
            <TableHead>Current Price</TableHead>
            <TableHead>Change (%)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tableData.length > 0 ? (tableData as GainLossItem[]).map((item, idx) => {
            const isGain = item.percentageDifference >= 0;
            const colorClass = isGain ? "text-green-600" : "text-red-500";
            return (
              <TableRow key={idx}>
                <TableCell className="font-medium">{item.name || item.id}</TableCell>
                <TableCell>{formatNumber(item.previousPrice)}</TableCell>
                <TableCell>{formatNumber(item.price)}</TableCell>
                <TableCell className={`${colorClass} font-semibold`}>
                  <div className="flex items-center gap-1">
                    {isGain ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {formatPercentage(item.percentageDifference)}
                  </div>
                </TableCell>
              </TableRow>
            );
          }) : (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-slate-500 py-6">No {category} data found</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
