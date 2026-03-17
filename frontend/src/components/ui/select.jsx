import React from "react";
import { useState } from "react";

export function Select({ children, onChange, defaultValue }) {
  const [value, setValue] = useState(defaultValue || "");

  const handleSelect = (val) => {
    setValue(val);
    if (onChange) onChange(val);
  };

  // Pisahkan children
  const trigger = [];
  const content = [];

  children.forEach((child) => {
    if (child.type === SelectTrigger) trigger.push(child);
    if (child.type === SelectContent) content.push(child);
  });

  return (
    <div className="relative inline-block w-full">
      {trigger.map((child, i) =>
        React.cloneElement(child, { key: i, value, setValue: handleSelect })
      )}
      {content.map((child, i) =>
        React.cloneElement(child, { key: i, value, setValue: handleSelect })
      )}
    </div>
  );
}

export function SelectTrigger({ children, value, setValue }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        className="w-full px-3 py-2 border rounded-lg text-left flex justify-between items-center bg-white"
        onClick={() => setOpen(!open)}
      >
        <span>{value || children}</span>
        <span className="ml-2">▼</span>
      </button>
      {open && (
        <div className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-md">
          <SelectContent value={value} setValue={(val) => { setValue(val); setOpen(false); }} />
        </div>
      )}
    </div>
  );
}

export function SelectValue({ value, placeholder }) {
  return <span>{value || placeholder}</span>;
}

export function SelectContent({ children, value, setValue }) {
  return (
    <div className="max-h-40 overflow-y-auto">
      {children.map((child, i) =>
        React.cloneElement(child, { key: i, value, setValue })
      )}
    </div>
  );
}

export function SelectItem({ value, children, setValue }) {
  return (
    <div
      className="px-3 py-2 hover:bg-blue-100 cursor-pointer"
      onClick={() => setValue(value)}
    >
      {children}
    </div>
  );
}
