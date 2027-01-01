import React from "react";

export default function LocaleLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6 animate-pulse">
      <div className="h-6 w-36 rounded-full bg-bone" />
      <div className="h-12 w-2/3 rounded-xl bg-bone" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 pt-4">
        <div className="h-72 rounded-2xl bg-bone" />
        <div className="h-72 rounded-2xl bg-bone" />
        <div className="h-72 rounded-2xl bg-bone" />
      </div>
    </div>
  );
}

