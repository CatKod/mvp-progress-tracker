"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastTone = "default" | "success" | "warning" | "error";

export interface ToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
}

interface ToastItem extends Required<Pick<ToastInput, "title" | "tone">> {
  id: string;
  description?: string;
  durationMs: number;
}

interface ToastApi {
  toast: (input: ToastInput) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

let toastSeq = 0;

/**
 * Hệ thống Toast (Snackbar) bám theo giải phẫu Qiaomu UI Learn (`toast`):
 * - `role="status"` + `aria-live="polite"` (hoặc `assertive` với lỗi)
 * - Tự đóng sau `durationMs`, dừng đếm ngược khi người dùng hover hoặc focus.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const pausedIds = useRef<Set<string>>(new Set());

  const dismiss = useCallback((id: string) => {
    pausedIds.current.delete(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback((input: ToastInput) => {
    toastSeq += 1;
    const id = `toast-${Date.now()}-${toastSeq}`;
    const item: ToastItem = {
      id,
      title: input.title,
      description: input.description,
      tone: input.tone ?? "default",
      durationMs: input.durationMs ?? (input.tone === "error" ? 5500 : 3800),
    };
    setItems((prev) => [item, ...prev].slice(0, 4));
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col items-end gap-2 sm:inset-x-auto sm:right-5 sm:top-auto sm:bottom-5 sm:w-[360px]"
      >
        {items.map((item) => (
          <ToastCard
            key={item.id}
            item={item}
            onDismiss={() => dismiss(item.id)}
            onPauseChange={(paused) => {
              if (paused) pausedIds.current.add(item.id);
              else pausedIds.current.delete(item.id);
            }}
            isPaused={() => pausedIds.current.has(item.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({
  item,
  onDismiss,
  onPauseChange,
  isPaused,
}: {
  item: ToastItem;
  onDismiss: () => void;
  onPauseChange: (paused: boolean) => void;
  isPaused: () => boolean;
}) {
  useEffect(() => {
    let remaining = item.durationMs;
    const step = 200;
    const timer = window.setInterval(() => {
      if (isPaused()) return;
      remaining -= step;
      if (remaining <= 0) {
        window.clearInterval(timer);
        onDismiss();
      }
    }, step);
    return () => window.clearInterval(timer);
  }, [item.durationMs, isPaused, onDismiss]);

  const style = {
    default: {
      wrap: "border-border bg-card text-foreground",
      icon: <Info className="h-4 w-4 text-primary" />,
    },
    success: {
      wrap: "border-emerald-200 bg-emerald-50/95 text-emerald-950 dark:border-emerald-800/80 dark:bg-emerald-950/95 dark:text-emerald-100",
      icon: <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />,
    },
    warning: {
      wrap: "border-amber-200 bg-amber-50/95 text-amber-950 dark:border-amber-800/80 dark:bg-amber-950/95 dark:text-amber-100",
      icon: <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />,
    },
    error: {
      wrap: "border-red-200 bg-red-50/95 text-red-950 dark:border-red-800/80 dark:bg-red-950/95 dark:text-red-100",
      icon: <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />,
    },
  }[item.tone];

  return (
    <div
      role={item.tone === "error" ? "alert" : "status"}
      aria-live={item.tone === "error" ? "assertive" : "polite"}
      onMouseEnter={() => onPauseChange(true)}
      onMouseLeave={() => onPauseChange(false)}
      onFocus={() => onPauseChange(true)}
      onBlur={() => onPauseChange(false)}
      className={cn(
        "pointer-events-auto flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-3 shadow-lg backdrop-blur-md transition-all",
        style.wrap,
      )}
    >
      <span className="mt-0.5 shrink-0">{style.icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-snug">{item.title}</p>
        {item.description && (
          <p className="mt-0.5 text-xs leading-relaxed opacity-85">{item.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Close"
        className="rounded-md p-1 opacity-60 transition-opacity hover:opacity-100"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
