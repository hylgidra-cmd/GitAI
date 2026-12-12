"use client";

import React from "react";

export default function BrandLogo({ darkText = false }: { darkText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* 5-bar terracotta soundwave mark */}
      <span className="inline-flex items-center gap-[3px]" aria-hidden="true">
        <span className="h-2.5 w-[3px] rounded-full bg-[#F16A28]" />
        <span className="h-4 w-[3px] rounded-full bg-[#F16A28]" />
        <span className="h-5 w-[3px] rounded-full bg-[#F16A28]" />
        <span className="h-3.5 w-[3px] rounded-full bg-[#F16A28]" />
        <span className="h-2 w-[3px] rounded-full bg-[#F16A28]" />
      </span>
      <span
        className={`text-base font-extrabold tracking-tight ${
          darkText ? "text-[#102320]" : "text-white"
        }`}
      >
        GIT AI
      </span>
    </span>
  );
}
