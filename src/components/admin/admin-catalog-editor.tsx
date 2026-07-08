"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";

type ServiceRow = {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  priceUnit: string;
  imageUrl: string | null;
  active: boolean;
};

type MaterialRow = {
  id: string;
  name: string;
  description: string;
  unitPrice: number;
  unit: string;
  imageUrl: string;
  active: boolean;
};

export function AdminCatalogEditor({
  services,
  materials,
}: {
  services: ServiceRow[];
  materials: MaterialRow[];
}) {
  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-lg font-bold text-gray-900">Home Service Rates</h2>
        <p className="mt-1 text-sm text-gray-600">
          Update service pricing shown to customers when they book verified professionals.
        </p>
        <div className="mt-4 space-y-4">
          {services.map((service) => (
            <CatalogServiceForm key={service.id} service={service} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900">Construction Material Rates</h2>
        <p className="mt-1 text-sm text-gray-600">
          Manage material names, descriptions, images, and per-unit pricing for customer orders.
        </p>
        <div className="mt-4 space-y-4">
          {materials.map((material) => (
            <CatalogMaterialForm key={material.id} material={material} />
          ))}
        </div>
      </section>
    </div>
  );
}

function CatalogServiceForm({ service }: { service: ServiceRow }) {
  const router = useRouter();
  const [name, setName] = useState(service.name);
  const [description, setDescription] = useState(service.description);
  const [basePrice, setBasePrice] = useState(String(service.basePrice));
  const [priceUnit, setPriceUnit] = useState(service.priceUnit);
  const [active, setActive] = useState(service.active);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save() {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/admin/catalog/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, basePrice, priceUnit, active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setMessage(data.message);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Service Name</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Rate (INR)</label>
          <Input type="number" min={0} value={basePrice} onChange={(e) => setBasePrice(e.target.value)} />
        </div>
        <div className="lg:col-span-2">
          <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
          <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Price Label</label>
          <Input value={priceUnit} onChange={(e) => setPriceUnit(e.target.value)} />
        </div>
        <div className="flex items-end">
          <label className="inline-flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            Visible to customers
          </label>
        </div>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {message && <p className="mt-2 text-sm text-emerald-700">{message}</p>}
      <Button size="sm" className="mt-3" onClick={save} disabled={loading}>
        {loading ? "Saving..." : "Save Service Rate"}
      </Button>
    </Card>
  );
}

function CatalogMaterialForm({ material }: { material: MaterialRow }) {
  const router = useRouter();
  const [name, setName] = useState(material.name);
  const [description, setDescription] = useState(material.description);
  const [unitPrice, setUnitPrice] = useState(String(material.unitPrice));
  const [unit, setUnit] = useState(material.unit);
  const [imageUrl, setImageUrl] = useState(material.imageUrl);
  const [active, setActive] = useState(material.active);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save() {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/admin/catalog/materials/${material.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, unitPrice, unit, imageUrl, active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setMessage(data.message);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <div className="grid gap-4 lg:grid-cols-[160px_1fr]">
        <div className="relative h-32 overflow-hidden rounded-xl bg-stone-100 lg:h-full lg:min-h-[160px]">
          <Image src={imageUrl} alt={name} fill className="object-cover" sizes="160px" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700">Material Name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
            <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Rate (INR)</label>
            <Input type="number" min={0} value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Unit</label>
            <Input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="per ton" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700">Image URL</label>
            <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
          </div>
          <div className="flex items-end">
            <label className="inline-flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
              Visible to customers
            </label>
          </div>
        </div>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {message && <p className="mt-2 text-sm text-emerald-700">{message}</p>}
      <Button size="sm" className="mt-3" onClick={save} disabled={loading}>
        {loading ? "Saving..." : "Save Material Rate"}
      </Button>
    </Card>
  );
}
