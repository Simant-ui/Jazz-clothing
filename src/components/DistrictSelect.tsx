"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X, MapPin } from "lucide-react";

export const NEPAL_DISTRICTS: string[] = [
  "Achham",
  "Arghakhanchi",
  "Baglung",
  "Baitadi",
  "Bajhang",
  "Bajura",
  "Banke",
  "Bardiya",
  "Bhaktapur",
  "Bhojpur",
  "Chitwan",
  "Dadeldhura",
  "Dailekh",
  "Dang",
  "Darchula",
  "Dhading",
  "Dhankuta",
  "Dhanusha",
  "Dolakha",
  "Dolpa",
  "Doti",
  "Gorkha",
  "Gulmi",
  "Humla",
  "Ilam",
  "Jajarkot",
  "Jhapa",
  "Jumla",
  "Kailali",
  "Kalikot",
  "Kanchanpur",
  "Kapilvastu",
  "Kaski",
  "Kathmandu",
  "Kavrepalanchok",
  "Khotang",
  "Lalitpur",
  "Lamjung",
  "Mahottari",
  "Makwanpur",
  "Manang",
  "Morang",
  "Mugu",
  "Mustang",
  "Myagdi",
  "Nawalpur",
  "Nuwakot",
  "Okhaldhunga",
  "Palpa",
  "Panchthar",
  "Parasi",
  "Parbat",
  "Parsa",
  "Pyuthan",
  "Ramechhap",
  "Rasuwa",
  "Rautahat",
  "Rolpa",
  "Rukum East",
  "Rukum West",
  "Rupandehi",
  "Salyan",
  "Sankhuwasabha",
  "Saptari",
  "Sarlahi",
  "Sindhuli",
  "Sindhupalchok",
  "Siraha",
  "Solukhumbu",
  "Sunsari",
  "Surkhet",
  "Syangja",
  "Tanahun",
  "Taplejung",
  "Terhathum",
  "Udayapur",
];

export const KATHMANDU_VALLEY_DISTRICTS = new Set(["Kathmandu", "Lalitpur", "Bhaktapur"]);

export function isInsideValleyDistrict(district: string): boolean {
  return KATHMANDU_VALLEY_DISTRICTS.has(district);
}

interface DistrictSelectProps {
  value: string;
  onChange: (district: string, suggestedZone?: "inside_valley" | "outside_valley") => void;
  placeholder?: string;
  error?: string;
  className?: string;
}

export function DistrictSelect({
  value,
  onChange,
  placeholder = "Search and select district...",
  error,
  className = "",
}: DistrictSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredDistricts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return NEPAL_DISTRICTS;
    return NEPAL_DISTRICTS.filter((d) => d.toLowerCase().includes(q));
  }, [search]);

  const updateMenuPosition = () => {
    if (buttonRef.current) {
      setRect(buttonRef.current.getBoundingClientRect());
    }
  };

  const openMenu = () => {
    updateMenuPosition();
    setSearch("");
    setActiveIndex(0);
    setOpen(true);
  };

  const selectDistrict = (district: string) => {
    const suggestedZone = isInsideValleyDistrict(district) ? "inside_valley" : "outside_valley";
    onChange(district, suggestedZone);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const clearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  // Focus search input when menu opens
  useEffect(() => {
    if (open) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [open]);

  // Click outside and scroll listener
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleReposition = () => {
      updateMenuPosition();
    };

    document.addEventListener("mousedown", handleClick);
    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("resize", handleReposition);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("resize", handleReposition);
    };
  }, [open]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1 < filteredDistricts.length ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 >= 0 ? prev - 1 : filteredDistricts.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredDistricts[activeIndex]) {
        selectDistrict(filteredDistricts[activeIndex]);
      }
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Trigger Button */}
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className={`w-full flex items-center justify-between gap-2 px-4 py-3 text-sm text-left rounded-xl border bg-white transition cursor-pointer ${
          error
            ? "border-red-400 focus:ring-2 focus:ring-red-200 bg-red-50/20"
            : open
            ? "border-pink-500 ring-2 ring-pink-100"
            : "border-pink-200 hover:border-pink-300"
        }`}
      >
        <div className="flex items-center gap-2.5 truncate">
          <MapPin className="w-4 h-4 text-pink-500 shrink-0" />
          {value ? (
            <span className="font-medium text-stone-900 flex items-center gap-2">
              {value}
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  isInsideValleyDistrict(value)
                    ? "bg-pink-100 text-pink-700"
                    : "bg-stone-100 text-stone-600"
                }`}
              >
                {isInsideValleyDistrict(value) ? "Inside Valley" : "Outside Valley"}
              </span>
            </span>
          ) : (
            <span className="text-stone-400">{placeholder}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 text-stone-400">
          {value && (
            <div
              role="button"
              tabIndex={0}
              onClick={clearSelection}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onChange("");
                }
              }}
              className="p-1 hover:text-stone-600 rounded hover:bg-stone-100 transition"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </div>
          )}
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              open ? "rotate-180 text-pink-600" : ""
            }`}
          />
        </div>
      </button>

      {/* Dropdown Menu via Portal to avoid overflow/clipping */}
      {open &&
        rect &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: rect.bottom + 6,
              left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
              width: Math.min(rect.width, window.innerWidth - 16),
              zIndex: 99999,
            }}
            className="bg-white rounded-2xl border border-pink-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-80"
          >
            {/* Search Box Header */}
            <div className="p-2.5 border-b border-pink-100 bg-pink-50/40 flex items-center gap-2 sticky top-0 z-10">
              <Search className="w-4 h-4 text-pink-500 shrink-0 ml-1" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Type district name (e.g. Kathmandu, Kaski, Jhapa)..."
                className="w-full text-xs bg-transparent focus:outline-none text-stone-800 placeholder:text-stone-400 py-1"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="p-1 text-stone-400 hover:text-stone-600 rounded"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* District List */}
            <div className="overflow-y-auto flex-1 p-1 divide-y divide-stone-50">
              {filteredDistricts.length === 0 ? (
                <div className="p-6 text-center text-xs text-stone-400">
                  No district found matching &quot;{search}&quot;.
                </div>
              ) : (
                filteredDistricts.map((district, idx) => {
                  const isSelected = value === district;
                  const isActive = idx === activeIndex;
                  const isValley = isInsideValleyDistrict(district);

                  return (
                    <button
                      key={district}
                      type="button"
                      onClick={() => selectDistrict(district)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-between transition cursor-pointer ${
                        isSelected
                          ? "bg-pink-500 text-white font-semibold shadow-xs"
                          : isActive
                          ? "bg-pink-50 text-pink-900"
                          : "text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{district}</span>
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded font-medium ${
                            isSelected
                              ? "bg-white/20 text-white"
                              : isValley
                              ? "bg-pink-100 text-pink-700 font-semibold"
                              : "bg-stone-100 text-stone-500"
                          }`}
                        >
                          {isValley ? "Valley" : "Outside"}
                        </span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer Summary */}
            <div className="p-2 border-t border-pink-100/60 bg-stone-50/70 text-[10px] text-stone-400 text-center flex items-center justify-between px-3">
              <span>{filteredDistricts.length} of 77 districts</span>
              <span className="text-stone-400">Nepal Delivery</span>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
