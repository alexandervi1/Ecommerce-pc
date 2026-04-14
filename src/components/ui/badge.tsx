"use client";

import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "success" | "warning" | "error" | "info" | "outline";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-gray-100 text-gray-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-yellow-100 text-yellow-700",
  error: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
  outline: "bg-transparent border border-gray-300 text-gray-700",
};

const dotClasses: Record<BadgeVariant, string> = {
  default: "bg-gray-500",
  success: "bg-green-500",
  warning: "bg-yellow-500",
  error: "bg-red-500",
  info: "bg-blue-500",
  outline: "bg-gray-500",
};

export function Badge({ children, variant = "default", className = "", dot = false }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full",
        variantClasses[variant],
        className
      )}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full", dotClasses[variant])} />}
      {children}
    </span>
  );
}

interface StatusBadgeProps {
  status: "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled";
  label?: string;
  className?: string;
}

const statusConfig = {
  pending: { variant: "warning" as const, defaultLabel: "Pendiente" },
  paid: { variant: "info" as const, defaultLabel: "Pagado" },
  processing: { variant: "info" as const, defaultLabel: "Procesando" },
  shipped: { variant: "warning" as const, defaultLabel: "Enviado" },
  delivered: { variant: "success" as const, defaultLabel: "Entregado" },
  cancelled: { variant: "error" as const, defaultLabel: "Cancelado" },
};

export function StatusBadge({ status, label, className = "" }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <Badge variant={config.variant} dot className={className}>
      {label || config.defaultLabel}
    </Badge>
  );
}

interface StockBadgeProps {
  stock: number;
  className?: string;
}

export function StockBadge({ stock, className = "" }: StockBadgeProps) {
  if (stock === 0) {
    return <Badge variant="error" className={className}>Agotado</Badge>;
  }
  if (stock <= 5) {
    return <Badge variant="warning" className={className}>Solo {stock} disponibles</Badge>;
  }
  return <Badge variant="success" className={className}>{stock} disponibles</Badge>;
}

interface PriceBadgeProps {
  price: number;
  originalPrice?: number;
  className?: string;
}

export function PriceBadge({ price, originalPrice, className = "" }: PriceBadgeProps) {
  if (!originalPrice || originalPrice <= price) return null;
  
  const discount = Math.round(((originalPrice - price) / originalPrice) * 100);
  
  return (
    <Badge variant="error" className={className}>
      -{discount}%
    </Badge>
  );
}

interface TagProps {
  children: React.ReactNode;
  onRemove?: () => void;
  className?: string;
}

export function Tag({ children, onRemove, className = "" }: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-1 text-sm font-medium rounded-lg bg-gray-100 text-gray-700",
        className
      )}
    >
      {children}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-1 text-gray-400 hover:text-gray-600"
        >
          ×
        </button>
      )}
    </span>
  );
}