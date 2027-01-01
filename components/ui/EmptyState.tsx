import React from "react";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-mist bg-linen/70 p-8 text-center">
      <h3 className="font-serif text-xl font-medium text-charcoal">{title}</h3>
      {description ? <p className="mt-2 text-sm text-umber max-w-md mx-auto">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

