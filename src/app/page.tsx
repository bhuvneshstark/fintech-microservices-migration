"use client";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, Users, CreditCard, Server, TrendingUp, RefreshCw, Zap, ChevronRight,
  BarChart3, PieChart, LineChart, Search, Send, QrCode, HandCoins, ArrowUpLeft, ArrowDownLeft,
  ArrowRightLeft, Loader2, IndianRupee, Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  LineChart as RL, Line, BarChart as RB, Bar, PieChart as RP, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  formatCurrency, formatDate, getInitials, getStatusColor,
  getTransactionTypeColor, getPaymentMethodIcon,
} from "@/lib/utils";

/* ── Types ── */
interface Stats { totalUsers: number; activeUsers: number; totalTransactions: number; totalPayments: number; totalRevenue: number; activeServices: number; totalServices: number; }
interface Txn { id: string; userId: string; type: string; amount: number; currency: string; status: string; from: { bank: string; account: string }; to: { bank: string; account: string }; description: string; referenceId: string; createdAt: string; }
interface Pay { id: string; userId: string; amount: number; currency: string; method: string; status: string; stripePaymentId: string; orderId: string; createdAt: string; }
interface Usr { id: string; name: string; email: string; phone: string; role: string; bank: string; accountLast4: string; kycVerified: boolean; status: string; createdAt: string; updatedAt: string; walletBalance?: number; }
interface Svc { service: string; status: string; uptime: number; responseTime: number; lastCheck: string; requestsToday: number; errorsToday: number; }
interface Log { id: string; service: string; action: string; userId: string | null; details: string; timestamp: string; }
interface Health { gateway: boolean; auth: boolean; payment: boolean; transaction: boolean; }
interface Analytics { revenue: { labels: string[]; data: number[] }; transactionVolume: { labels: string[]; data: number[] }; paymentMethods: { method: string; count: number; amount: number }[]; transactionStatuses: { status: string; count: number }[]; transactionTypes: { type: string; count: number; amount: number }[]; serviceLatency: { service: string; responseTime: number }[]; }
interface WAct { id: string; type: "credit" | "debit"; amount: number; description: string; method: string; createdAt: string; balance: number; }

const COLORS = ["#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#3b82f6"];
const QUICK_AMOUNTS = [500, 1000, 5000, 10000, 25000];

/* ── Small Helpers ── */
function TTip({ active, payload, label, fmt }: { active?: boolean; payload?: Array<{ value: number }>; label?: string; fmt?: "c" | "n" }) {
  if (!active || !payload?.length) return null;
  return <div className="bg-popover border border-border rounded-lg px-3 py-2 shadow-lg text-sm">
    <p className="text-muted-foreground">{label}</p>
    <p className="font-semibold">{fmt === "c" ? formatCurrency(payload[0].value) : payload[0].value}</p>
  </div>;
}

function StatCard({ title, value, sub, icon: I, ic, ib, trend }: { title: string; value: string | number; sub: string; icon: React.ElementType; ic: string; ib: string; trend: string }) {
  return <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
    <Card className="hover:shadow-md transition-shadow"><CardContent className="p-4">
      <div className="flex items-start justify-between"><div className="space-y-1">
        <p className="text-sm text-muted-foreground">{title}</p><p className="text-2xl font-bold">{value}</p><p className="text-xs text-muted-foreground">{sub}</p>
      </div><div className={`flex h-10 w-10 items-center justify-center rounded-lg ${ib}`}><I className={`h-5 w-5 ${ic}`} /></div></div>
      <div className="mt-3 flex items-center gap-1"><TrendingUp className="h-3 w-3 text-emerald-500" /><span className="text-xs font-medium text-emerald-600">{trend}</span><span className="text-xs text-muted-foreground">vs last month</span></div>
    </CardContent></Card></motion.div>;
}

function HealthBadge({ label, ok }: { label: string; ok: boolean }) {
  return <Badge variant="outline" className={ok ? "border-emerald-500 text-emerald-600" : "border-red-500 text-red-600"}>
    <div className={`h-1.5 w-1.5 rounded-full mr-1.5 ${ok ? "bg-emerald-500" : "bg-red-500"}`} />{label}
  </Badge>;
}

