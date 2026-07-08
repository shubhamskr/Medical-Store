"use client";

import Image from "next/image";
import { useState } from "react";
import { ClipboardList, Hammer, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { CONSTRUCTION_MATERIALS_DEALER_NOTE } from "@/lib/constants";
import { Card } from "@/components/ui/card";
import { BookServiceButton } from "@/components/customer/book-service-button";
import { BookMaterialButton } from "@/components/customer/book-material-button";
import { CustomerMyOrdersPanel } from "@/components/customer/customer-my-orders-panel";
import type { CatalogServiceItem, ConstructionMaterialItem } from "@/lib/catalog";

export type MaterialOrderItem = {
  id: string;
  orderNumber: string;
  materialName: string;
  materialBrand: string | null;
  quantity: number;
  unit: string;
  totalPrice: number;
  quotedTotalPrice: number | null;
  depositAmount: number | null;
  balanceAmount: number | null;
  deliveryAddress: string | null;
  preferredDeliveryAt: string | null;
  quoteDeadlineAt: string | null;
  status: string;
  customerMessage: string | null;
  notes: string | null;
  adminQuoteNotes: string | null;
  deliveryOtp: string | null;
  rating: number | null;
  reviewText: string | null;
};

export type ServiceOrderItem = {
  id: string;
  orderNumber: string;
  serviceName: string;
  status: string;
  visitAddress: string;
  preferredVisitAt: string;
  assignedWorkerName: string | null;
  previousWorkerName: string | null;
  notes: string | null;
  customerMessage: string | null;
  visitOtp: string | null;
  completionOtp: string | null;
  replacementRequestedAt: string | null;
  replacementCount: number;
  rating: number | null;
  reviewText: string | null;
};

type CustomerCatalogTabsProps = {
  services: CatalogServiceItem[];
  materials: ConstructionMaterialItem[];
  serviceOrders: ServiceOrderItem[];
  materialOrders: MaterialOrderItem[];
  defaultAddress?: string;
  accountActive: boolean;
};

const tabs = [
  { id: "services", label: "Services", icon: Hammer },
  { id: "materials", label: "Materials", icon: Package },
  { id: "orders", label: "My Orders", icon: ClipboardList },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function CustomerCatalogTabs({
  services,
  materials,
  serviceOrders,
  materialOrders,
  defaultAddress = "",
  accountActive,
}: CustomerCatalogTabsProps) {
  const [tab, setTab] = useState<TabId>("services");

  return (
    <div>
      <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-gray-100 p-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-semibold transition sm:px-4 sm:text-sm",
              tab === id ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </button>
        ))}
      </div>

      {tab === "services" && (
        <div>
          <h2 className="text-lg font-bold text-gray-900 sm:text-xl">Verified Home Services</h2>
          <p className="mt-1 text-sm text-gray-600">
            Book skilled professionals for electrical, plumbing, and construction work.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Card key={service.slug} className="flex h-full flex-col p-4">
                <h3 className="font-semibold text-gray-900">{service.name}</h3>
                <p className="mt-2 flex-1 text-sm text-gray-600 line-clamp-3">{service.description}</p>
                {accountActive ? (
                  <BookServiceButton service={service} defaultAddress={defaultAddress} />
                ) : (
                  <p className="mt-3 text-xs text-amber-700">Account access required to book services.</p>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "materials" && (
        <div>
          <h2 className="text-lg font-bold text-gray-900 sm:text-xl">Nestro Construction Dealer</h2>
          <p className="mt-1 text-sm text-gray-600">
            Premium building materials — cement bori, gitti, balu, bricks, steel & iron (saria), and more.
            Request an official site quote with verified delivery.
          </p>
          <p className="mt-2 text-xs text-stone-600">{CONSTRUCTION_MATERIALS_DEALER_NOTE}</p>
          {materials.length === 0 ? (
            <Card className="mt-4 p-4 text-sm text-gray-600">
              Construction materials are being updated. Please check back shortly.
            </Card>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {materials.map((material) => (
                <Card key={material.slug} className="flex h-full flex-col overflow-hidden p-0">
                  <div className="relative h-32 bg-stone-100 sm:h-36">
                    <Image
                      src={material.imageUrl}
                      alt={material.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-semibold text-gray-900">{material.name}</h3>
                    <p className="mt-2 flex-1 text-sm text-gray-600 line-clamp-3">{material.description}</p>
                    {accountActive ? (
                      <BookMaterialButton material={material} defaultAddress={defaultAddress} />
                    ) : (
                      <p className="mt-3 text-xs text-amber-700">
                        Account access required to request material quotes.
                      </p>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "orders" && (
        <CustomerMyOrdersPanel serviceOrders={serviceOrders} materialOrders={materialOrders} />
      )}
    </div>
  );
}
