"use client";

import React from "react";

export default function BillingAddress() {
  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden shadow-sm">
      <div className="p-6">
        <h2 className="text-xl font-normal mb-6">Billing Address</h2>

        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-normal uppercase opacity-60 mb-1">
                Company Name
              </label>
              <input
                type="text"
                placeholder="Pixinvent"
                className="w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-normal uppercase opacity-60 mb-1">
                Billing Email
              </label>
              <input
                type="email"
                placeholder="pixinvent@email.com"
                className="w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-normal uppercase opacity-60 mb-1">
                Tax ID
              </label>
              <input
                type="text"
                placeholder="123 123 1233"
                className="w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-normal uppercase opacity-60 mb-1">
                VAT Number
              </label>
              <input
                type="text"
                placeholder="121212"
                className="w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-normal uppercase opacity-60 mb-1">
                Phone Number
              </label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-border bg-zinc-50 dark:bg-white/5 text-xs opacity-60">
                  US (<span className="font-mono">+1</span>)
                </span>
                <input
                  type="text"
                  placeholder="123 456 7890"
                  className="w-full bg-transparent border border-border rounded-r-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-normal uppercase opacity-60 mb-1">
                Country
              </label>
              <select className="w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-size-[1.25rem_1.25rem] bg-position-[right_0.5rem_center] bg-no-repeat">
                <option>United States</option>
                <option>Canada</option>
                <option>United Kingdom</option>
                <option>Australia</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-normal uppercase opacity-60 mb-1">
              Billing Address
            </label>
            <input
              type="text"
              placeholder="1234 Main St"
              className="w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-normal uppercase opacity-60 mb-1">
                State
              </label>
              <input
                type="text"
                placeholder="New York"
                className="w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-normal uppercase opacity-60 mb-1">
                Zip Code
              </label>
              <input
                type="text"
                placeholder="100006"
                className="w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary font-mono"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <button
              type="submit"
              className="bg-primary hover:bg-primary-hover text-white px-5 py-2 rounded-md text-sm font-normal uppercase tracking-wide transition-colors shadow-sm"
            >
              Save Changes
            </button>
            <button
              type="reset"
              className="bg-secondary/10 hover:bg-secondary/20 text-foreground px-5 py-2 rounded-md text-sm font-normal uppercase tracking-wide transition-colors border border-border"
            >
              Discard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
