"use client";
import React from "react";
import { cn } from "@/lib/utils";

export default function StatCard({ title, value, subtitle, Icon, className = "" }) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border border-[#e5e7eb] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.06)] p-5",
        className
      )}
      role="group"
      aria-label={title}
    >
      <div className="flex items-start justify-between">
        <div>
          <h5 className="text-sm text-[#2f4a64] font-medium">{title}</h5>
        </div>
        {Icon ? (
          <div className="text-[#2f4a64]/70">
            <Icon size={18} />
          </div>
        ) : null}
      </div>

      <div className="mt-3">
        <h1 className="text-3xl font-semibold text-[#2f4a64]">{value}</h1>
        {subtitle ? (
          <p className="mt-1 text-xs text-[#2f4a64]/70">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}