// FineTech Shared Utilities

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string): string {
  const d = new Date(date);
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function formatDateShort(date: string): string {
  const d = new Date(date);
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function generateId(prefix: string): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${timestamp}${random}`;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    completed: "bg-emerald-100 text-emerald-700",
    succeeded: "bg-emerald-100 text-emerald-700",
    active: "bg-emerald-100 text-emerald-700",
    healthy: "bg-emerald-100 text-emerald-700",
    pending: "bg-amber-100 text-amber-700",
    processing: "bg-amber-100 text-amber-700",
    degraded: "bg-amber-100 text-amber-700",
    failed: "bg-red-100 text-red-700",
    suspended: "bg-red-100 text-red-700",
    down: "bg-red-100 text-red-700",
    refunded: "bg-purple-100 text-purple-700",
  };
  return colors[status] || "bg-gray-100 text-gray-700";
}

export function getTransactionTypeColor(type: string): string {
  const colors: Record<string, string> = {
    transfer: "bg-blue-100 text-blue-700",
    payment: "bg-emerald-100 text-emerald-700",
    refund: "bg-purple-100 text-purple-700",
    withdrawal: "bg-orange-100 text-orange-700",
  };
  return colors[type] || "bg-gray-100 text-gray-700";
}

export function getPaymentMethodIcon(method: string): string {
  const icons: Record<string, string> = {
    upi: "📱",
    card: "💳",
    netbanking: "🏦",
    wallet: "👛",
  };
  return icons[method] || "💰";
}
