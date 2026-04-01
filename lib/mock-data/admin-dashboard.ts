// Mock data for the Super Admin Dashboard

export const adminStats = {
  totalCompanies: 45,
  totalOrders: 137,
  totalPlans: 8,
  totalAmount: 350900,
  activeCompanies: 32,
  cancelledCompanies: 13,
};

export const resourceUtilization = {
  cpu: {
    percentage: 0.00,
    coreLoad: "0.00%",
  },
  memory: {
    percentage: 17.65,
    used: "5.53 GB",
    total: "31.34 GB",
  },
  disk: {
    percentage: 0.81,
    used: "16.53 GB",
    total: "2 TB",
  },
};

export const recentOrdersTimeline = [
  { day: "Mon", value: 1.0 },
  { day: "Tue", value: 0.8 },
  { day: "Wed", value: 3.0 },
  { day: "Thu", value: 0.2 },
  { day: "Fri", value: 0.6 },
  { day: "Sat", value: 0.0 },
  { day: "Sun", value: 2.0 },
  { day: "Mon", value: 1.2 },
  { day: "Tue", value: 0.5 },
];

export const topCompanies = [
  { id: 1, name: "Streamline ISP Ltd", status: "Active", mrr: 125000, users: 450, growth: "+15%", email: "admin@streamline.com", phone: "+254 712 345 678", location: "Nairobi, KE", ownerFullname: "Dennis M.", plan: "Enterprise", planColor: "emerald", expiryDate: "2024-12-31" },
  { id: 2, name: "Nexus Networks", status: "Active", mrr: 89000, users: 320, growth: "+8%", email: "hello@nexus.net", phone: "+254 722 111 222", location: "Mombasa, KE", ownerFullname: "Sarah W.", plan: "Pro", planColor: "blue", expiryDate: "2024-10-15" },
  { id: 3, name: "DataFlow Communications", status: "Active", mrr: 65000, users: 210, growth: "+12%", email: "info@dataflow.co.ke", phone: "+254 733 444 555", location: "Nakuru, KE", ownerFullname: "James K.", plan: "Pro", planColor: "blue", expiryDate: "2024-09-20" },
  { id: 4, name: "Velocity Fiber", status: "Suspended", mrr: 45000, users: 180, growth: "-2%", email: "support@velocity.com", phone: "+254 744 888 999", location: "Kisumu, KE", ownerFullname: "Alex O.", plan: "Starter", planColor: "purple", expiryDate: "2024-06-01" },
  { id: 5, name: "Crystal Clear ISP", status: "Active", mrr: 26900, users: 95, growth: "+5%", email: "billing@crystal.co.ke", phone: "+254 755 222 333", location: "Eldoret, KE", ownerFullname: "Mary N.", plan: "Starter", planColor: "purple", expiryDate: "2024-11-11" },
];

export const revenueByPlan = [
  { name: "Enterprise", value: 210540, color: "#6366f1" },
  { name: "Pro", value: 95360, color: "#0ea5e9" },
  { name: "Starter", value: 45000, color: "#8b5cf6" },
];

export const adminPlans = [
  { id: 1, name: "Free Plan", price: 0, duration: "Lifetime", customers: 5, bg: "bg-indigo-500/20", color: "text-indigo-400" },
  { id: 2, name: "Starter", price: 1500, duration: "Per Month", customers: 100, bg: "bg-blue-500/20", color: "text-blue-400" },
  { id: 3, name: "Standard", price: 3900, duration: "Per Month", customers: 300, bg: "bg-purple-500/20", color: "text-purple-400" },
  { id: 4, name: "Gold", price: 5500, duration: "Per Month", customers: 500, bg: "bg-amber-500/20", color: "text-amber-400" },
  { id: 5, name: "UNLIMITED", price: 10000, duration: "Per Month", customers: -1, bg: "bg-emerald-500/20", color: "text-emerald-400" },
  { id: 6, name: "Annual unlimited", price: 100000, duration: "Per Year", customers: 10000, bg: "bg-rose-500/20", color: "text-rose-400" },
  { id: 7, name: "150", price: 2250, duration: "Per Month", customers: 150, bg: "bg-cyan-500/20", color: "text-cyan-400" },
  { id: 8, name: "200", price: 3000, duration: "Per Month", customers: 200, bg: "bg-pink-500/20", color: "text-pink-400", hotspot: true, pppoe: true, stkPushHotspot: true, stkPushPppoe: true, multipleGateways: true },
];

export const adminOrders = [
  { id: "RN02133682", companyName: "SOKONET", planName: "Starter", price: 1500, status: "Success", paymentType: "Manually", date: "01 Apr 2026", coupon: "-", invoice: "Manual plan upgrade" },
  { id: "RN94660305", companyName: "IMARA NETWORKS", planName: "Starter", price: 1500, status: "Success", paymentType: "Manually", date: "30 Mar 2026", coupon: "-", invoice: "Manual plan upgrade" },
  { id: "RN58630607", companyName: "IMARA NETWORKS", planName: "Starter", price: 1500, status: "Success", paymentType: "Manually", date: "30 Mar 2026", coupon: "-", invoice: "Manual plan upgrade" },
  { id: "RN82414024", companyName: "Signal Flow", planName: "Starter", price: 1500, status: "Pending", paymentType: "Mpesa", date: "29 Mar 2026", coupon: "-", invoice: "System renewal generation" },
  { id: "RN33051316", companyName: "VOLTA FIBER", planName: "200", price: 3000, status: "Success", paymentType: "Manually", date: "24 Mar 2026", coupon: "-", invoice: "Manual plan upgrade" },
  { id: "RN54414503", companyName: "FLENCHER INTERNET", planName: "Starter", price: 1500, status: "Failed", paymentType: "Card", date: "21 Mar 2026", coupon: "-", invoice: "Stripe recurring declined" },
  { id: "RN11704452", companyName: "White Spot connect", planName: "Starter", price: 1500, status: "Success", paymentType: "Manually", date: "19 Mar 2026", coupon: "-", invoice: "Manual plan upgrade" },
  { id: "NP38278500", companyName: "Aydentech Hotspot", planName: "Starter", price: 1500, status: "Success", paymentType: "Manually", date: "18 Mar 2026", coupon: "-", invoice: "Manual plan upgrade" },
  { id: "NP25820486", companyName: "Miale", planName: "Starter", price: 1500, status: "Success", paymentType: "Manually", date: "12 Mar 2026", coupon: "-", invoice: "Manual plan upgrade" },
  { id: "NP88964842", companyName: "Wavecore", planName: "Starter", price: 1500, status: "Success", paymentType: "Manually", date: "11 Mar 2026", coupon: "-", invoice: "Manual plan upgrade" },
  { id: "NP12344842", companyName: "FutureNet", planName: "Gold", price: 5500, status: "Success", paymentType: "Mpesa", date: "05 Mar 2026", coupon: "WELCOME_50", invoice: "Registration tier assignment" },
];
