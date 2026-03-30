"use client";

import React from "react";
import {
  IconPlus,
  IconCreditCard,
  IconBrandMastercard,
  IconBrandVisa,
  IconEdit,
  IconTrash,
} from "@tabler/icons-react";

export default function PaymentMethods() {
  const [saveForFuture, setSaveForFuture] = React.useState(true);

  const cards = [
    {
      name: "Tom McBride",
      number: "**** **** **** 9856",
      expiry: "12/24",
      primary: true,
      type: "visa",
      icon: <IconBrandVisa className="text-blue-600" />,
    },
    {
      name: "Mildred Wagner",
      number: "**** **** **** 5896",
      expiry: "10/27",
      primary: false,
      type: "mastercard",
      icon: <IconBrandMastercard className="text-orange-500" />,
    },
  ];

  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden shadow-sm">
      <div className="p-6">
        <h2 className="text-xl font-normal mb-6">Payment Methods</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Add New Card Form */}
          <div className="space-y-4">
            <div className="flex gap-2 mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="paymentType"
                  defaultChecked
                  className="accent-primary"
                />
                <span className="text-sm font-normal">
                  Credit/Debit/ATM Card
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer opacity-50">
                <input
                  type="radio"
                  name="paymentType"
                  className="accent-primary"
                />
                <span className="text-sm font-normal">Paypal account</span>
              </label>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-normal uppercase opacity-60 mb-1">
                  Card Number
                </label>
                <input
                  type="text"
                  placeholder="1234 1234 1234 1234"
                  className="w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-normal uppercase opacity-60 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    className="w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-normal uppercase opacity-60 mb-1">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      className="w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-normal uppercase opacity-60 mb-1">
                      CVV Code
                    </label>
                    <input
                      type="text"
                      placeholder="123"
                      className="w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSaveForFuture(!saveForFuture)}
                  className={`w-10 h-5 rounded-full transition-colors relative ${saveForFuture ? "bg-primary" : "bg-zinc-300"}`}
                >
                  <div
                    className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${saveForFuture ? "left-6" : "left-1"}`}
                  />
                </button>
                <span className="text-sm opacity-70">
                  Save card for future billing?
                </span>
              </div>

              <div className="flex gap-2 pt-4">
                <button className="bg-primary hover:bg-primary-hover text-white px-5 py-2 rounded-md text-sm font-normal uppercase tracking-wide transition-colors shadow-sm">
                  Save Changes
                </button>
                <button className="bg-secondary/10 hover:bg-secondary/20 text-foreground px-5 py-2 rounded-md text-sm font-normal uppercase tracking-wide transition-colors border border-border">
                  Cancel
                </button>
              </div>
            </div>
          </div>

          {/* My Cards List */}
          <div className="space-y-6">
            <h3 className="text-sm font-normal uppercase opacity-60">
              My Cards
            </h3>

            <div className="space-y-4">
              {cards.map((card, idx) => (
                <div
                  key={idx}
                  className="bg-zinc-50 dark:bg-white/5 border border-border p-4 rounded-lg flex items-start justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="p-1 bg-white dark:bg-zinc-800 rounded border border-border">
                        {card.icon}
                      </div>
                      <span className="font-normal text-sm">{card.name}</span>
                      {card.primary && (
                        <span className="bg-primary/10 text-primary text-[12px] font-mediumbold px-1.5 py-0.5 rounded uppercase">
                          Primary
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-mono tracking-wide opacity-70">
                      {card.number}
                    </p>
                    <p className="text-xs opacity-50">
                      Card expires at{" "}
                      <span className="font-mono">{card.expiry}</span>
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      className="p-1.5 hover:bg-zinc-200 dark:hover:bg-white/10 rounded transition-colors"
                      title="Edit"
                    >
                      <IconEdit className="w-4 h-4 opacity-70" />
                    </button>
                    <button
                      className="p-1.5 hover:bg-red-100 dark:hover:bg-red-950/20 text-red-500 rounded transition-colors"
                      title="Delete"
                    >
                      <IconTrash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
