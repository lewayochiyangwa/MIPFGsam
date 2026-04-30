import React, { Component } from "react";
import ReactSearchBox from "react-search-box";

const SearchBox = () => {
  const data = [
    {
      key: "john",
      value: "John Doe",
    },
    {
      key: "jane",
      value: "Jane Doe",
    },
    {
      key: "mary",
      value: "Mary Phillips",
    },
    {
      key: "robert",
      value: "Robert",
    },
    {
      key: "karttius",
      value: "Karius",
    },
  ];
  return (
      <ReactSearchBox
          placeholder="Search Counterparty"
          value="Doe"
          data={data}
          callback={(record) => console.log(record)}
      />
  );
}
export default SearchBox;