"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
}

export function Select({
  value,
  onChange,
  options,
  placeholder = "Select...",
  required,
  disabled,
  className = "",
  buttonClassName = "",
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const selected = options.find((o) => o.value === value);

  const openMenu = () => {
    if (!buttonRef.current) return;
    setRect(buttonRef.current.getBoundingClientRect());
    setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const choose = (v: string) => {
    onChange(v);
    setOpen(false);
    buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof MouseEvent && (e.target as Node) instanceof Node) {
        const t = e.target as Node;
        if (buttonRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      }
      if (e.type === "scroll" && menuRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return openMenu();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((i) => (i + step + options.length) % options.length);
    } else if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      if (options[activeIndex]) choose(options[activeIndex].value);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs text-left rounded-xl border border-[#E8D5C4] bg-[#FFFCF8] text-[#3D302B] hover:border-[#C87980] focus:outline-none focus:ring-2 focus:ring-[#F6E3DF] focus:border-[#B85C6A] transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${buttonClassName}`}
      >
        <span className={selected ? "" : "text-stone-400"}>{selected?.label ?? placeholder}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-stone-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {required && (
        <input
          tabIndex={-1}
          aria-hidden
          required
          value={value}
          onChange={() => {}}
          className="absolute inset-x-0 bottom-0 h-0 opacity-0 pointer-events-none"
        />
      )}

      {open &&
        rect &&
        createPortal(
          <ul
            ref={menuRef}
            role="listbox"
            style={{
              position: "fixed",
              top: rect.bottom + 4,
              left: rect.left,
              minWidth: rect.width,
              zIndex: 1000,
            }}
            className="max-h-60 overflow-auto rounded-xl border border-[#E8D5C4] bg-[#FFFCF8] p-1 shadow-lg shadow-[#3D302B]/10"
          >
            {options.map((o, i) => {
              const isSelected = o.value === value;
              return (
                <li
                  key={o.value}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => choose(o.value)}
                  className={`flex items-center justify-between gap-3 px-3 py-2 text-xs rounded-lg cursor-pointer whitespace-nowrap ${
                    i === activeIndex ? "bg-[#F6E3DF] text-[#633D30]" : "text-[#3D302B]"
                  } ${isSelected ? "font-semibold" : ""}`}
                >
                  <span>{o.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#B85C6A]" />}
                </li>
              );
            })}
          </ul>,
          document.body
        )}
    </div>
  );
}
