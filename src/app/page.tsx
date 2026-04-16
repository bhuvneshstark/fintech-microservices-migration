"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, Users, ArrowUpRight, ArrowDownRight, CreditCard,
  Server, TrendingUp, RefreshCw, Shield, Database, Zap,
  ChevronRight, Filter, Download, AlertCircle, CheckCircle2,
  XCircle, Clock, IndianRupee, Wallet, ArrowRightLeft,
  BarChart3, PieChart, LineChart, MoreHorizontal, Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  LineChart as RechartsLine, Line, BarChart, Bar, PieChart as RechartsPie, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  formatCurrency, formatDate, getInitials, getStatusColor,
  getTransactionTypeColor, getPaymentMethodIcon,
} from "@/lib/utils";

// ─── Types ────────────────────────────────────────
interface DashboardStats {
  totalUsers: number; activeUsers: number;
  totalTransactions: number; totalPayments: number;
  totalRevenue: number; activeServices: number; totalServices: number;
}

interface Transaction {
  id: string; userId: string; type: string; amount: number;
  currency: string; status: string;
  from: { bank: string; account: string };
  to: { bank: string; account: string };
  description: string; referenceId: string; createdAt: string;
}

interface Payment {
  id: string; userId: string; amount: number;
  currency: string; method: string; status: string;
  stripePaymentId: string; orderId: string; createdAt: string;
}

interface User {
  id: string; name: string; email: string; phone: string;
  role: string; bank: string; accountLast4: string;
  kycVerified: boolean; status: string; createdAt: string; updatedAt: string;
}

interface ServiceInfo {
  service: string; status: string; uptime: number;
  responseTime: number; lastCheck: string;
  requestsToday: number; errorsToday: number;
}

interface AuditLog {
  id: string; service: string; action: string;
  userId: string | null; details: string; timestamp: string;
}

interface HealthStatus {
  gateway: boolean; auth: boolean; payment: boolean; transaction: boolean;
}

interface Analytics {
  revenue: { labels: string[]; data: number[] };
  transactionVolume: { labels: string[]; data: number[] };
  paymentMethods: { method: string; count: number; amount: number }[];
  transactionStatuses: { status: string; count: number }[];
  transactionTypes: { type: string; count: number; amount: number }[];
  serviceLatency: { service: string; responseTime: number }[];
}

const PIE_COLORS = ["#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#3b82f6"];

// ─── Chart Tooltips ───────────────────────────────
function CurrencyTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-border rounded-lg px-3 py-2 shadow-lg text-sm">
      <p className="text-muted-foreground">{label}</p>
      <p className="font-semibold text-foreground">{formatCurrency(payload[0].value)}</p>
    </div>
  );
}

function CountTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-border rounded-lg px-3 py-2 shadow-lg text-sm">
      <p className="text-muted-foreground">{label}</p>
      <p className="font-semibold text-foreground">{payload[0].value}</p>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────
