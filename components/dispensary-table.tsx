"use client"

import * as React from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Icons } from "@/components/icons"

interface Dispensary {
  id: number
  companyName: string
  companyEmail: string
  phone: string
  address: string
  legalDocumentsUrl: string
  licenseNumber: string
  website: string
  operatingHours: string
  description: string
  taxId: string
  isVerified: boolean
  establishedDate: string
  businessType: string
  totalProducts: number
}

interface DataTableProps {
  data: Dispensary[]
  onEdit?: (dispensary: Dispensary) => void
  onDelete?: (dispensary: Dispensary) => void
}

const downloadDocument = (url: string, companyName: string) => {
  const link = document.createElement('a')
  link.href = url
  link.download = `${companyName}_legal_documents.pdf`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function DataTable({ data, onEdit, onDelete }: DataTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Company Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Business Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Total Products</TableHead>
            <TableHead>Established Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((dispensary) => (
            <TableRow key={dispensary.id}>
              <TableCell>{dispensary.companyName}</TableCell>
              <TableCell>{dispensary.companyEmail}</TableCell>
              <TableCell>{dispensary.phone}</TableCell>
              <TableCell>{dispensary.businessType}</TableCell>
              <TableCell>
                <Badge variant={dispensary.isVerified ? "default" : "secondary"}>
                  {dispensary.isVerified ? "Verified" : "Pending"}
                </Badge>
              </TableCell>
              <TableCell>{dispensary.totalProducts}</TableCell>
              <TableCell>{new Date(dispensary.establishedDate).toLocaleDateString()}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => downloadDocument(dispensary.legalDocumentsUrl, dispensary.companyName)}
                    title="Download Legal Documents"
                  >
                    <Icons.download className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit?.(dispensary)}
                    title="Edit Dispensary"
                  >
                    <Icons.edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDelete?.(dispensary)}
                    title="Delete Dispensary"
                  >
                    <Icons.trash className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}  {/* ← FIXED: Added missing closing } */}
        </TableBody>
      </Table>
    </div>
  )
}