import Link from "next/link";
import { ShoppingBag, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const stats = [
  { label: "Total Orders", value: "0", icon: ShoppingBag },
  { label: "Pending Orders", value: "0", icon: Clock },
  { label: "Completed Orders", value: "0", icon: CheckCircle2 },
  { label: "Cancelled Orders", value: "0", icon: XCircle },
];

export default function CustomerDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
            CUSTOMER OVERVIEW
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            My Grocery Hub
          </h1>
          <p className="mt-1 text-sm text-[#003B2F]/65">
            Track your orders, manage your basket, and reorder favorites.
          </p>
        </div>
        <Button
          nativeButton={false}
          className="w-fit rounded-full bg-[#A6E22E] px-6 font-bold text-[#003B2F] hover:bg-[#95cf24]"
          render={<Link href="/shop" />}
        >
          Browse Shop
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
                  <p className="mt-2 text-2xl font-extrabold">{stat.value}</p>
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
