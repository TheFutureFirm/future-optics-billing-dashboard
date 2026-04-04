"use client";

import React from "react";
import {
  IconChevronDown,
  IconDownload,
  IconEye,
  IconDotsVertical,
  IconCheck,
  IconClock,
  IconAlertCircle,
} from "@tabler/icons-react";

export default function BillingHistory() {
  const history = [
    {
      id: "#4987",
      status: "Paid",
      client: "Galen Slone",
      total: "$3428",
      issuedDate: "09 Nov 2021",
      icon: <IconCheck className="w-4 h-4 text-success" />,
    },
    {
      id: "#4986",
      status: "Sent",
      client: "Richie Hall Woods",
      total: "$2872",
      issuedDate: "25 Oct 2021",
      icon: <IconClock className="w-4 h-4 text-info" />,
    },
    {
      id: "#4985",
      status: "Draft",
      client: "Hall Richie Woods",
      total: "$2411",
      issuedDate: "12 Oct 2021",
      icon: <IconClock className="w-4 h-4 opacity-50" />,
    },
    {
      id: "#4984",
      status: "Past Due",
      client: "Geneva Gentry",
      total: "$3058",
      issuedDate: "05 Oct 2021",
      icon: <IconAlertCircle className="w-4 h-4 text-error" />,
    },
    {
      id: "#4983",
      status: "Paid",
      client: "Jordan Nicolette",
      total: "$2043",
      issuedDate: "22 Sep 2021",
      icon: <IconCheck className="w-4 h-4 text-success" />,
    },
  ];

  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden shadow-sm">
      <div className="p-6 border-b border-border flex justify-between items-center">
        <h2 className="text-xl font-medium">Billing History</h2>
        <div className="flex gap-2">
          <select className="bg-transparent border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary appearance-none pr-8 bg-size-[1.25rem_1.25rem] bg-position-[right_0.5rem_center] bg-no-repeat bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')]">
            <option>Select Status</option>
            <option>Paid</option>
            <option>Sent</option>
            <option>Draft</option>
            <option>Past Due</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-zinc-50 dark:bg-white/5 border-b border-border">
              <th className="px-6 py-3 text-xs font-semibold uppercase opacity-60">
                ID
              </th>
              <th className="px-6 py-3 text-xs font-semibold uppercase opacity-60">
                Status
              </th>
              <th className="px-6 py-3 text-xs font-semibold uppercase opacity-60">
                Client
              </th>
              <th className="px-6 py-3 text-xs font-semibold uppercase opacity-60 text-right">
                Total
              </th>
              <th className="px-6 py-3 text-xs font-semibold uppercase opacity-60">
                Issued Date
              </th>
              <th className="px-6 py-3 text-xs font-semibold uppercase opacity-60 text-center">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {history.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors"
              >
                <td className="px-6 py-4 text-sm font-medium text-primary cursor-pointer hover:underline font-mono">
                  {row.id}
                </td>
                <td className="px-6 py-4">
                  <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                    {row.icon}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">{row.client}</td>
                <td className="px-6 py-4 text-sm text-right font-mono font-medium">
                  {row.total}
                </td>
                <td className="px-6 py-4 text-sm opacity-70">
                  <span className="font-mono">{row.issuedDate}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      className="p-1.5 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-colors"
                      title="Download"
                    >
                      <IconDownload className="w-4 h-4 opacity-70" />
                    </button>
                    <button
                      className="p-1.5 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-colors"
                      title="View"
                    >
                      <IconEye className="w-4 h-4 opacity-70" />
                    </button>
                    <button
                      className="p-1.5 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-colors"
                      title="More"
                    >
                      <IconDotsVertical className="w-4 h-4 opacity-70" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-4 border-t border-border flex justify-between items-center text-sm opacity-60">
        <p>Showing <span className="font-mono">1</span> to <span className="font-mono">5</span> of <span className="font-mono">50</span> entries</p>
        <div className="flex gap-1">
          <button className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded border border-border hover:bg-zinc-200 transition-colors">
            Previous
          </button>
          <button className="px-3 py-1 bg-primary text-white rounded shadow-sm">
            1
          </button>
          <button className="px-3 py-1 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-colors">
            2
          </button>
          <button className="px-3 py-1 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-colors">
            3
          </button>
          <button className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded border border-border hover:bg-zinc-200 transition-colors">
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
