"use client";

import type { ReactNode } from "react";

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ open, title, onClose, children }: ModalProps) {
  if (!open) return null;

  return (
    <div className="ui-overlay" role="presentation" onClick={onClose}>
      <section className="ui-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={(event) => event.stopPropagation()}>
        <div className="ui-dialog-header"><h2 id="modal-title">{title}</h2><button className="ui-dialog-close" type="button" aria-label="Close dialog" onClick={onClose}>×</button></div>
        <div className="ui-dialog-content">{children}</div>
      </section>
    </div>
  );
}
