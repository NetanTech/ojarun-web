"use client";

import React from "react";
import { formatCurrency } from "../../../../../lib/utils";
import type { RewardsSummary } from "@/lib/rewards";

const SummaryCard = ({ summary }: { summary: RewardsSummary }) => {
  const rows = [
    { icon: "/svg/summary-wallet.svg", label: "Available credit", value: summary.walletBalance },
    { icon: "/svg/summary-coin.svg", label: "Pending referral", value: summary.pendingReferral },
    { icon: "/svg/summary-gift.svg", label: "Credit used", value: summary.totalRedeemed },
  ];

  return (
    <div className="border border-[#E7E7E7] rounded-[20px] p-6 flex flex-col gap-6 bg-white w-full">
      <h6>Summary</h6>
      <div className="flex flex-col gap-4 w-full">
        {rows.map((row) => (
          <div
            key={row.label}
            className="border border-[#E7E7E7] rounded-2xl p-2.5 flex items-center gap-3 w-full"
          >
            <div className="bg-green-50 p-1 rounded-lg flex items-center justify-center shrink-0">
              <img src={row.icon} alt="" aria-hidden="true" className="h-10 w-10" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-grey-300 body-small">{row.label}</p>
              <p className="font-medium body-medium">{formatCurrency(row.value)}</p>
            </div>
          </div>
        ))}
      </div>
      {summary.frozenPoints > 0 && (
        <p className="text-grey-400 body-small">
          You still have {summary.frozenPoints.toLocaleString()} old OjaPoints. They stay on your account and cannot be spent.
        </p>
      )}
    </div>
  );
};

export default SummaryCard;