export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [services, setServices] = useState<ServiceInfo[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [recentActivity, setRecentActivity] = useState<AuditLog[]>([]);
  const [txPage, setTxPage] = useState(1);
  const [txFilter, setTxFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // ─── Seed & Fetch ───────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      await fetch("/api/seed", { method: "POST" });

      const [healthRes, dashRes, txnRes, payRes, userRes, svcRes, logRes, analyticsRes] = await Promise.all([
        fetch("/api/health"),
        fetch("/api/dashboard"),
        fetch("/api/transactions?limit=50"),
        fetch("/api/payments?limit=50"),
        fetch("/api/users?limit=20"),
        fetch("/api/services"),
        fetch("/api/services/logs?limit=50"),
        fetch("/api/analytics"),
      ]);

      const healthData = await healthRes.json();
      const dashData = await dashRes.json();
      const txnData = await txnRes.json();
      const payData = await payRes.json();
      const userData = await userRes.json();
      const svcData = await svcRes.json();
      const logData = await logRes.json();
      const analyticsData = await analyticsRes.json();

      if (healthData.success !== false) setHealth(healthData);
      if (dashData.success) {
        setStats(dashData.stats);
        setRecentActivity(dashData.recentActivity || []);
      }
      if (txnData.success) setTransactions(txnData.items || []);
      if (payData.success) setPayments(payData.items || []);
      if (userData.success) setUsers(userData.items || []);
      if (svcData.success) setServices(svcData.services || []);
      if (logData.success) setLogs(logData.logs || []);
      if (analyticsData.success) setAnalytics(analyticsData);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ─── Filter Transactions ────────────────────
  const filteredTransactions = txFilter === "all"
    ? transactions
    : transactions.filter((t) => t.status === txFilter);

  const filteredUsers = searchQuery
    ? users.filter((u) => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase()))
    : users;

  // ─── Loading Skeleton ────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
        <div className="mb-6 space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ─── Header ─── */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">FineTech Dashboard</h1>
                <p className="text-xs text-muted-foreground hidden sm:block">Microservice Architecture Monitor</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Service Health Badges */}
              <div className="hidden md:flex items-center gap-1.5">
                {health && (
                  <>
                    <Badge variant="outline" className={health.gateway ? "border-emerald-500 text-emerald-600" : "border-red-500 text-red-600"}>
                      <div className={`h-1.5 w-1.5 rounded-full mr-1.5 ${health.gateway ? "bg-emerald-500" : "bg-red-500"}`} />
                      Gateway
                    </Badge>
                    <Badge variant="outline" className={health.auth ? "border-emerald-500 text-emerald-600" : "border-red-500 text-red-600"}>
                      <div className={`h-1.5 w-1.5 rounded-full mr-1.5 ${health.auth ? "bg-emerald-500" : "bg-red-500"}`} />
                      Auth
                    </Badge>
                    <Badge variant="outline" className={health.payment ? "border-emerald-500 text-emerald-600" : "border-red-500 text-red-600"}>
                      <div className={`h-1.5 w-1.5 rounded-full mr-1.5 ${health.payment ? "bg-emerald-500" : "bg-red-500"}`} />
                      Payment
                    </Badge>
                    <Badge variant="outline" className={health.transaction ? "border-emerald-500 text-emerald-600" : "border-red-500 text-red-600"}>
                      <div className={`h-1.5 w-1.5 rounded-full mr-1.5 ${health.transaction ? "bg-emerald-500" : "bg-red-500"}`} />
                      Txn
                    </Badge>
                  </>
                )}
              </div>
              <Button variant="ghost" size="icon" onClick={fetchData} className="h-9 w-9">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <main className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 bg-muted/60 p-1 h-auto flex-wrap">
            <TabsTrigger value="overview" className="gap-1.5 text-sm">
              <BarChart3 className="h-3.5 w-3.5" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="transactions" className="gap-1.5 text-sm">
              <ArrowRightLeft className="h-3.5 w-3.5" />
              Transactions
            </TabsTrigger>
            <TabsTrigger value="payments" className="gap-1.5 text-sm">
              <CreditCard className="h-3.5 w-3.5" />
              Payments
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-1.5 text-sm">
              <Users className="h-3.5 w-3.5" />
              Users
            </TabsTrigger>
            <TabsTrigger value="services" className="gap-1.5 text-sm">
              <Server className="h-3.5 w-3.5" />
              Services
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-1.5 text-sm">
              <LineChart className="h-3.5 w-3.5" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* ═══════════ OVERVIEW TAB ═══════════ */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Users"
                value={stats?.totalUsers || 0}
                subtitle={`${stats?.activeUsers || 0} active`}
                icon={Users}
                iconColor="text-blue-600"
                iconBg="bg-blue-100"
                trend="+12%"
              />
              <StatCard
                title="Total Revenue"
                value={formatCurrency(stats?.totalRevenue || 0)}
                subtitle={`${stats?.totalTransactions || 0} transactions`}
                icon={IndianRupee}
                iconColor="text-emerald-600"
                iconBg="bg-emerald-100"
                trend="+8.5%"
              />
              <StatCard
                title="Total Payments"
                value={stats?.totalPayments || 0}
                subtitle="All payment methods"
                icon={CreditCard}
                iconColor="text-purple-600"
                iconBg="bg-purple-100"
                trend="+15%"
              />
              <StatCard
                title="Active Services"
                value={`${stats?.activeServices || 0}/${stats?.totalServices || 4}`}
                subtitle="All systems operational"
                icon={Server}
                iconColor="text-amber-600"
                iconBg="bg-amber-100"
                trend="99.8%"
              />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Revenue Chart */}
              <Card className="lg:col-span-2">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">Revenue Overview</CardTitle>
                  <CardDescription>Transaction revenue over the last 30 days</CardDescription>
                </CardHeader>
                <CardContent>
                  {analytics?.revenue && (
                    <ResponsiveContainer width="100%" height={280}>
                      <RechartsLine data={analytics.revenue.labels.map((label, i) => ({ label, value: analytics.revenue.data[i] }))}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} className="text-muted-foreground" interval={4} />
                        <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
                        <Tooltip content={<CurrencyTooltip />} />
                        <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} dot={false} />
                      </RechartsLine>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              {/* Transaction Status Pie */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">Transaction Status</CardTitle>
                  <CardDescription>Breakdown by status</CardDescription>
                </CardHeader>
                <CardContent>
                  {analytics?.transactionStatuses && (
                    <ResponsiveContainer width="100%" height={200}>
                      <RechartsPie>
                        <Pie
                          data={analytics.transactionStatuses}
                          dataKey="count"
                          nameKey="status"
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={3}
                        >
                          {analytics.transactionStatuses.map((_, index) => (
                            <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                      </RechartsPie>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Services + Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Service Health */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-semibold">Service Health</CardTitle>
                    <Badge variant="outline" className="text-xs">
                      <Zap className="h-3 w-3 mr-1 text-emerald-500" />
                      Live
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {services.map((svc) => (
                      <div key={svc.service} className="flex items-center justify-between p-3 rounded-lg border border-border/50">
                        <div className="flex items-center gap-3">
                          <div className={`h-2.5 w-2.5 rounded-full ${svc.status === "healthy" ? "bg-emerald-500" : "bg-amber-500"}`} />
                          <div>
                            <p className="text-sm font-medium capitalize">{svc.service.replace("-", " ")}</p>
                            <p className="text-xs text-muted-foreground">{svc.requestsToday} requests today</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-emerald-600">{svc.uptime}%</p>
                          <p className="text-xs text-muted-foreground">{svc.responseTime}ms</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
                  <CardDescription>Latest system events</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[320px]">
                    <div className="space-y-2">
                      {recentActivity.map((log) => (
                        <div key={log.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted shrink-0 mt-0.5">
                            <Activity className="h-3.5 w-3.5 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{log.action.replace(/\./g, " → ")}</p>
                            <p className="text-xs text-muted-foreground">{log.service} • {formatDate(log.timestamp)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ═══════════ TRANSACTIONS TAB ═══════════ */}
          <TabsContent value="transactions" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Transactions</h2>
                <p className="text-sm text-muted-foreground">Monitor all financial transactions</p>
              </div>
              <div className="flex items-center gap-2">
                <Select value={txFilter} onValueChange={setTxFilter}>
                  <SelectTrigger className="w-[140px] h-9 text-sm">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={fetchData}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </Button>
              </div>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/60 bg-muted/30">
                        <th className="text-left font-medium text-muted-foreground p-3">Reference</th>
                        <th className="text-left font-medium text-muted-foreground p-3">Description</th>
                        <th className="text-left font-medium text-muted-foreground p-3 hidden sm:table-cell">Type</th>
                        <th className="text-right font-medium text-muted-foreground p-3">Amount</th>
                        <th className="text-left font-medium text-muted-foreground p-3 hidden md:table-cell">From → To</th>
                        <th className="text-center font-medium text-muted-foreground p-3">Status</th>
                        <th className="text-left font-medium text-muted-foreground p-3 hidden lg:table-cell">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTransactions.slice(0, 20).map((txn) => (
                        <tr key={txn.id} className="border-b border-border/30 hover:bg-muted/30 transition-colors">
                          <td className="p-3">
                            <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{txn.referenceId.slice(0, 12)}</code>
                          </td>
                          <td className="p-3 max-w-[200px] truncate">
                            <span className="text-sm">{txn.description}</span>
                          </td>
                          <td className="p-3 hidden sm:table-cell">
                            <Badge variant="outline" className={`text-xs ${getTransactionTypeColor(txn.type)}`}>
                              {txn.type}
                            </Badge>
                          </td>
                          <td className="p-3 text-right font-semibold">{formatCurrency(txn.amount)}</td>
                          <td className="p-3 hidden md:table-cell">
                            <span className="text-xs text-muted-foreground">
                              {txn.from.bank} → {txn.to.bank}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <Badge variant="outline" className={`text-xs ${getStatusColor(txn.status)}`}>
                              {txn.status}
                            </Badge>
                          </td>
                          <td className="p-3 hidden lg:table-cell">
                            <span className="text-xs text-muted-foreground">{formatDate(txn.createdAt)}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══════════ PAYMENTS TAB ═══════════ */}
          <TabsContent value="payments" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Payments</h2>
                <p className="text-sm text-muted-foreground">Payment processing and tracking</p>
              </div>
              <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={fetchData}>
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </Button>
            </div>

            {/* Payment Methods Summary */}
            {analytics?.paymentMethods && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {analytics.paymentMethods.map((pm) => (
                  <Card key={pm.method}>
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className="text-2xl">{getPaymentMethodIcon(pm.method)}</div>
                      <div>
                        <p className="text-sm font-medium capitalize">{pm.method}</p>
                        <p className="text-xs text-muted-foreground">{pm.count} payments</p>
                        <p className="text-sm font-semibold text-emerald-600">{formatCurrency(pm.amount)}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/60 bg-muted/30">
                        <th className="text-left font-medium text-muted-foreground p-3">Order ID</th>
                        <th className="text-left font-medium text-muted-foreground p-3">Method</th>
                        <th className="text-right font-medium text-muted-foreground p-3">Amount</th>
                        <th className="text-center font-medium text-muted-foreground p-3">Status</th>
                        <th className="text-left font-medium text-muted-foreground p-3 hidden sm:table-cell">Stripe ID</th>
                        <th className="text-left font-medium text-muted-foreground p-3 hidden md:table-cell">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((pay) => (
                        <tr key={pay.id} className="border-b border-border/30 hover:bg-muted/30 transition-colors">
                          <td className="p-3">
                            <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{pay.orderId.slice(0, 12)}</code>
                          </td>
                          <td className="p-3">
                            <span className="flex items-center gap-1.5 text-sm">
                              <span>{getPaymentMethodIcon(pay.method)}</span>
                              <span className="capitalize">{pay.method}</span>
                            </span>
                          </td>
                          <td className="p-3 text-right font-semibold">{formatCurrency(pay.amount)}</td>
                          <td className="p-3 text-center">
                            <Badge variant="outline" className={`text-xs ${getStatusColor(pay.status)}`}>
                              {pay.status}
                            </Badge>
                          </td>
                          <td className="p-3 hidden sm:table-cell">
                            <code className="text-xs text-muted-foreground font-mono">{pay.stripePaymentId.slice(0, 16)}</code>
                          </td>
                          <td className="p-3 hidden md:table-cell">
                            <span className="text-xs text-muted-foreground">{formatDate(pay.createdAt)}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══════════ USERS TAB ═══════════ */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Users</h2>
                <p className="text-sm text-muted-foreground">{users.length} registered users</p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredUsers.map((user) => (
                <Card key={user.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-emerald-100 text-emerald-700 text-sm font-semibold">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold truncate">{user.name}</p>
                          <Badge variant="outline" className={`text-xs shrink-0 ${getStatusColor(user.status)}`}>
                            {user.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Shield className="h-3 w-3" />
                            {user.role}
                          </span>
                          <span className="flex items-center gap-1">
                            <Database className="h-3 w-3" />
                            {user.bank}
                          </span>
                          <span>****{user.accountLast4}</span>
                        </div>
                        <div className="flex items-center gap-1 mt-1.5">
                          {user.kycVerified ? (
                            <span className="flex items-center gap-1 text-xs text-emerald-600">
                              <CheckCircle2 className="h-3 w-3" /> KYC Verified
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs text-amber-600">
                              <AlertCircle className="h-3 w-3" /> KYC Pending
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ═══════════ SERVICES TAB ═══════════ */}
          <TabsContent value="services" className="space-y-4">
            <div>
              <h2 className="text-xl font-bold">Microservices</h2>
              <p className="text-sm text-muted-foreground">Monitor service health, metrics, and logs</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Service Details */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Service Status</h3>
                {services.map((svc) => (
                  <Card key={svc.service}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Server className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold capitalize">{svc.service.replace("-", " ")}</span>
                        </div>
                        <Badge className={getStatusColor(svc.status)}>
                          {svc.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-muted-foreground">Uptime</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Progress value={svc.uptime} className="h-1.5 flex-1" />
                            <span className="font-medium text-xs">{svc.uptime}%</span>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Response Time</p>
                          <p className="font-medium mt-1">{svc.responseTime}ms</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Requests Today</p>
                          <p className="font-medium mt-1">{svc.requestsToday.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Errors Today</p>
                          <p className="font-medium mt-1 text-red-600">{svc.errorsToday}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Audit Logs */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Audit Logs</h3>
                <Card>
                  <CardContent className="p-0">
                    <ScrollArea className="h-[500px]">
                      <div className="divide-y divide-border/50">
                        {logs.map((log) => (
                          <div key={log.id} className="p-3 hover:bg-muted/30 transition-colors">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-medium truncate">
                                {log.action.replace(/\./g, " → ")}
                              </span>
                              <Badge variant="outline" className="text-xs shrink-0 capitalize">
                                {log.service.replace("-", " ")}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {log.details} • {formatDate(log.timestamp)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* ═══════════ ANALYTICS TAB ═══════════ */}
          <TabsContent value="analytics" className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">Analytics</h2>
              <p className="text-sm text-muted-foreground">Detailed charts and metrics</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Chart */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">Revenue Trend (30 Days)</CardTitle>
                </CardHeader>
                <CardContent>
                  {analytics?.revenue && (
                    <ResponsiveContainer width="100%" height={280}>
                      <RechartsLine data={analytics.revenue.labels.map((label, i) => ({ label, value: analytics.revenue.data[i] }))}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={4} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
                        <Tooltip content={<CurrencyTooltip />} />
                        <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} dot={false} />
                      </RechartsLine>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              {/* Transaction Volume */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">Transaction Volume</CardTitle>
                </CardHeader>
                <CardContent>
                  {analytics?.transactionVolume && (
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={analytics.transactionVolume.labels.map((label, i) => ({ label, count: analytics.transactionVolume.data[i] }))}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={4} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip content={<CountTooltip />} />
                        <Bar dataKey="count" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              {/* Payment Methods Pie */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">Payment Methods</CardTitle>
                </CardHeader>
                <CardContent>
                  {analytics?.paymentMethods && (
                    <ResponsiveContainer width="100%" height={280}>
                      <RechartsPie>
                        <Pie
                          data={analytics.paymentMethods}
                          dataKey="count"
                          nameKey="method"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={90}
                          paddingAngle={3}
                          label={({ method, percent }) => `${method} ${(percent * 100).toFixed(0)}%`}
                        >
                          {analytics.paymentMethods.map((_, index) => (
                            <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RechartsPie>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              {/* Transaction Types */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">Transaction by Type</CardTitle>
                </CardHeader>
                <CardContent>
                  {analytics?.transactionTypes && (
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={analytics.transactionTypes} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis type="number" tick={{ fontSize: 11 }} />
                        <YAxis type="category" dataKey="type" tick={{ fontSize: 11 }} width={80} />
                        <Tooltip content={<CountTooltip />} />
                        <Bar dataKey="count" fill="#f59e0b" radius={[0, 2, 2, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              {/* Service Latency */}
              <Card className="lg:col-span-2">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">Service Latency (ms)</CardTitle>
                  <CardDescription>Average response time per microservice</CardDescription>
                </CardHeader>
                <CardContent>
                  {analytics?.serviceLatency && (
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={analytics.serviceLatency}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="service" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} unit="ms" />
                        <Tooltip />
                        <Bar dataKey="responseTime" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// ─── Stat Card Component ──────────────────────────
function StatCard({
  title, value, subtitle, icon: Icon, iconColor, iconBg, trend,
}: {
  title: string; value: string | number; subtitle: string;
  icon: React.ElementType; iconColor: string; iconBg: string; trend: string;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{title}</p>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            </div>
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBg}`}>
              <Icon className={`h-5 w-5 ${iconColor}`} />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-emerald-500" />
            <span className="text-xs font-medium text-emerald-600">{trend}</span>
            <span className="text-xs text-muted-foreground">vs last month</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
