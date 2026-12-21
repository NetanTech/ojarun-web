"use client";

import Image from "next/image";
import React, { useEffect, useState } from "react";
import { formatCurrency } from "../../../../../lib/utils";
import Button from "@/components/ui/Button";
import { SuccessIcon } from "../../../../../public/svg/AnimatedSvgs/fun-svg";
import Modal from "@/components/ui/Modal";
import { useCart } from "@/lib/cart";
import { useCustomerSession } from "@/lib/customerAuth";
import { createOrder, PromoValidation } from "@/lib/orders";
import {
  CheckoutWalletPreview,
  fetchCheckoutWalletPreview,
} from "@/lib/rewards";
import {
  DeliveryQuote,
  DeliverySelection,
  computeServiceFee,
} from "@/lib/delivery";
import { resolveDeliveryOption } from "@/lib/deliverySchedule";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { rememberReturnTo } from "@/lib/returnTo";

/** Must match the backend's MIN_LINE_TOTAL_NAIRA (default 500). */
const MIN_LINE_TOTAL = 500;

interface OrderSummaryProps {
  paymentMethod: "cash" | "card";
  note?: string;
  promo?: PromoValidation | null;
  delivery: DeliverySelection | null;
  /** Chosen delivery run (ISO); null means the earliest. */
  deliveryAt: string | null;
  quote: DeliveryQuote | null;
  quoteLoading?: boolean;
  quoteError?: string | null;
}

