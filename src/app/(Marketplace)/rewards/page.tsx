"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { formatCurrency } from "../../../../lib/utils";
import BreadCrumb from "../Acomponents/bread-crumb";
import { Home } from "../../../../public/svg/svg";
import { useCustomerSession } from "@/lib/customerAuth";
import {
  fetchRewardsSummary,
  fetchRewardTransactions,
  RewardsSummary,
  RewardTransaction,
} from "@/lib/rewards";
import SummaryCard from "./components/SummaryCard";
import ReferralCard from "./components/ReferralCard";
import ActivityTable from "./components/ActivityTable";

const PAGE_SIZE = 5;

const RewardsPage = () => {
  const pathName = usePathname();
  const router = useRouter();
  const { customer, ready } = useCustomerSession();

  const [summary, setSummary] = useState<RewardsSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [transactions, setTransactions] = useState<RewardTransaction[]>([]);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!ready) return;
    if (!customer) {
      router.replace("/login");
      return;
    }
    fetchRewardsSummary()
      .then(setSummary)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load your rewards."))
      .finally(() => setSummaryLoading(false));
  }, [ready, customer, router]);

  useEffect(() => {
    if (!ready || !customer) return;
    fetchRewardTransactions(page, PAGE_SIZE)
      .then((res) => {
        setTransactions(res.items);
        setTotalPages(res.totalPages);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load your activity."))
      .finally(() => setTransactionsLoading(false));
  }, [ready, customer, page]);

  const handlePageChange = (nextPage: number) => {
    setTransactionsLoading(true);
    setPage(nextPage);
  };

  return (
    <div className="md:max-w-300 lg:mx-auto mx-5 md:w-full flex flex-col items-start gap-6 my-5">
      <BreadCrumb
        item={[
          {
            icon: <Home size={18} className="text-grey-300" />,
            title: "Home",
            href: "/marketplace",
          },
          {
            title: "Rewards",
            href: pathName,
          },
        ]}
      />

      <div className="flex flex-col gap-3">
        <h5>Wallet</h5>
        <p className="text-grey-300 body-medium">
          Store credit from referrals. Use it to buy items on OjaRun.
        </p>
      </div>

      {error && <p className="text-red-600 body-medium">{error}</p>}

      {summaryLoading || !summary ? (
        <p className="text-grey-300 body-medium">Loading your rewards...</p>
      ) : (
        <>
          <div className="bg-linear-to-r from-[#00892E] to-[#004A19] rounded-[20px] w-full p-6 md:p-10 flex flex-col gap-6 overflow-hidden relative">
            <img
              src="/svg/rewards-coins.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 w-[180px] md:w-[304px]"
            />
            <p className="text-grey-50 h6">Wallet balance</p>
            <p className="text-white font-mono text-[40px] md:text-[48px] leading-[56px] font-medium tracking-[-0.01em]">
              {formatCurrency(summary.walletBalance)}
            </p>
            <span className="bg-white/30 border-[0.5px] border-white text-white rounded-lg px-2 py-1 w-fit body-medium font-medium">
              {summary.referralCount} referral{summary.referralCount === 1 ? "" : "s"}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 w-full items-start">
            <div className="flex flex-col gap-6 w-full">
              <div className="border border-[#E7E7E7] rounded-[20px] p-6 flex flex-col gap-2 bg-white w-full">
                <h6>How it works:</h6>
                <p className="text-grey-400 body-medium">
                  • You earn 3% of the goods value when a friend you referred completes an order.
                  <br />• Credit is added 24 hours after the order is placed, if the order is not cancelled.
                  <br />• Wallet credit pays for items only. Delivery and the shopper fee are paid separately.
                  <br />• Credit cannot be withdrawn or transferred.
                </p>
              </div>

              <ActivityTable
                items={transactions}
                loading={transactionsLoading}
                page={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>

            <div className="flex flex-col gap-6 w-full">
              <SummaryCard summary={summary} />
              <ReferralCard summary={summary} />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default RewardsPage;
