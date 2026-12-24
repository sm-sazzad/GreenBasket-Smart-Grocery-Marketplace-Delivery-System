"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  ShoppingBag,
  Clock,
  BadgeCheck,
  Wallet,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { tokenAccessClient } from "@/lib/token-access-client";

type Product = {
  _id: string;
  name: string;
  category: string;
  storeName: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  soldCount?: number;
  image: string;
};

type Order = {
  _id: string;
  orderStatus: string;
  totalAmount: number;
};

export default function ManagerDashboardPage() {
  const { data: session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const email = session?.user?.email;
    if (!email) return;

    const encodedEmail = encodeURIComponent(email);

    tokenAccessClient()
      .then((jwtToken) =>
        Promise.all([
          fetch(`${API_URL}/products?managerEmail=${encodedEmail}&limit=100`).then(
            (res) => res.json()
          ),
          fetch(`${API_URL}/orders?managerEmail=${encodedEmail}`, {
            headers: {
              authorization: `Bearer ${jwtToken}`,
            },
          }).then((res) => res.json()),
        ])
      )
      .then(([productsData, ordersData]) => {
        setProducts(
          Array.isArray(productsData?.products) ? productsData.products : []
        );
        setOrders(Array.isArray(ordersData) ? ordersData : []);
      })
      .catch(() => {
        setProducts([]);
        setOrders([]);
      })
      .finally(() => setLoading(false));
  }, [session?.user?.email]);

  const totalProducts = products.length;
  const available = products.filter((p) => p.stock > 10).length;
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 10).length;
  const outOfStock = products.filter((p) => p.stock <= 0).length;

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (o) => o.orderStatus.toLowerCase() === "pending"
  ).length;
  const completedOrders = orders.filter((o) =>
    ["delivered", "completed"].includes(o.orderStatus.toLowerCase())
  ).length;
  const totalSales = orders
    .filter((o) => !["cancelled", "cancel"].includes(o.orderStatus.toLowerCase()))
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  // Bar Chart data: products grouped by category
  const categoryMap: Record<string, number> = {};
  products.forEach((p) => {
    categoryMap[p.category] = (categoryMap[p.category] || 0) + 1;
  });
  const categoryData = Object.entries(categoryMap).map(([name, count]) => ({
    name,
    count,
  }));

  // Pie Chart data: inventory health
  const stockData = [
    { name: "Available", value: available, color: "#2FA84F" },
    { name: "Low Stock", value: lowStock, color: "#F59E0B" },
    { name: "Out of Stock", value: outOfStock, color: "#EF4444" },
  ].filter((item) => item.value > 0);

  const alertProducts = products.filter((p) => p.stock <= 10).slice(0, 5);
  const topSelling = [...products]
    .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
    .slice(0, 5);

  const stats = [
    { label: "Total Products", value: totalProducts, icon: Package },
    { label: "Available", value: available, icon: CheckCircle2 },
    { label: "Low Stock (≤10)", value: lowStock, icon: AlertTriangle },
    { label: "Out of Stock", value: outOfStock, icon: XCircle },
    { label: "Total Orders", value: totalOrders, icon: ShoppingBag },
    { label: "Pending Orders", value: pendingOrders, icon: Clock },
    { label: "Completed Orders", value: completedOrders, icon: BadgeCheck },
    {
      label: "Total Sales",
      value: `৳${totalSales.toLocaleString()}`,
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
            STORE MANAGER OVERVIEW
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Manage Your Store
          </h1>
          <p className="mt-1 text-sm text-[#003B2F]/65">
            Track inventory health, category distribution, and top-selling
            items.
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

      {/* KPI Cards */}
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

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Bar Chart: Products by Category */}
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm xl:col-span-7">
          <CardContent className="p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2FA84F]">
                  ANALYTICS
                </p>
                <h2 className="text-lg font-extrabold">Products by Category</h2>
              </div>
              <Badge className="rounded-full border-0 bg-[#FAF7F0] font-bold text-[#003B2F]">
                {categoryData.length} Categories
              </Badge>
            </div>

            {loading ? (
              <div className="h-72 animate-pulse rounded-2xl bg-[#003B2F]/10" />
            ) : categoryData.length === 0 ? (
              <div className="flex h-72 items-center justify-center text-sm text-[#003B2F]/55">
                Add products to see category analytics.
              </div>
            ) : (
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryData}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#e5e7eb"
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fill: "#003B2F", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={118}
                      interval={0}
                      tick={{ fill: "#003B2F", fontSize: 12, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#003B2F",
                        color: "#FAF7F0",
                        borderRadius: "12px",
                        border: "none",
                      }}
                    />
                    <Bar
                      dataKey="count"
                      name="Products"
                      fill="#003B2F"
                      barSize={20}
                      radius={[0, 10, 10, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Donut Chart: Inventory Status */}
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm xl:col-span-5">
          <CardContent className="p-6">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#2FA84F]">
                INVENTORY HEALTH
              </p>
              <h2 className="text-lg font-extrabold">Stock Status Breakdown</h2>
            </div>

            {loading ? (
              <div className="h-72 animate-pulse rounded-2xl bg-[#003B2F]/10" />
            ) : stockData.length === 0 ? (
              <div className="flex h-72 items-center justify-center text-sm text-[#003B2F]/55">
                No inventory data yet.
              </div>
            ) : (
              <div className="flex h-72 flex-col items-center justify-center">
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stockData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={55}
                        outerRadius={82}
                        paddingAngle={4}
                      >
                        {stockData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: "#003B2F",
                          color: "#FAF7F0",
                          borderRadius: "12px",
                          border: "none",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Custom Legend */}
                <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs font-bold">
                  {stockData.map((item) => (
                    <span
                      key={item.name}
                      className="flex items-center gap-1.5 text-[#003B2F]/80"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name} ({item.value})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Action Row: Stock Alerts + Top Selling */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Stock Alerts */}
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
          <CardContent className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <h2 className="text-lg font-extrabold">Stock Alerts</h2>
              </div>
              <Link
                href="/dashboard/manager/my-store"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2FA84F] hover:underline"
              >
                Manage Store <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {alertProducts.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#003B2F]/55">
                All products are well stocked!
              </p>
            ) : (
              <div className="space-y-3">
                {alertProducts.map((p) => (
                  <div
                    key={p._id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF7F0] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-11 w-11 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{p.name}</p>
                        <p className="text-xs text-[#003B2F]/60">
                          {p.storeName}
                        </p>
                      </div>
                    </div>
                    <Badge
                      className={`shrink-0 border-0 font-bold ${
                        p.stock <= 0
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {p.stock <= 0 ? "Out of Stock" : `${p.stock} left`}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Selling Products */}
        <Card className="rounded-3xl border-[#003B2F]/10 bg-white shadow-sm">
          <CardContent className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#2FA84F]" />
                <h2 className="text-lg font-extrabold">Top Selling Products</h2>
              </div>
              <Link
                href="/dashboard/manager/my-store"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2FA84F] hover:underline"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {topSelling.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#003B2F]/55">
                No products available yet.
              </p>
            ) : (
              <div className="space-y-3">
                {topSelling.map((p) => (
                  <div
                    key={p._id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF7F0] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-11 w-11 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{p.name}</p>
                        <p className="text-xs text-[#003B2F]/60">
                          ৳{p.discountPrice ?? p.price} · {p.category}
                        </p>
                      </div>
                    </div>
                    <Badge className="shrink-0 border-0 bg-[#003B2F] font-bold text-[#A6E22E]">
                      {p.soldCount || 0} sold
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