const OrderSummary = ({
  paymentMethod,
  note,
  promo,
  delivery,
  deliveryAt,
  quote,
  quoteLoading = false,
  quoteError = null,
}: OrderSummaryProps) => {
  const cart = useCart();
  const router = useRouter();
  const { customer, ready } = useCustomerSession();
  const [placeOrder, setPlaceOrder] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useWallet, setUseWallet] = useState(false);
  const [walletPreview, setWalletPreview] = useState<CheckoutWalletPreview | null>(null);

  const hasItems = cart.lines.length > 0;
  const discount = hasItems ? promo?.discountAmount || 0 : 0;
  const serviceFee =
    hasItems && quote?.serviceable
      ? quote.serviceFeeRule
        ? computeServiceFee(cart.subtotal, quote.serviceFeeRule)
        : quote.serviceFee
      : 0;
  const deliveryFee = hasItems && quote?.serviceable ? quote.deliveryFee : 0;
  // deliveryFee above is already discounted by the API; this only explains it.
  const launchDiscount =
    hasItems && quote?.serviceable ? (quote.launchDiscount ?? null) : null;
  const goodsTotal = Math.max(cart.subtotal - discount, 0);
  const cheapestLine = cart.lines.reduce((min, line) => {
    const lineTotal = line.price * line.quantity;
    return lineTotal > 0 && lineTotal < min ? lineTotal : min;
  }, Number.POSITIVE_INFINITY);
  const walletApplied =
    useWallet && walletPreview?.canRedeem ? walletPreview.applicable : 0;
  const total = Math.max(cart.subtotal + serviceFee + deliveryFee - discount - walletApplied, 0);
  const newCustomerDiscount =
    hasItems && quote?.serviceable ? (quote.newCustomerDiscount ?? null) : null;
  const loggedOut = ready && !customer;
  // Each line must come to at least ₦500 (the backend rejects smaller ones).
  const smallLines = cart.lines.filter(
    (line) => line.price > 0 && line.price * line.quantity < MIN_LINE_TOTAL,
  );
  const canPlace =
    hasItems &&
    smallLines.length === 0 &&
    !loggedOut &&
    !loading &&
    !quoteLoading &&
    !!delivery &&
    !!quote?.serviceable;

  const handlePlaceOrder = async () => {
    if (loading) return;
    if (!hasItems || !customer || !delivery || !quote?.serviceable) return;
    setError(null);
    setLoading(true);
    // Re-checked at the moment of ordering: a run that passed its cutoff while
    // the customer sat on checkout becomes the earliest one.
    const run = resolveDeliveryOption(deliveryAt);
    try {
      const result = await createOrder({
        items: cart.lines.map((line) => ({
          productId: /^[0-9a-f-]{36}$/i.test(line.id) ? line.id : undefined,
          name: line.name,
          unit: line.unit,
          price: line.price,
          quantity: line.quantity,
        })),
        deliveryAddress: delivery.address,
        lat: delivery.lat,
        lng: delivery.lng,
        paymentMethod,
        deliveryAt: run.at,
        note: [`Delivery: ${run.label} (${run.dateLabel})`, note?.trim()]
          .filter(Boolean)
          .join("\n"),
        promoCode: promo?.code,
        useWallet,
      });

      if (result.paymentError) {
        setError(result.paymentError);
        return;
      }

      cart.clear();

      if (result.paymentUrl) {
        window.location.href = result.paymentUrl;
        return;
      }

      setPlaceOrder(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-xl flex flex-col w-full lg:w-[30%] gap-2 p-3">
        <p className="body-medium font-medium">Order summary</p>

        {hasItems ? (
          cart.lines.map((line) => (
            <div
              className="flex items-center justify-between  border-b border-[#E7E7E7] py-3"
              key={line.id}
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-12.5 h-12.5 rounded-xl overflow-hidden shrink-0">
                  <Image
                    src={line.image || "/assets/Untitled design.png"}
                    alt={line.name}
                    className="object-cover w-full h-full"
                    width={50}
                    height={50}
                  />
                </div>

                <div className="flex flex-col gap-2 min-w-0">
                  <p className="body-medium font-medium truncate">{line.name}</p>
                  <p className="text-grey-300 body-small">
                    {formatCurrency(line.price)}
                  </p>
                  {line.price > 0 &&
                    line.price * line.quantity < MIN_LINE_TOTAL && (
                      <p className="body-xsmall text-amber-700">
                        Minimum {formatCurrency(MIN_LINE_TOTAL)} per item.{" "}
                        <button
                          type="button"
                          className="underline font-medium"
                          onClick={() =>
                            cart.setQuantity(
                              line.id,
                              Math.ceil(MIN_LINE_TOTAL / line.price),
                            )
                          }
                        >
                          Make it {Math.ceil(MIN_LINE_TOTAL / line.price)}
                        </button>
                      </p>
                    )}
                </div>
              </div>

              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-500 body-medium text-white shrink-0">
                x{line.quantity}
              </div>
            </div>
          ))
        ) : (
          <p className="text-grey-300 body-small py-3">Your cart is empty.</p>
        )}

        <div className="flex items-center justify-between text-grey-300">
          <p>Subtotal({cart.totalItems} items)</p>
          <p> {formatCurrency(cart.subtotal)} </p>
        </div>
        <div className="flex items-center justify-between text-grey-300">
          <div className="flex flex-col">
            <p>Shopper fee</p>
            {quote?.serviceFeeRule && (
              <p className="body-xsmall">
                {formatCurrency(quote.serviceFeeRule.perBand)} per{" "}
                {formatCurrency(quote.serviceFeeRule.bandSize)} of items
              </p>
            )}
          </div>
          <p>
            {quoteLoading
              ? "…"
              : formatCurrency(serviceFee)}
          </p>
        </div>
        <div className="flex items-center justify-between text-grey-300">
          <div className="flex flex-col">
            <p>
              Delivery
              {quote?.distanceKm != null ? ` (~${quote.distanceKm} km)` : ""}
            </p>
            {newCustomerDiscount && (
              <p className="body-xsmall text-green-600">
                ₦500 new-customer delivery discount
              </p>
            )}
            {launchDiscount && (
              <p className="body-xsmall text-green-600">
                {launchDiscount.percent}% launch discount (order{" "}
                {launchDiscount.orderNumber} of {launchDiscount.maxOrders})
              </p>
            )}
          </div>
          <p className="flex items-center gap-2">
            {!quoteLoading && (newCustomerDiscount || launchDiscount) && (
              <span className="line-through text-grey-200">
                {formatCurrency(
                  newCustomerDiscount?.originalFee ?? launchDiscount?.originalFee ?? 0,
                )}
              </span>
            )}
            {quoteLoading ? "…" : formatCurrency(deliveryFee)}
          </p>
        </div>
        {customer && (
          <WalletToggle
            goodsTotal={goodsTotal}
            cheapestLine={Number.isFinite(cheapestLine) ? cheapestLine : 0}
            useWallet={useWallet}
            onChange={setUseWallet}
            onPreview={setWalletPreview}
          />
        )}
        {walletApplied > 0 && (
          <div className="flex items-center justify-between text-green-600">
            <p>Wallet credit</p>
            <p>-{formatCurrency(walletApplied)}</p>
          </div>
        )}
        {discount > 0 && (
          <div className="flex items-center justify-between text-green-600">
            <p>Discount ({promo?.code})</p>
            <p>-{formatCurrency(discount)}</p>
          </div>
        )}
        <div className="flex items-center justify-between font-medium">
          <p>Total</p>
          <p> {formatCurrency(total)} </p>
        </div>

        {!delivery && hasItems && (
          <p className="text-sm text-amber-700">
            Drop a map pin so we can calculate your delivery fee.
          </p>
        )}

        {quoteError && <p className="text-sm text-red-600">{quoteError}</p>}

        {smallLines.length > 0 && (
          <p className="text-sm text-amber-700">
            Each item must come to at least {formatCurrency(MIN_LINE_TOTAL)}.
            Increase the quantity of: {smallLines.map((l) => l.name).join(", ")}.
          </p>
        )}

        {loggedOut && (
          <p className="text-sm text-red-600">
            <Link
              href="/login"
              onClick={() => rememberReturnTo("/checkout")}
              className="underline font-medium"
            >
              Log in
            </Link>{" "}
            to place your order.
          </p>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button
          as="button"
          size="sm"
          variant="primary"
          isDisabled={!canPlace}
          isLoading={loading || quoteLoading}
          onClick={handlePlaceOrder}
        >
          {loading
            ? "Placing order..."
            : quoteLoading
              ? "Calculating delivery..."
              : "Place order"}
        </Button>
      </div>

      <Modal
        isOpen={placeOrder}
        onClose={() => {
          setPlaceOrder(false);
          router.push("/marketplace");
        }}
        className="w-full max-w-md mx-4"
      >
        <div className="flex flex-col gap-2 w-full items-center justify-center">
          <SuccessIcon />
          <p className="body-large font-medium">Order placed successfully</p>
        </div>
      </Modal>
    </>
  );
};

function WalletToggle({
  goodsTotal,
  cheapestLine,
  useWallet,
  onChange,
  onPreview,
}: {
  goodsTotal: number;
  cheapestLine: number;
  useWallet: boolean;
  onChange: (value: boolean) => void;
  onPreview: (preview: CheckoutWalletPreview | null) => void;
}) {
  const [preview, setPreview] = useState<CheckoutWalletPreview | null>(null);

  useEffect(() => {
    if (goodsTotal <= 0 || cheapestLine <= 0) {
      setPreview(null);
      onPreview(null);
      return;
    }
    fetchCheckoutWalletPreview(goodsTotal, cheapestLine)
      .then((next) => {
        setPreview(next);
        onPreview(next);
        if (!next.canRedeem) onChange(false);
      })
      .catch(() => {
        setPreview(null);
        onPreview(null);
      });
  }, [goodsTotal, cheapestLine, onChange, onPreview]);

  if (!preview || preview.walletBalance <= 0) return null;

  return (
    <label className="flex items-start gap-2 text-sm text-grey-400">
      <input
        type="checkbox"
        className="mt-0.5"
        checked={useWallet}
        disabled={!preview.canRedeem}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        Use wallet credit ({formatCurrency(preview.walletBalance)} available).
        {!preview.canRedeem &&
          " Your balance needs to cover at least one item in this cart."}
      </span>
    </label>
  );
}

export default OrderSummary;
