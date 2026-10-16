import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface AdminTableColumn<T> {
  /** Header label. */
  header: string;
  /** Render a cell for the given row. */
  cell: (row: T) => ReactNode;
  /** Optional className for the <th> and <td>. */
  className?: string;
  /** Hide this column on small screens. */
  hideOnMobile?: boolean;
}

export interface AdminTableProps<T> {
  columns: AdminTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  emptyState?: ReactNode;
  /** Optional row click handler. */
  onRowClick?: (row: T) => void;
}

/** Lightweight accessible data table used across admin CRUD pages. */
export function AdminTable<T>({
  columns,
  rows,
  rowKey,
  emptyState,
  onRowClick,
}: AdminTableProps<T>) {
  if (rows.length === 0 && emptyState) {
    return <div className="rounded-md border border-border bg-surface">{emptyState}</div>;
  }

  return (
    <div className="overflow-x-auto rounded-md border border-border bg-surface">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-border bg-surface-elevated">
            {columns.map((col, i) => (
              <th
                key={i}
                scope="col"
                className={cn(
                  "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-subtle",
                  col.hideOnMobile && "hidden sm:table-cell",
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const clickable = Boolean(onRowClick);
            return (
              <tr
                key={rowKey(row)}
                onClick={clickable ? () => onRowClick?.(row) : undefined}
                tabIndex={clickable ? 0 : undefined}
                onKeyDown={
                  clickable
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onRowClick?.(row);
                        }
                      }
                    : undefined
                }
                className={cn(
                  "border-b border-border last:border-0 transition-colors",
                  clickable &&
                    "cursor-pointer hover:bg-surface-elevated focus:bg-surface-elevated focus:outline-none"
                )}
              >
                {columns.map((col, i) => (
                  <td
                    key={i}
                    className={cn(
                      "px-4 py-3 align-middle text-fg",
                      col.hideOnMobile && "hidden sm:table-cell",
                      col.className
                    )}
                  >
                    {col.cell(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
