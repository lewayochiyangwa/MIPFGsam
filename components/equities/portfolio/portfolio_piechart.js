import React from 'react';
import PieChart, {
  Legend,
  Export,
  Series,
  Label,
  Font,
  Connector,
} from 'devextreme-react/pie-chart';
import { dataSource } from './data.js';

function customizeText(arg) {
  return `${arg.argumentText} (${arg.percentText})`;
}
function PortfolioChart(props) {
  const dataSource = props.dataSource || [];
  dataSource.forEach(item => {
    item.country = item.counter;
    item.medals = item.percentage;
    return item;
  });
  return (
    <PieChart
      id="pie"
      palette="Bright"
      dataSource={dataSource}
      title="Portfolio Distribution"
    >
      <Legend
        orientation="horizontal"
        itemTextPosition="right"
        horizontalAlignment="center"
        verticalAlignment="bottom"
        columnCount={4}
      />
      <Export enabled={true} />
      <Series
        argumentField="country"
        valueField="medals"
      >
        <Label
          visible={true}
          position="columns"
          customizeText={customizeText}
        >
          <Font size={16} />
          <Connector
            visible={true}
            width={0.5}
          />
        </Label>
      </Series>
    </PieChart>
  );
}
export default PortfolioChart;
