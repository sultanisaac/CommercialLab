"use client";

import React from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function LocaleErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <Card surface="linen" className="text-center space-y-4">
        <p className="eyebrow text-brick">Error</p>
        <h2 className="heading-lg font-medium text-charcoal">
          Terjadi kendala sementara / Something went wrong
        </h2>
        <p className="text-sm text-umber">
          Silakan muat ulang halaman ini. / Please retry loading this view.
        </p>
        <div className="pt-2">
          <Button type="button" variant="primary" onClick={() => reset()}>
            Retry
          </Button>
        </div>
      </Card>
    </div>
  );
}

