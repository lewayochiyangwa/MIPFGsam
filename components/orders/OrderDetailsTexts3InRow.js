import React from "react";

const OrderDetailsTexts3InRow = (props) => {
    return (
        <div className="cont" style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            alignItems: 'center'
        }}>
            <label className="orderlabelname text-xs">
                {props.name}
            </label>
            <label className="text-xs" style={{ marginLeft: '15%' }}>
                {props.value}
            </label>
            
            <label className="orderlabelname text-xs" style={{ marginLeft: '0%' }}>
                {props.name2}
            </label>
            <label className="text-xs" style={{ marginLeft: '0%' }}>
                {props.value2}
            </label>
            
            <label className="orderlabelname text-xs" style={{ marginRight: '8%',marginLeft: '8%' }}>
                {props.name3}
            </label>
            <label className="text-xs" style={{ marginLeft: '4%' }}>
                {props.value3}
            </label>
        </div>
    );
};

export default OrderDetailsTexts3InRow