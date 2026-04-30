"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const data = [
  {
    id: "REQ-001",
    client: "John Doe",
    product: "OG Kush",
    quantity: 100,
    status: "pending",
    date: "2025-10-19",
  },
  {
    id: "REQ-002",
    client: "Jane Smith",
    product: "Blue Dream",
    quantity: 50,
    status: "approved",
    date: "2025-10-18",
  },
  {
    id: "REQ-003",
    client: "Mike Johnson",
    product: "Girl Scout Cookies",
    quantity: 75,
    status: "pending",
    date: "2025-10-17",
  },
  {
    id: "REQ-004",
    client: "Sarah Wilson",
    product: "Purple Haze",
    quantity: 200,
    status: "rejected",
    date: "2025-10-16",
  },
]

export function ClientRequests() {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Recent Client Requests</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Request ID</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((request) => (
              <TableRow key={request.id}>
                <TableCell>{request.id}</TableCell>
                <TableCell>{request.client}</TableCell>
                <TableCell>{request.product}</TableCell>
                <TableCell>{request.quantity}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      request.status === "approved"
                        ? "default"
                        : request.status === "pending"
                        ? "secondary"
                        : "destructive"
                    }
                  >
                    {request.status}
                  </Badge>
                </TableCell>
                <TableCell>{request.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}