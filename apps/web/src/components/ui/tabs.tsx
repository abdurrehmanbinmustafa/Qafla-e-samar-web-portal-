"use client";

import { useState, type ReactNode } from "react";

type Tab = {
  id: string;
  label: string;
  content: ReactNode;
};

type TabsProps = {
  tabs: Tab[];
};

export function Tabs({ tabs }: TabsProps) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.id ?? "");
  const activeContent = tabs.find((tab) => tab.id === activeTab)?.content;

  return (
    <div className="ui-tabs">
      <div className="ui-tab-list" role="tablist" aria-label="Results views">
        {tabs.map((tab) => <button className={`ui-tab${activeTab === tab.id ? " ui-tab-active" : ""}`} id={`tab-${tab.id}`} key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} aria-controls={`panel-${tab.id}`} onClick={() => setActiveTab(tab.id)}>{tab.label}</button>)}
      </div>
      <div className="ui-tab-panel" id={`panel-${activeTab}`} role="tabpanel" aria-labelledby={`tab-${activeTab}`}>{activeContent}</div>
    </div>
  );
}
