"use client";

import { Card } from "@/components/ui/card";
import { OrderOtpDisplay } from "@/components/customer/order-otp-display";
import { OrderRating } from "@/components/customer/order-rating";
import { RequestReplacementPanel } from "@/components/customer/request-replacement-panel";
import { MaterialOrderActions } from "@/components/customer/material-order-actions";
import { MaterialOrderRating } from "@/components/customer/material-order-rating";
import { QuoteCountdown } from "@/components/customer/quote-countdown";
import {
  MATERIAL_ORDER_STATUS_DESCRIPTIONS,
  MATERIAL_ORDER_STATUS_LABELS,
  ORDER_STATUS_DESCRIPTIONS,
  ORDER_STATUS_LABELS,
} from "@/lib/constants";
import type { MaterialOrderItem, ServiceOrderItem } from "@/components/customer/customer-catalog-tabs";

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function CustomerMyOrdersPanel({
  serviceOrders,
  materialOrders,
}: {
  serviceOrders: ServiceOrderItem[];
  materialOrders: MaterialOrderItem[];
}) {
  const hasOrders = serviceOrders.length > 0 || materialOrders.length > 0;

  if (!hasOrders) {
    return (
      <Card className="p-6 text-center text-sm text-gray-600">
        No active orders yet. Book a service or request a material quote to get started.
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {serviceOrders.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-gray-900">Service Requests</h2>
          <div className="mt-3 space-y-3">
            {serviceOrders.map((order) => (
              <div key={order.id} id={`order-${order.id}`}>
                <Card className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-gray-900">{order.serviceName}</p>
                      <p className="text-xs text-gray-500">{order.orderNumber}</p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-600">{ORDER_STATUS_DESCRIPTIONS[order.status]}</p>

                  {order.customerMessage && (
                    <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                      <p className="font-semibold">Nestro Update</p>
                      <p className="mt-1">{order.customerMessage}</p>
                    </div>
                  )}

                  {order.status === "WORKER_ASSIGNED" && order.visitOtp && !order.replacementRequestedAt && (
                    <OrderOtpDisplay type="visit" otp={order.visitOtp} workerName={order.assignedWorkerName} />
                  )}

                  {order.status === "IN_PROGRESS" && order.completionOtp && !order.replacementRequestedAt && (
                    <OrderOtpDisplay
                      type="completion"
                      otp={order.completionOtp}
                      workerName={order.assignedWorkerName}
                    />
                  )}

                  <RequestReplacementPanel
                    orderId={order.id}
                    status={order.status}
                    workerName={order.assignedWorkerName}
                    replacementRequestedAt={order.replacementRequestedAt}
                    replacementCount={order.replacementCount}
                  />

                  {order.status === "COMPLETED" && !order.rating && (
                    <OrderRating orderId={order.id} workerName={order.assignedWorkerName} />
                  )}

                  {order.status === "COMPLETED" && order.rating && (
                    <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                      Your rating: {order.rating}/5
                      {order.reviewText && <p className="mt-1 text-gray-700">{order.reviewText}</p>}
                    </div>
                  )}
                </Card>
              </div>
            ))}
          </div>
        </div>
      )}

      {materialOrders.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-gray-900">Material Orders</h2>
          <div className="mt-3 space-y-3">
            {materialOrders.map((order) => (
              <div key={order.id} id={`material-order-${order.id}`}>
                <Card className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-gray-900">{order.materialName}</p>
                      {order.materialBrand && (
                        <p className="text-xs font-medium text-gray-700">Brand: {order.materialBrand}</p>
                      )}
                      <p className="text-xs text-gray-500">{order.orderNumber}</p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                      {MATERIAL_ORDER_STATUS_LABELS[order.status] ?? order.status}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-gray-600">
                    {MATERIAL_ORDER_STATUS_DESCRIPTIONS[order.status] ??
                      "Your material order is being processed."}
                  </p>

                  {order.status === "QUOTE_REQUESTED" && order.quoteDeadlineAt && (
                    <QuoteCountdown deadlineAt={order.quoteDeadlineAt} compact />
                  )}

                  {order.quotedTotalPrice && (
                    <p className="mt-2 text-sm font-semibold text-emerald-700">
                      Official quote: ₹{order.quotedTotalPrice.toLocaleString("en-IN")}
                    </p>
                  )}

                  {order.notes && (
                    <p className="mt-2 text-sm text-gray-600">
                      <span className="font-medium text-gray-800">Your requirement: </span>
                      {order.notes}
                    </p>
                  )}

                  {order.adminQuoteNotes && (
                    <p className="mt-2 text-sm text-gray-600">
                      <span className="font-medium text-gray-800">Quote details: </span>
                      {order.adminQuoteNotes}
                    </p>
                  )}

                  {order.customerMessage && (
                    <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                      <p className="font-semibold">Nestro Update</p>
                      <p className="mt-1">{order.customerMessage}</p>
                    </div>
                  )}

                  <MaterialOrderActions
                    orderId={order.id}
                    status={order.status}
                    quotedTotalPrice={order.quotedTotalPrice}
                    depositAmount={order.depositAmount}
                    balanceAmount={order.balanceAmount}
                    deliveryOtp={order.deliveryOtp}
                  />

                  {order.status === "COMPLETED" && !order.rating && (
                    <MaterialOrderRating orderId={order.id} materialName={order.materialName} />
                  )}

                  {order.status === "COMPLETED" && order.rating && (
                    <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                      Your rating: {order.rating}/5
                      {order.reviewText && <p className="mt-1 text-gray-700">{order.reviewText}</p>}
                    </div>
                  )}
                </Card>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
