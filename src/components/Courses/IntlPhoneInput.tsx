"use client";

import { AiOutlineDown } from "react-icons/ai";
import {
  COUNTRIES,
  DEFAULT_COUNTRY,
  OTHER_COUNTRY,
  findCountry,
  flagOf,
} from "@/lib/phoneCountries";

// Phone number with a country-code picker beside it, used for the WhatsApp
// field on the registration forms. The visible box shows only flag + code; a
// native select laid over it opens the phone's own picker with full country
// names. The form combines country + number with intlPhone() when it submits.
export default function IntlPhoneInput({
  country,
  onCountryChange,
  value,
  onChange,
  invalid = false,
}: {
  country: string;
  onCountryChange: (iso: string) => void;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}) {
  const c = findCountry(country);
  const isOther = c.iso === OTHER_COUNTRY;

  return (
    <div
      className={`flex items-stretch overflow-hidden rounded-xl border bg-[#fff] transition-colors ${
        invalid
          ? "border-[#e24b4a]"
          : "border-[#e3e7ec] focus-within:border-lingo-green"
      }`}
    >
      <div className="relative flex items-center gap-1.5 pl-3 pr-2.5 border-r shrink-0 border-[#e3e7ec] bg-[#f7f9fb]">
        <span className="text-[17px] leading-none">{flagOf(c.iso)}</span>
        <span className="text-[15px] text-lingo-black">{c.dial || "+"}</span>
        <AiOutlineDown className="text-[11px] text-[#6b7280]" />
        {/* text-base (16px): iPhone Safari zooms into anything smaller. */}
        <select
          aria-label="ქვეყნის კოდი"
          value={c.iso}
          onChange={(e) => onCountryChange(e.target.value)}
          className="absolute inset-0 w-full h-full text-base opacity-0 cursor-pointer"
        >
          {COUNTRIES.map((o) => (
            <option key={o.iso} value={o.iso}>
              {flagOf(o.iso)} {o.name}
              {o.dial ? ` ${o.dial}` : ""}
            </option>
          ))}
        </select>
      </div>
      <input
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          isOther
            ? "+ ქვეყნის კოდი და ნომერი"
            : c.iso === DEFAULT_COUNTRY
              ? "555 123 456"
              : "ნომერი"
        }
        className="flex-1 min-w-0 px-3 py-2.5 text-base bg-transparent outline-none placeholder:text-[#9aa5b4]"
      />
    </div>
  );
}