/* ── Main Dashboard ── */
export default function Dashboard() {
  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [health, setHealth] = useState<Health | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [txns, setTxns] = useState<Txn[]>([]);
  const [pays, setPays] = useState<Pay[]>([]);
  const [users, setUsers] = useState<Usr[]>([]);
  const [svcs, setSvcs] = useState<Svc[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [recentAct, setRecentAct] = useState<Log[]>([]);
  const [txFilter, setTxFilter] = useState("all");
  const [searchQ, setSearchQ] = useState("");

  // Wallet state
  const [wallet, setWallet] = useState<{ balance: number; userId: string; name: string } | null>(null);
  const [wAct, setWAct] = useState<WAct[]>([]);
  const [pending, setPending] = useState<{ id: string; fromUserId: string; toUserId: string; amount: number; description: string; status: string; createdAt: string }[]>([]);
  const [sendOpen, setSendOpen] = useState(false);
  const [reqOpen, setReqOpen] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [sendForm, setSendForm] = useState({ toUserId: "", amount: "", method: "upi", description: "" });
  const [reqForm, setReqForm] = useState({ fromUserId: "", amount: "", description: "" });
  const [sending, setSending] = useState(false);

  const admin = () => users.find(u => u.role === "admin") || users[0];

  /* ── Fetch All Data ── */
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      await fetch("/api/seed", { method: "POST" });
      const [hR, dR, tR, pR, uR, sR, lR, aR] = await Promise.all([
        fetch("/api/health"), fetch("/api/dashboard"), fetch("/api/transactions?limit=50"),
        fetch("/api/payments?limit=50"), fetch("/api/users?limit=20"), fetch("/api/services"),
        fetch("/api/services/logs?limit=50"), fetch("/api/analytics"),
      ]);
      const [h, d, t, p, u, s, l, a] = await Promise.all([hR.json(), dR.json(), tR.json(), pR.json(), uR.json(), sR.json(), lR.json(), aR.json()]);
      if (h.success !== false) setHealth(h);
      if (d.success) { setStats(d.stats); setRecentAct(d.recentActivity || []); if (d.currentWallet) setWallet(d.currentWallet); setWAct(d.recentWalletActivity || []); }
      if (t.success) setTxns(t.items || []);
      if (p.success) setPays(p.items || []);
      if (u.success) setUsers(u.items || []);
      if (s.success) setSvcs(s.services || []);
      if (l.success) setLogs(l.logs || []);
      if (a.success) setAnalytics(a);

      const adm = (u.items || []).find((x: Usr) => x.role === "admin");
      const uid = adm?.id || (u.items || [])[0]?.id;
      if (uid) {
        const wR = await fetch(`/api/transfer?userId=${uid}`);
        const wD = await wR.json();
        if (wD.success) { setWallet({ balance: wD.balance, userId: uid, name: adm?.name || "User" }); setWAct(wD.activity || []); setPending(wD.pendingRequests || []); }
      }
    } catch (e) { console.error(e); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  /* ── Handle Transfer ── */
  const handleSend = async () => {
    const uid = admin()?.id;
    if (!uid || !sendForm.toUserId || !sendForm.amount || Number(sendForm.amount) <= 0) return;
    setSending(true);
    try {
      const r = await fetch("/api/transfer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fromUserId: uid, toUserId: sendForm.toUserId, amount: Number(sendForm.amount), method: sendForm.method, description: sendForm.description || `Transfer to ${users.find(u => u.id === sendForm.toUserId)?.name}` }) });
      const d = await r.json();
      if (d.success) {
        const name = users.find(u => u.id === sendForm.toUserId)?.name || "User";
        setSuccess(`${formatCurrency(Number(sendForm.amount))} sent to ${name}. New balance: ${formatCurrency(d.senderBalance)}`);
        setSendOpen(false); setSendForm({ toUserId: "", amount: "", method: "upi", description: "" });
        fetchData(); setTimeout(() => setSuccess(null), 5000);
      } else { alert(d.error || "Transfer failed"); }
    } catch { alert("Something went wrong"); } finally { setSending(false); }
  };

  /* ── Handle Request ── */
  const handleReq = async () => {
    const uid = admin()?.id;
    if (!uid || !reqForm.fromUserId || !reqForm.amount) return;
    try {
      const r = await fetch("/api/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fromUserId: reqForm.fromUserId, toUserId: uid, amount: Number(reqForm.amount), description: reqForm.description }) });
      const d = await r.json();
      if (d.success) {
        setReqOpen(false); setReqForm({ fromUserId: "", amount: "", description: "" });
        setSuccess(`Money request of ${formatCurrency(Number(reqForm.amount))} sent!`);
        setTimeout(() => setSuccess(null), 5000); fetchData();
      } else { alert(d.error || "Request failed"); }
    } catch { /* silent */ }
  };

  const curUser = admin();
  const uid = curUser?.id || "";
  const fTxns = txFilter === "all" ? txns : txns.filter(t => t.status === txFilter);
  const fUsers = searchQ ? users.filter(u => u.name.toLowerCase().includes(searchQ.toLowerCase()) || u.email.toLowerCase().includes(searchQ.toLowerCase())) : users;
  const otherUsers = users.filter(u => u.id !== uid);

  /* ── Loading ── */
  if (loading) return <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
    <div className="mb-6 space-y-2"><Skeleton className="h-8 w-64" /><Skeleton className="h-4 w-96" /></div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8"><Skeleton className="h-72 rounded-xl" /><Skeleton className="h-72 rounded-xl lg:col-span-2" /></div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"><Skeleton className="h-80 rounded-xl" /><Skeleton className="h-80 rounded-xl" /></div>
  </div>;

  /* ── Revenue chart data ── */
  const revData = analytics?.revenue ? analytics.revenue.labels.map((l, i) => ({ label: l, value: analytics.revenue.data[i] })) : [];
  const volData = analytics?.transactionVolume ? analytics.transactionVolume.labels.map((l, i) => ({ label: l, value: analytics.transactionVolume.data[i] })) : [];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Success Banner ── */}
      <AnimatePresence>{success && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="bg-emerald-600 text-white text-center text-sm py-2 px-4 font-medium z-[60]">
        ✅ {success}
      </motion.div>}</AnimatePresence>

      {/* ── Header ── */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white"><Activity className="h-5 w-5" /></div>
              <div><h1 className="text-lg font-bold">FineTech Dashboard</h1><p className="text-xs text-muted-foreground hidden sm:block">NestJS Microservices • PostgreSQL • Docker</p></div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden md:flex items-center gap-1.5">
                {health && <><HealthBadge label="Gateway" ok={health.gateway} /><HealthBadge label="Auth" ok={health.auth} /><HealthBadge label="Payment" ok={health.payment} /><HealthBadge label="Txn" ok={health.transaction} /></>}
              </div>
              <Button variant="ghost" size="icon" onClick={fetchData} className="h-9 w-9"><RefreshCw className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-6 bg-muted/60 p-1 h-auto flex-wrap">
            {([["overview", BarChart3, "Overview"], ["transactions", ArrowRightLeft, "Transactions"], ["payments", CreditCard, "Payments"], ["users", Users, "Users"], ["services", Server, "Services"], ["analytics", LineChart, "Analytics"]] as const).map(([v, I, l]) =>
              <TabsTrigger key={v} value={v} className="gap-1.5 text-sm"><I className="h-3.5 w-3.5" />{l}</TabsTrigger>
            )}
          </TabsList>

          {/* ════ OVERVIEW ════ */}
          <TabsContent value="overview" className="space-y-6">
            {/* Wallet + Quick Send */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white border-0">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2"><Wallet className="h-5 w-5" /><span className="text-sm font-medium text-emerald-100">Wallet Balance</span></div>
                    <Badge className="bg-white/20 text-white border-white/30 text-xs">{curUser?.bank || "HDFC"}</Badge>
                  </div>
                  <p className="text-3xl sm:text-4xl font-bold mb-1">{formatCurrency(wallet?.balance || 0)}</p>
                  <p className="text-sm text-emerald-200 mb-6">****{curUser?.accountLast4 || "1234"}</p>
                  <div className="grid grid-cols-3 gap-3">
                    <Button onClick={() => setSendOpen(true)} className="bg-white text-emerald-700 hover:bg-emerald-50 font-semibold h-12 flex-col gap-1 text-xs"><Send className="h-4 w-4" />Send</Button>
                    <Button onClick={() => setReqOpen(true)} variant="secondary" className="bg-white/15 text-white hover:bg-white/25 border border-white/20 font-semibold h-12 flex-col gap-1 text-xs"><HandCoins className="h-4 w-4" />Request</Button>
                    <Button variant="secondary" className="bg-white/15 text-white hover:bg-white/25 border border-white/20 font-semibold h-12 flex-col gap-1 text-xs"><QrCode className="h-4 w-4" />Scan</Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader className="pb-3"><div className="flex items-center justify-between">
                  <div><CardTitle className="text-base font-semibold">Quick Send</CardTitle><CardDescription>Send money to contacts</CardDescription></div>
                  <Button variant="outline" size="sm" className="h-8 text-xs gap-1" onClick={() => setSendOpen(true)}>Send New <ChevronRight className="h-3 w-3" /></Button>
                </div></CardHeader>
                <CardContent>
                  <div className="flex gap-4 overflow-x-auto pb-2">
                    {otherUsers.slice(0, 6).map(u => (
                      <button key={u.id} onClick={() => { setSendForm(f => ({ ...f, toUserId: u.id })); setSendOpen(true); }} className="flex flex-col items-center gap-2 min-w-[72px] group">
                        <Avatar className="h-12 w-12 border-2 border-transparent group-hover:border-emerald-500 transition-colors"><AvatarFallback className="bg-emerald-50 text-emerald-700 font-semibold">{getInitials(u.name)}</AvatarFallback></Avatar>
                        <span className="text-xs font-medium text-center truncate max-w-[72px] group-hover:text-emerald-600">{u.name.split(" ")[0]}</span>
                      </button>
                    ))}
                  </div>
                  <Separator className="my-4" />
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold">Recent Activity</p>
                    {pending.length > 0 && <Badge variant="outline" className="text-xs text-amber-600 border-amber-300 bg-amber-50">{pending.length} pending</Badge>}
                  </div>
                  <div className="space-y-2">
                    {wAct.slice(0, 4).map(w => (
                      <div key={w.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center ${w.type === "credit" ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"}`}>
                            {w.type === "credit" ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpLeft className="h-4 w-4" />}
                          </div>
                          <div><p className="text-sm font-medium">{w.description}</p><p className="text-xs text-muted-foreground">{formatDate(w.createdAt)}</p></div>
                        </div>
                        <span className={`text-sm font-semibold ${w.type === "credit" ? "text-emerald-600" : "text-red-600"}`}>{w.type === "credit" ? "+" : "-"}{formatCurrency(w.amount)}</span>
                      </div>
                    ))}
                    {wAct.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Total Users" value={stats?.totalUsers || 0} sub={`${stats?.activeUsers || 0} active`} icon={Users} ic="text-emerald-600" ib="bg-emerald-100" trend="+12%" />
              <StatCard title="Total Revenue" value={formatCurrency(stats?.totalRevenue || 0)} sub={`${stats?.totalTransactions || 0} txns`} icon={IndianRupee} ic="text-emerald-600" ib="bg-emerald-100" trend="+8.5%" />
              <StatCard title="Total Payments" value={stats?.totalPayments || 0} sub="All methods" icon={CreditCard} ic="text-purple-600" ib="bg-purple-100" trend="+15%" />
              <StatCard title="Active Services" value={`${stats?.activeServices || 0}/${stats?.totalServices || 4}`} sub="All systems go" icon={Server} ic="text-amber-600" ib="bg-amber-100" trend="99.8%" />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2"><CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Revenue Overview</CardTitle><CardDescription>Last 30 days</CardDescription></CardHeader><CardContent>
                {revData.length > 0 && <ResponsiveContainer width="100%" height={280}><RL data={revData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" /><XAxis dataKey="label" tick={{ fontSize: 11 }} interval={4} /><YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} /><Tooltip content={<TTip fmt="c" />} />
                  <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} dot={false} />
                </RL></ResponsiveContainer>}
              </CardContent></Card>

              <Card><CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Txn Status</CardTitle><CardDescription>Breakdown by status</CardDescription></CardHeader><CardContent>
                {analytics?.transactionStatuses && <ResponsiveContainer width="100%" height={200}><RP>
                  <Pie data={analytics.transactionStatuses} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {analytics.transactionStatuses.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie><Tooltip /><Legend iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                </RP></ResponsiveContainer>}
              </CardContent></Card>
            </div>

            {/* Services + Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card><CardHeader className="pb-3"><div className="flex items-center justify-between"><CardTitle className="text-base font-semibold">Service Health</CardTitle><Badge variant="outline" className="text-xs"><Zap className="h-3 w-3 mr-1 text-emerald-500" />Live</Badge></div></CardHeader><CardContent>
                <div className="space-y-3">{svcs.map(s => (
                  <div key={s.service} className="flex items-center justify-between p-3 rounded-lg border border-border/50">
                    <div className="flex items-center gap-3"><div className={`h-2.5 w-2.5 rounded-full ${s.status === "healthy" ? "bg-emerald-500" : "bg-amber-500"}`} /><div><p className="text-sm font-medium capitalize">{s.service.replace("-", " ")}</p><p className="text-xs text-muted-foreground">{s.requestsToday} requests today</p></div></div>
                    <div className="text-right"><p className="text-sm font-semibold text-emerald-600">{s.uptime}%</p><p className="text-xs text-muted-foreground">{s.responseTime}ms</p></div>
                  </div>
                ))}</div>
              </CardContent></Card>

              <Card><CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Recent Activity</CardTitle><CardDescription>Latest system events</CardDescription></CardHeader><CardContent>
                <ScrollArea className="h-[320px]"><div className="space-y-2">{recentAct.map(l => (
                  <div key={l.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/50">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted shrink-0 mt-0.5"><Activity className="h-3.5 w-3.5 text-muted-foreground" /></div>
                    <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{l.action.replace(/\./g, " → ")}</p><p className="text-xs text-muted-foreground">{l.service} • {formatDate(l.timestamp)}</p></div>
                  </div>
                ))}</div></ScrollArea>
              </CardContent></Card>
            </div>
          </TabsContent>

          {/* ════ TRANSACTIONS ════ */}
          <TabsContent value="transactions" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div><h2 className="text-xl font-bold">Transactions</h2><p className="text-sm text-muted-foreground">Monitor all financial transactions</p></div>
              <div className="flex items-center gap-2">
                <Select value={txFilter} onValueChange={setTxFilter}><SelectTrigger className="w-[140px] h-9 text-sm"><SelectValue placeholder="Status" /></SelectTrigger><SelectContent>
                  <SelectItem value="all">All Status</SelectItem><SelectItem value="completed">Completed</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="processing">Processing</SelectItem><SelectItem value="failed">Failed</SelectItem>
                </SelectContent></Select>
                <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={fetchData}><RefreshCw className="h-3.5 w-3.5" />Refresh</Button>
              </div>
            </div>
            <Card><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full text-sm">
              <thead><tr className="border-b border-border/60 bg-muted/30">
                <th className="text-left font-medium text-muted-foreground p-3">Reference</th><th className="text-left font-medium text-muted-foreground p-3">Description</th>
                <th className="text-left font-medium text-muted-foreground p-3 hidden sm:table-cell">Type</th><th className="text-right font-medium text-muted-foreground p-3">Amount</th>
                <th className="text-left font-medium text-muted-foreground p-3 hidden md:table-cell">From → To</th><th className="text-center font-medium text-muted-foreground p-3">Status</th>
                <th className="text-left font-medium text-muted-foreground p-3 hidden lg:table-cell">Date</th>
              </tr></thead>
              <tbody>{fTxns.slice(0, 20).map(t => (
                <tr key={t.id} className="border-b border-border/30 hover:bg-muted/30">
                  <td className="p-3"><code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{t.referenceId.slice(0, 12)}</code></td>
                  <td className="p-3 max-w-[200px] truncate text-sm">{t.description}</td>
                  <td className="p-3 hidden sm:table-cell"><Badge variant="outline" className={`text-xs ${getTransactionTypeColor(t.type)}`}>{t.type}</Badge></td>
                  <td className="p-3 text-right font-semibold">{formatCurrency(t.amount)}</td>
                  <td className="p-3 hidden md:table-cell"><span className="text-xs text-muted-foreground">{t.from.bank} → {t.to.bank}</span></td>
                  <td className="p-3 text-center"><Badge variant="outline" className={`text-xs ${getStatusColor(t.status)}`}>{t.status}</Badge></td>
                  <td className="p-3 hidden lg:table-cell"><span className="text-xs text-muted-foreground">{formatDate(t.createdAt)}</span></td>
                </tr>
              ))}</tbody>
            </table></div></CardContent></Card>
          </TabsContent>

          {/* ════ PAYMENTS ════ */}
          <TabsContent value="payments" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div><h2 className="text-xl font-bold">Payments</h2><p className="text-sm text-muted-foreground">Payment processing and tracking</p></div>
              <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={fetchData}><RefreshCw className="h-3.5 w-3.5" />Refresh</Button>
            </div>
            {analytics?.paymentMethods && <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {analytics.paymentMethods.map(pm => <Card key={pm.method}><CardContent className="p-4 flex items-center gap-3">
                <div className="text-2xl">{getPaymentMethodIcon(pm.method)}</div>
                <div><p className="text-sm font-medium capitalize">{pm.method}</p><p className="text-xs text-muted-foreground">{pm.count} payments</p><p className="text-sm font-semibold text-emerald-600">{formatCurrency(pm.amount)}</p></div>
              </CardContent></Card>)}
            </div>}
            <Card><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full text-sm">
              <thead><tr className="border-b border-border/60 bg-muted/30">
                <th className="text-left font-medium text-muted-foreground p-3">Order ID</th><th className="text-left font-medium text-muted-foreground p-3">Method</th>
                <th className="text-right font-medium text-muted-foreground p-3">Amount</th><th className="text-center font-medium text-muted-foreground p-3">Status</th>
                <th className="text-left font-medium text-muted-foreground p-3 hidden sm:table-cell">Stripe ID</th><th className="text-left font-medium text-muted-foreground p-3 hidden md:table-cell">Date</th>
              </tr></thead>
              <tbody>{pays.map(p => (
                <tr key={p.id} className="border-b border-border/30 hover:bg-muted/30">
                  <td className="p-3"><code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{p.orderId.slice(0, 12)}</code></td>
                  <td className="p-3"><span className="text-sm">{getPaymentMethodIcon(p.method)} {p.method}</span></td>
                  <td className="p-3 text-right font-semibold">{formatCurrency(p.amount)}</td>
                  <td className="p-3 text-center"><Badge variant="outline" className={`text-xs ${getStatusColor(p.status)}`}>{p.status}</Badge></td>
                  <td className="p-3 hidden sm:table-cell"><code className="text-xs text-muted-foreground">{p.stripePaymentId.slice(0, 16)}</code></td>
                  <td className="p-3 hidden md:table-cell"><span className="text-xs text-muted-foreground">{formatDate(p.createdAt)}</span></td>
                </tr>
              ))}</tbody>
            </table></div></CardContent></Card>
          </TabsContent>

          {/* ════ USERS ════ */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div><h2 className="text-xl font-bold">Users</h2><p className="text-sm text-muted-foreground">{users.length} registered users</p></div>
              <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search users..." value={searchQ} onChange={e => setSearchQ(e.target.value)} className="pl-9 w-[250px] h-9 text-sm" /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {fUsers.map(u => (
                <Card key={u.id} className="hover:shadow-md transition-shadow"><CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar className="h-10 w-10"><AvatarFallback className="bg-emerald-50 text-emerald-700 font-semibold text-sm">{getInitials(u.name)}</AvatarFallback></Avatar>
                    <div className="flex-1 min-w-0"><p className="text-sm font-semibold truncate">{u.name}</p><p className="text-xs text-muted-foreground truncate">{u.email}</p></div>
                    <Badge variant="outline" className={`text-xs ${getStatusColor(u.status)}`}>{u.status}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Role:</span> <span className="capitalize font-medium">{u.role}</span></div>
                    <div><span className="text-muted-foreground">Bank:</span> <span className="font-medium">{u.bank}</span></div>
                    <div><span className="text-muted-foreground">KYC:</span> <span className={u.kycVerified ? "text-emerald-600" : "text-red-600"}>{u.kycVerified ? "Verified ✓" : "Pending"}</span></div>
                    <div><span className="text-muted-foreground">A/C:</span> <span className="font-mono">****{u.accountLast4}</span></div>
                  </div>
                  <Separator className="my-3" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Joined {formatDate(u.createdAt)}</span>
                    <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => { setSendForm(f => ({ ...f, toUserId: u.id })); setSendOpen(true); }}><Send className="h-3 w-3" />Send</Button>
                  </div>
                </CardContent></Card>
              ))}
            </div>
          </TabsContent>

          {/* ════ SERVICES ════ */}
          <TabsContent value="services" className="space-y-4">
            <div><h2 className="text-xl font-bold">Services</h2><p className="text-sm text-muted-foreground">Microservice health monitoring</p></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {svcs.map(s => (
                <Card key={s.service}><CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3"><div className={`h-3 w-3 rounded-full ${s.status === "healthy" ? "bg-emerald-500" : "bg-amber-500"}`} /><h3 className="font-semibold capitalize">{s.service.replace("-", " ")}</h3></div>
                    <Badge variant="outline" className={getStatusColor(s.status)}>{s.status}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><p className="text-xs text-muted-foreground mb-1">Uptime</p><p className="text-lg font-bold text-emerald-600">{s.uptime}%</p></div>
                    <div><p className="text-xs text-muted-foreground mb-1">Response Time</p><p className="text-lg font-bold">{s.responseTime}ms</p></div>
                    <div><p className="text-xs text-muted-foreground mb-1">Requests Today</p><p className="text-sm font-semibold">{s.requestsToday.toLocaleString()}</p></div>
                    <div><p className="text-xs text-muted-foreground mb-1">Errors Today</p><p className="text-sm font-semibold text-red-600">{s.errorsToday}</p></div>
                  </div>
                </CardContent></Card>
              ))}
            </div>
            {/* Audit Logs */}
            <Card><CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Audit Logs</CardTitle><CardDescription>System activity log</CardDescription></CardHeader><CardContent>
              <ScrollArea className="h-[300px]"><div className="space-y-2">{logs.map(l => (
                <div key={l.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/50">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted shrink-0 mt-0.5"><Activity className="h-3.5 w-3.5 text-muted-foreground" /></div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{l.action.replace(/\./g, " → ")}</p><p className="text-xs text-muted-foreground">{l.service} • {formatDate(l.timestamp)}</p></div>
                </div>
              ))}</div></ScrollArea>
            </CardContent></Card>
          </TabsContent>

          {/* ════ ANALYTICS ════ */}
          <TabsContent value="analytics" className="space-y-6">
            <div><h2 className="text-xl font-bold">Analytics</h2><p className="text-sm text-muted-foreground">Detailed metrics and insights</p></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card><CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Revenue Trend</CardTitle><CardDescription>30-day revenue</CardDescription></CardHeader><CardContent>
                {revData.length > 0 && <ResponsiveContainer width="100%" height={250}><RL data={revData}>
                  <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" tick={{ fontSize: 10 }} interval={4} /><YAxis tick={{ fontSize: 10 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} /><Tooltip content={<TTip fmt="c" />} />
                  <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} dot={false} />
                </RL></ResponsiveContainer>}
              </CardContent></Card>

              <Card><CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Transaction Volume</CardTitle><CardDescription>Daily transaction count</CardDescription></CardHeader><CardContent>
                {volData.length > 0 && <ResponsiveContainer width="100%" height={250}><RB data={volData}>
                  <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" tick={{ fontSize: 10 }} interval={4} /><YAxis tick={{ fontSize: 10 }} /><Tooltip content={<TTip fmt="n" />} />
                  <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
                </RB></ResponsiveContainer>}
              </CardContent></Card>

              <Card><CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Txn Types</CardTitle><CardDescription>By type and amount</CardDescription></CardHeader><CardContent>
                {analytics?.transactionTypes && <ResponsiveContainer width="100%" height={250}><RP>
                  <Pie data={analytics.transactionTypes} dataKey="count" nameKey="type" cx="50%" cy="50%" outerRadius={90} paddingAngle={2}>
                    {analytics.transactionTypes.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie><Tooltip /><Legend iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                </RP></ResponsiveContainer>}
              </CardContent></Card>

              <Card><CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Service Latency</CardTitle><CardDescription>Response times (ms)</CardDescription></CardHeader><CardContent>
                {analytics?.serviceLatency && <ResponsiveContainer width="100%" height={250}><RB data={analytics.serviceLatency} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" /><XAxis type="number" tick={{ fontSize: 10}} /><YAxis type="category" dataKey="service" tick={{ fontSize: 10 }} width={120} /><Tooltip content={<TTip fmt="n" />} />
                  <Bar dataKey="responseTime" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                </RB></ResponsiveContainer>}
              </CardContent></Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-border/40 py-4 mt-auto">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <span className="text-muted-foreground">NestJS</span><span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">TypeScript</span><span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">PostgreSQL (Prisma ORM)</span><span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Docker</span><span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Redis</span><span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Stripe API</span>
          </div>
          <p className="text-muted-foreground">© 2025 FineTech Technologies</p>
        </div>
      </footer>

      {/* ════ SEND MONEY DIALOG ════ */}
      <Dialog open={sendOpen} onOpenChange={setSendOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Send className="h-5 w-5 text-emerald-600" />Send Money</DialogTitle><DialogDescription>Transfer funds to another user</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2">
            <div><Label className="mb-1.5">Recipient</Label>
              <Select value={sendForm.toUserId} onValueChange={v => setSendForm(f => ({ ...f, toUserId: v }))}><SelectTrigger><SelectValue placeholder="Select recipient" /></SelectTrigger><SelectContent>
                {otherUsers.map(u => <SelectItem key={u.id} value={u.id}>{u.name} — {u.bank} ****{u.accountLast4}</SelectItem>)}
              </SelectContent></Select>
            </div>
            <div><Label className="mb-1.5">Amount (₹)</Label><div className="relative"><IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input type="number" placeholder="0.00" value={sendForm.amount} onChange={e => setSendForm(f => ({ ...f, amount: e.target.value }))} className="pl-9" /></div>
              <div className="flex gap-2 mt-2">{QUICK_AMOUNTS.map(a => <Button key={a} variant="outline" size="sm" className="h-7 text-xs flex-1" onClick={() => setSendForm(f => ({ ...f, amount: String(a) }))}>₹{a >= 1000 ? `${a / 1000}K` : a}</Button>)}</div>
            </div>
            <div><Label className="mb-1.5">Payment Method</Label>
              <Select value={sendForm.method} onValueChange={v => setSendForm(f => ({ ...f, method: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                <SelectItem value="upi">📱 UPI</SelectItem><SelectItem value="card">💳 Card</SelectItem><SelectItem value="netbanking">🏦 Net Banking</SelectItem><SelectItem value="wallet">👛 Wallet</SelectItem>
              </SelectContent></Select>
            </div>
            <div><Label className="mb-1.5">Description (optional)</Label><Input placeholder="What&apos;s this for?" value={sendForm.description} onChange={e => setSendForm(f => ({ ...f, description: e.target.value }))} /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setSendOpen(false)}>Cancel</Button>
            <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={handleSend} disabled={sending}>{sending ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Sending...</> : <>Send Money</>}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ════ REQUEST MONEY DIALOG ════ */}
      <Dialog open={reqOpen} onOpenChange={setReqOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><HandCoins className="h-5 w-5 text-amber-600" />Request Money</DialogTitle><DialogDescription>Send a payment request to another user</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2">
            <div><Label className="mb-1.5">Request From</Label>
              <Select value={reqForm.fromUserId} onValueChange={v => setReqForm(f => ({ ...f, fromUserId: v }))}><SelectTrigger><SelectValue placeholder="Select user" /></SelectTrigger><SelectContent>
                {otherUsers.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
              </SelectContent></Select>
            </div>
            <div><Label className="mb-1.5">Amount (₹)</Label><div className="relative"><IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input type="number" placeholder="0.00" value={reqForm.amount} onChange={e => setReqForm(f => ({ ...f, amount: e.target.value }))} className="pl-9" /></div></div>
            <div><Label className="mb-1.5">Reason (optional)</Label><Input placeholder="Why are you requesting?" value={reqForm.description} onChange={e => setReqForm(f => ({ ...f, description: e.target.value }))} /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setReqOpen(false)}>Cancel</Button>
            <Button className="flex-1 bg-amber-600 hover:bg-amber-700 text-white" onClick={handleReq}>Send Request</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
