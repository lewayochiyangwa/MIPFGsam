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

  // Configure DataSource for SelectBox
  const productsDataSource = new DataSource({
    store: {
      data: products,
      type: "array",
      key: "ID", // Assumes products have an 'ID' field; make configurable if needed
    },
  });

  // Handle selection change
  const handleSelectionChanged = (e) => {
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
      />
    </div>
  );
};

export default SearchBoxFields;