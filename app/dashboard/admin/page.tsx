import { Users, Store, Package, Receipt } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const stats = [
  { label: "Total Customers", value: "—", icon: Users },
  { label: "Total Store Managers", value: "—", icon: Store },
  { label: "Total Products", value: "—", icon: Package },
  { label: "Total Revenue", value: "—", icon: Receipt },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
          ADMIN OVERVIEW
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Platform Control Center
        </h1>
        <p className="mt-1 text-sm text-[#003B2F]/65">
          Live analytics with MongoDB aggregation will be connected in Step 5.
        </p>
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
