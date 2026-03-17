import React from "react";
import { useState } from "react";

export function Tabs({ defaultValue, children }) {
  const [activeTab, setActiveTab] = useState(defaultValue);

  // Pisahin children sesuai type
  const tabList = [];
  const tabContent = [];

  children.forEach((child) => {
    if (child.type === TabsList) tabList.push(child);
    if (child.type === TabsContent) tabContent.push(child);
  });

  return (
    <div>
      {tabList.map((child, i) =>
        React.cloneElement(child, { key: i, activeTab, setActiveTab })
      )}
      {tabContent.map((child, i) =>
        React.cloneElement(child, { key: i, activeTab })
      )}
    </div>
  );
}

export function TabsList({ children, activeTab, setActiveTab }) {
  return (
    <div className="flex border-b">
      {children.map((child, i) =>
        React.cloneElement(child, { key: i, activeTab, setActiveTab })
      )}
    </div>
  );
}

export function TabsTrigger({ value, children, activeTab, setActiveTab }) {
  const isActive = activeTab === value;
  return (
    <button
      className={`px-4 py-2 -mb-px border-b-2 transition-colors ${
        isActive
          ? "border-blue-600 text-blue-600 font-semibold"
          : "border-transparent text-gray-600 hover:text-blue-600"
      }`}
      onClick={() => setActiveTab(value)}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, children, activeTab }) {
  return activeTab === value ? <div>{children}</div> : null;
}
