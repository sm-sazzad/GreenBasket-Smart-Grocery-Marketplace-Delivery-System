"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, CheckCircle2, AlertTriangle, XCircle, PlusCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";

type Product = {
  _id: string;
  stock: number;
};

export default function ManagerDashboardPage() {
  const { data: session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const email = session?.user?.email;
    if (!email) return;

    fetch(`${API_URL}/products?managerEmail=${encodeURIComponent(email)}&limit=100`)
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [session?.user?.email]);

  const totalProducts = products.length;
  const available = products.filter((p) => p.stock > 10).length;
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 10).length;
  const outOfStock = products.filter((p) => p.stock <= 0).length;

  const stats = [
    { label: "Total Products", value: totalProducts, icon: Package },
    { label: "Available", value: available, icon: CheckCircle2 },
    { label: "Low Stock (≤10)", value: lowStock, icon: AlertTriangle },
    { label: "Out of Stock", value: outOfStock, icon: XCircle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
            STORE MANAGER OVERVIEW
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Manage Your Store
          </h1>
          <p className="mt-1 text-sm text-[#003B2F]/65">
            Track inventory, add fresh groceries, and manage incoming orders.
          </p>
        </div>
        <Button
          nativeButton={false}
          className="w-fit rounded-full bg-[#A6E22E] px-6 font-bold text-[#003B2F] hover:bg-[#95cf24]"
          render={<Link href="/dashboard/manager/add-product" />}
        >
          <PlusCircle className="mr-1.5 h-4 w-4" />
          Add Product
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.label}
              className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm"
            >
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#003B2F]/60">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold">
                    {loading ? "—" : stat.value}
                  </p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A6E22E] text-[#003B2F]">
                  <Icon className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
