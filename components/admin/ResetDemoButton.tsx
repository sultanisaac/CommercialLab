"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function ResetDemoButton({ label }: { label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const reset = async () => {
    const ok = window.confirm("Reset all prototype data back to seeded demo state?");
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      if (res.ok) {
        setDone(true);
        router.refresh();
        setTimeout(() => setDone(false), 2000);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={reset}>
      <RotateCcw className="h-3.5 w-3.5" />
      {done ? "Reset OK" : busy ? "..." : label}
    </Button>
  );
}

