import { getToken } from "@/lib/customerAuth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function authedRequest<T>(
  path: string,
  method: "GET" | "POST" = "GET",
  body?: unknown,
): Promise<T> {
  const token = getToken();
  if (!token) {
    throw new Error("You need to be logged in to see this.");
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = Array.isArray(data.message)
      ? data.message.join(", ")
      : data.message || "Something went wrong. Please try again.";
    throw new Error(message);
  }

  return data as T;
}

export type RewardsSummary = {
  walletBalance: number;
  pendingReferral: number;
  totalEarned: number;
  totalRedeemed: number;
  frozenPoints: number;
  referralCode: string;
  referralCount: number;
};

export type RewardTransaction = {
  id: string;
  date: string;
  description: string;
  type: "earned" | "redeemed";
  status: "successful" | "failed";
  amount: number;
};

export type RewardTransactionsPage = {
  items: RewardTransaction[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type CheckoutWalletPreview = {
  walletBalance: number;
  canRedeem: boolean;
  applicable: number;
  cheapestLine: number;
};

export function fetchRewardsSummary(): Promise<RewardsSummary> {
  return authedRequest<RewardsSummary>("/customer-wallet");
}

export function fetchRewardTransactions(
  page = 1,
  pageSize = 5,
): Promise<RewardTransactionsPage> {
  return authedRequest<RewardTransactionsPage>(
    `/customer-wallet/entries?page=${page}&pageSize=${pageSize}`,
  );
}

export function fetchCheckoutWalletPreview(
  goodsTotal: number,
  cheapestLine: number,
): Promise<CheckoutWalletPreview> {
  const qs = new URLSearchParams({
    goodsTotal: String(goodsTotal),
    cheapestLine: String(cheapestLine),
  });
  return authedRequest<CheckoutWalletPreview>(
    `/customer-wallet/checkout-preview?${qs.toString()}`,
  );
}

export function requestOrderRefund(orderId: string, reason: string) {
  return authedRequest(`/customer-wallet/orders/${orderId}/refund`, "POST", {
    reason,
  });
}
