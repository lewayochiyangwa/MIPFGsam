import React from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

const InLineCheckFieldsFields4 = ({
  value,
  onValueChange,
  option1Label,
  option1Value = "option1",
  option2Label,
  option2Value = "option2",
  option3Label,
  option3Value = "option3",
  option4Label,
  option4Value = "option4",
}) => {
  return (
    <div className="flex mt-3">
      <RadioGroup value={value} onValueChange={onValueChange} className="flex items-center gap-8">
        
        {/* Each option: small gap between radio and label */}
        <div className="flex items-center gap-2">  {/* gap-2 = 8px, perfect for radio + label */}
          <RadioGroupItem value={option1Value} id={option1Value} />
          <label
            htmlFor={option1Value}
            className="text-xs  cursor-pointer select-none"
          >
            {option1Label}
          </label>
        </div>

        <div className="flex items-center gap-2">
          <RadioGroupItem value={option2Value} id={option2Value} />
          <label htmlFor={option2Value} className="text-xs  cursor-pointer select-none">
            {option2Label}
          </label>
        </div>

        <div className="flex items-center gap-2">
          <RadioGroupItem value={option3Value} id={option3Value} />
          <label htmlFor={option3Value} className="text-xs  cursor-pointer select-none">
            {option3Label}
          </label>
        </div>

        {option4Label && (
          <div className="flex items-center gap-2">
            <RadioGroupItem value={option4Value} id={option4Value} />
            <label htmlFor={option4Value} className="text-xs  cursor-pointer select-none">
              {option4Label}
            </label>
          </div>
        )}

      </RadioGroup>
    </div>
  );
};

export default InLineCheckFieldsFields4;