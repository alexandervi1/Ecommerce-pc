import { LucideIcon } from "lucide-react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  className = "",
}: EmptyStateProps) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm p-12 text-center ${className}`}>
      {Icon && (
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Icon className="h-10 w-10 text-gray-400" />
        </div>
      )}
      <h2 className="text-xl font-semibold text-gray-900 mb-2">{title}</h2>
      {description && <p className="text-gray-600 mb-6">{description}</p>}
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
        >
          {actionLabel}
          <ArrowRight className="h-5 w-5" />
        </Link>
      )}
    </div>
  );
}

interface EmptyTableProps {
  message?: string;
}

export function EmptyTable({ message = "No hay datos" }: EmptyTableProps) {
  return (
    <tr>
      <td colSpan={100} className="px-6 py-12 text-center text-gray-500">
        {message}
      </td>
    </tr>
  );
}

interface EmptyListProps {
  items?: string[];
}

export function EmptyList({ items = [] }: EmptyListProps) {
  if (items.length === 0) return null;
  return (
    <div className="text-center text-gray-500 py-8">
      {items.map((item, i) => (
        <p key={i}>{item}</p>
      ))}
    </div>
  );
}