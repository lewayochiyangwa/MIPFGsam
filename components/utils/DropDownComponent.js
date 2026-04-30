
import React from 'react';
const DropDownComponent = ({ label, options, onChange, value,widthlen }) => {

    return (
        <div className="dropdown">
            <label className="label">{label}</label>
            <select style={{ width:widthlen }} className="select" onChange={onChange} value={value}>
                {options.map((option) => (
                    <option key={option} value={option}>
                        {option}
                    </option>
                ))}
            </select>
        </div>
    );
}
export  default DropDownComponent;