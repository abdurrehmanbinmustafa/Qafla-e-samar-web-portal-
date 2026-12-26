"use client";

import { useAuth } from "@/features/auth/auth-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function HomeCustomerProfile() {
  const { user } = useAuth();

  if (!user) return null;

  return <Card className="home-customer-profile"><div><p className="eyebrow">Signed in customer</p><strong>{user.name}</strong><span>{user.email}</span></div><div className="home-customer-actions"><Button as="a" href="/partner">Become a partner</Button><Button as="a" href="/account" variant="outline">Open profile</Button></div></Card>;
}
