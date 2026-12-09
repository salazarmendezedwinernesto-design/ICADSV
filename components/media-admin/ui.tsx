"use client";

import { createContext, useCallback, useContext, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, ImagePlus, Loader2 } from "lucide-react";
import { compressImage } from "@/lib/media/image";

// ---------- Avisos (toast) ----------

type ToastKind = "ok" | "error";
interface ToastItem {
  id: number;
  kind: ToastKind;
  text: string;
}

const ToastContext = createContext<(text: string, kind?: ToastKind) => void>(
  () => undefined,
);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const push = useCallback((text: string, kind: ToastKind = "ok") => {
    const id = ++counter.current;
    setItems((prev) => [...prev, { id, kind, text }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3800);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-200 flex flex-col gap-2">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className={`pointer-events-auto flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur ${
                t.kind === "ok"
                  ? "border-emerald-500/30 bg-emerald-950/80 text-emerald-100"
                  : "border-[#D92D3F]/40 bg-[#2a0a0e]/90 text-red-100"
              }`}
            >
              {t.kind === "ok" ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              ) : (
                <AlertCircle className="h-5 w-5 shrink-0 text-[#ff5c6c]" />
              )}
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

// ---------- Elementos de formulario ----------

export function Card({
  title,
  description,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-[#111] p-5 sm:p-6 ${className}`}
    >
      {title && (
        <div className="mb-5">
          <h3 className="text-base font-bold text-white">{title}</h3>
          {description && (
            <p className="mt-1 text-sm leading-relaxed text-white/50">{description}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-white/10 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition-all focus:border-[#2979D6] focus:ring-2 focus:ring-[#2979D6]/25";

export function Field({
  label,
  hint,
  warning,
  children,
}: {
  label: string;
  hint?: string;
  warning?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold uppercase tracking-[2px] text-white/60">
        {label}
      </span>
      {children}
      <AnimatePresence initial={false}>
        {warning ? (
          <motion.span
            key="w"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2 block overflow-hidden text-xs leading-relaxed text-amber-400"
          >
            {warning}
          </motion.span>
        ) : hint ? (
          <span className="mt-2 block text-xs leading-relaxed text-white/35">{hint}</span>
        ) : null}
      </AnimatePresence>
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea rows={4} {...props} className={`${inputClass} resize-y ${props.className ?? ""}`} />
  );
}

export function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={`${inputClass} appearance-none ${props.className ?? ""}`} />
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-white/45">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 ${
          checked ? "bg-[#2979D6]" : "bg-white/15"
        }`}
      >
        <motion.span
          className="absolute top-1 h-5 w-5 rounded-full bg-white shadow"
          animate={{ left: checked ? 26 : 4 }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
        />
      </button>
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  id,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  id: string;
}) {
  return (
    <div className="inline-flex rounded-lg border border-white/10 bg-black/40 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className="relative px-5 py-2 text-xs font-bold uppercase tracking-[2px]"
        >
          {value === o.value && (
            <motion.span
              layoutId={`seg-${id}`}
              className="absolute inset-0 rounded-md bg-[#2979D6]"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
            />
          )}
          <span className={`relative ${value === o.value ? "text-white" : "text-white/50"}`}>
            {o.label}
          </span>
        </button>
      ))}
    </div>
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  variant?: "primary" | "ghost" | "danger" | "dark";
};

export function Button({
  loading,
  variant = "primary",
  children,
  className = "",
  disabled,
  ...rest
}: BtnProps) {
  const styles = {
    primary: "bg-[#2979D6] text-white hover:bg-white hover:text-black",
    dark: "bg-white text-black hover:bg-[#2979D6] hover:text-white",
    ghost: "border border-white/15 text-white hover:border-white/40 hover:bg-white/5",
    danger: "border border-[#D92D3F]/40 text-[#ff8f99] hover:bg-[#D92D3F] hover:text-white",
  }[variant];
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-xs font-bold uppercase tracking-[2px] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
      {...(rest as object)}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </motion.button>
  );
}

// ---------- Fotos ----------

export function PhotoPicker({
  value,
  onChange,
  label = "Foto",
}: {
  value: string;
  onChange: (src: string) => void;
  label?: string;
}) {
  const toast = useToast();
  const inputId = useId();
  const [busy, setBusy] = useState(false);

  async function handle(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await compressImage(file));
    } catch (e) {
      toast(e instanceof Error ? e.message : "Error al subir la foto", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <span className="mb-2 block text-xs font-bold uppercase tracking-[2px] text-white/60">
        {label}
      </span>
      <label
        htmlFor={inputId}
        className="group relative flex h-40 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-white/20 bg-black/40 transition-colors hover:border-[#2979D6]"
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-2 text-white/40 transition-colors group-hover:text-white">
            <ImagePlus className="h-7 w-7" />
            <span className="text-xs">JPG, PNG o WebP. Se reduce sola.</span>
          </span>
        )}
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/70">
            <Loader2 className="h-6 w-6 animate-spin text-white" />
          </span>
        )}
      </label>
      <input
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          handle(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="mt-2 text-xs text-white/40 underline hover:text-white"
        >
          Quitar foto
        </button>
      )}
    </div>
  );
}
