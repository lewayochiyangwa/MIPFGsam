"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SelectBox } from "devextreme-react/select-box";
import DataSource from "devextreme/data/data_source";

/**
 * @typedef {Object} SearchBoxFieldsProps
 * @property {string} name - The label and identifier for the select box.
 * @property {Array} products - Array of product data for the select box.
 * @property {string} [displayExpr="Name"] - Field name to display in the select box.
 * @property {string[] | string} [searchExpr=["Name"]] - Field(s) to search on.
 * @property {"contains" | "startswith"} [searchMode="contains"] - Search mode.
 * @property {number} [searchTimeout=200] - Delay before search (ms).
 * @property {number} [minSearchLength=0] - Minimum characters to trigger search.
 * @property {boolean} [showDataBeforeSearch=false] - Show data before search.
 * @property {Object} [inputAttr={}] - Additional attributes for the input.
 */

/**
 * Reusable SearchBoxFields component for rendering a searchable select box.
 * @param {SearchBoxFieldsProps} props
 * @returns {JSX.Element}
 */
const SearchBoxFields = ({
  name,
  products,
  displayExpr = "Name",
  searchExpr = ["Name"],
  searchMode = "contains",
  searchTimeout = 200,
  minSearchLength = 0,
  showDataBeforeSearch = false,
  inputAttr = {},
  onSelect, // Add callback for selection
  onSearch, // Add callback for search input
}) => {
  // Validate required props
  if (!name || !products) {
    console.error("SearchBoxFields: 'name' and 'products' props are required.");
    return null;
  }

  // Add header row to products
  const productsWithHeader = [
    {
      ID: "HEADER",
      Name: "Account Name",
      availableBalance: "Available Balance",
      actualBalance: "Actual Balance",
      isHeader: true,
    },
    ...products,
  ];

  // Configure DataSource for SelectBox
  const productsDataSource = new DataSource({
    store: {
      data: productsWithHeader,
      type: "array",
      key: "ID",
    },
  });

  // Handle selection change
  const handleSelectionChanged = (e) => {
    // Don't allow selecting the header row
    if (e.selectedItem?.isHeader) {
      return;
    }
    console.log("🔍 SelectBox Selection Changed:", e.selectedItem);
    if (onSelect) {
      onSelect(e.selectedItem);
    }
  };

  // Handle search input change
  const handleSearchTextChanged = (e) => {
    console.log("🔍 SearchBox Input Changed:", e.searchText);
    if (onSearch) {
      onSearch(e.searchText);
    }
  };

  // Custom item renderer to show multiple columns
  const itemRender = (item) => {
    if (!item) return null;
    
    if (item.isHeader) {
      return (
        <div className="flex justify-between items-center w-full px-3 py-2 gap-4 bg-gray-200 font-bold border-b-2 border-gray-400">
          <span className="flex-1">{item.Name}</span>
          <span className="text-sm min-w-[140px] text-right">{item.availableBalance}</span>
          <span className="text-sm min-w-[140px] text-right">{item.actualBalance}</span>
        </div>
      );
    }

    return (
      <div className="flex justify-between items-center w-full px-3 py-2 gap-4 hover:bg-gray-50">
        <span className="flex-1">{item.Name}</span>
        <span className="text-sm text-gray-600 min-w-[140px] text-right">
          {item.availableBalance ? parseFloat(item.availableBalance).toFixed(2) : "0.00"}
        </span>
        <span className="text-sm text-gray-600 min-w-[140px] text-right">
          {item.actualBalance ? parseFloat(item.actualBalance).toFixed(2) : "0.00"}
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{name}</Label>
      <SelectBox
        dataSource={productsDataSource}
        displayExpr={displayExpr}
        searchEnabled={true}
        inputAttr={inputAttr}
        searchMode={searchMode}
        searchExpr={searchExpr}
        searchTimeout={searchTimeout}
        minSearchLength={minSearchLength}
        showDataBeforeSearch={showDataBeforeSearch}
        onSelectionChanged={handleSelectionChanged}
        onSearchTextChanged={handleSearchTextChanged}
        itemRender={itemRender}
      />
    </div>
  );
};

export default SearchBoxFields;