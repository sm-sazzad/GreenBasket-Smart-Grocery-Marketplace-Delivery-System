"use client";

import { motion } from "framer-motion";
import { Leaf, BadgePercent, Truck, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const benefits = [
  {
    icon: Leaf,
    title: "Fresh and Quality Products",
    description:
      "Hand-picked daily from trusted local farms and verified neighborhood grocery stores.",
  },
  {
    icon: BadgePercent,
    title: "Affordable Prices",
    description:
      "Transparent store pricing with daily bundle discounts and zero hidden markups.",
  },
  {
    icon: Truck,
    title: "Fast Home Delivery",
    description:
      "Carefully packed and delivered right to your doorstep within 2 hours of ordering.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment System",
    description:
      "Pay safely online with encrypted checkout or choose Cash on Delivery at your door.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-[#FAF7F0] py-20 text-[#003B2F]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2FA84F]">
            WHY CHOOSE GREENBASKET
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Built for fresher, smarter grocery runs
          </h2>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                whileHover={{ y: -5 }}
              >
                <Card className="h-full rounded-3xl border-[#003B2F]/10 bg-white shadow-sm transition-shadow duration-300 hover:shadow-[0_20px_45px_rgba(0,59,47,0.08)]">
                  <CardContent className="p-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A6E22E] text-[#003B2F]">
                      <Icon className="h-6 w-6" strokeWidth={2.2} />
                    </div>
                    <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#003B2F]/70">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
