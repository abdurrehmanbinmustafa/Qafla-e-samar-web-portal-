"use client";

import type { ReactNode } from "react";

type DrawerProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Drawer({ open, title, onClose, children }: DrawerProps) {
  if (!open) return null;

  return (
    <div className="ui-overlay ui-overlay-drawer" role="presentation" onClick={onClose}>
      <aside className="ui-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" onClick={(event) => event.stopPropagation()}>
        <div className="ui-dialog-header"><h2 id="drawer-title">{title}</h2><button className="ui-dialog-close" type="button" aria-label="Close panel" onClick={onClose}>×</button></div>
        <div className="ui-dialog-content">{children}</div>
      </aside>
    </div>
  );
}
