import React from "react";
import ProgressBar from "@ramonak/react-progress-bar";

const ProgressBarItem1 = ({ name, name2,name3, value, value2, completed }) => {
  return (
    <div className="flex items-center mt-3">
      <label className="orderlabelname text-xs ml-10">{name}</label>
      <label className="text-xs ml-10">{value}</label>

      <label className="orderlabelname text-xs ml-12">{name2}</label>
      <label className="text-xs ml-10">{value2}</label>

      <label className="orderlabelname text-xs ml-35">{name3}</label>
      <label className="text-xs ml-10">
        <ProgressBar
          animateOnRender={true}
          baseBgColor="#e0e0de"
          height="15px"
          width={150}
          completed={completed}
        />
      </label>
    </div>
  );
};

export default ProgressBarItem1;
