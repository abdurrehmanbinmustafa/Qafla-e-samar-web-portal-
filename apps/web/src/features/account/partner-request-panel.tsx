"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PartnerRequestForm } from "@/features/account/partner-request-form";

type PartnerRequestPanelProps = { name?: string; email?: string; phone?: string };

export function PartnerRequestPanel({ name = "", email = "", phone = "" }: PartnerRequestPanelProps) {
  const [isOpen, setIsOpen] = useState(!email);

  return (
    <Card className="partner-request-panel">
      <div className="account-panel-heading">
        <div>
          <p className="eyebrow">Partner with us</p>
          <h3>Become a Qafla partner</h3>
          <p>Share your details and our team will review your request.</p>
        </div>
        <Button type="button" variant="ghost" onClick={() => setIsOpen((open) => !open)}>
          {isOpen ? "Close" : "Become a partner"}
        </Button>
      </div>
      {isOpen ? <PartnerRequestForm name={name} email={email} phone={phone} /> : null}
    </Card>
  );
}