"use client";

import { useState } from "react";
import Link from "next/link";
import { AiOutlineArrowRight } from "react-icons/ai";
import { FaCheck } from "react-icons/fa";
import { fieldError, type FieldRules } from "@/lib/formValidation";
import {
  DEFAULT_COUNTRY,
  intlPhone,
  intlPhoneError,
} from "@/lib/phoneCountries";
import IntlPhoneInput from "./IntlPhoneInput";

// Native registration form for the video course, on its own page
// (/register/video-course) like the adults and teens forms. Submits straight
// into the school's Google Form ("ილიკოს ვიდეო კურსი"), single page, so
// responses land exactly as if filled on Google.
//
// The site posts with no-cors and cannot see Google's answer, so a response
// that breaks a rule on the Google side is dropped while the visitor sees
// "sent". Every rule set on the Google questions is therefore repeated here:
// age is a number of at least 18, the phone has at least 9 characters, and the
// email is a valid address. Dropdown values must match the Google options
// exactly — they are what gets submitted.
const FORM_ACTION =
  "https://docs.google.com/forms/d/e/1FAIpQLSe5KwK8T1zeCckl0QkOS1fL2V36fetW1BXnxiGBftT3s4q15w/formResponse";

const MIN_AGE = 18;

type Field = FieldRules & {
  id: string;
  label: string;
  type: "text" | "tel" | "email" | "number" | "select" | "intlPhone";
  options?: string[];
  hint?: string;
};

const fields: Field[] = [
  { id: "entry.1377260504", label: "სახელი, გვარი", type: "text" },
  { id: "entry.1980721519", label: "ასაკი", type: "number", digitsOnly: true },
  {
    id: "entry.1366475241",
    label: "ტელეფონის ნომერი",
    type: "tel",
    minDigits: 9,
  },
  {
    id: "entry.250740876",
    label: "WhatsApp-ის ნომერი",
    type: "intlPhone",
    hint: "აირჩიეთ ქვეყანა და ჩაწერეთ ნომერი",
  },
  {
    id: "entry.239390284",
    label: "ელფოსტა",
    type: "email",
    hint: "საჭიროა გაკვეთილებზე წვდომისთვის, ამიტომ სწორად მიუთითეთ",
  },
  {
    id: "entry.1412215852",
    label: "თქვენი ინგლისურის დონე",
    type: "select",
    options: [
      "დამწყები A1",
      "საბაზისო A2",
      "საშუალო B1",
      "საშუალოზე მაღალი B2",
      "მაღალი C1",
    ],
  },
  {
    id: "entry.1220542299",
    label: "რისთვის გსურთ ინგლისურის სწავლა?",
    type: "text",
  },
  {
    id: "entry.1591540963",
    label: "საიდან შეიტყვეთ ილიკოს ვიდეო კურსის შესახებ?",
    type: "select",
    options: [
      "Facebook",
      "Instagram",
      "Tiktok",
      "Youtube",
      "Google",
      "სხვამ მირჩია",
    ],
  },
];

const AGE_ID = "entry.1980721519";

// text-base (16px): iPhone Safari zooms the page into any field under 16px.
const inputBase =
  "w-full px-4 py-2.5 text-base rounded-xl border bg-[#fff] outline-none transition-colors";

export default function VideoCourseRegistrationForm() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">(
    "idle",
  );

  const countryOf = (id: string) => values[`${id}:country`] || DEFAULT_COUNTRY;

  const set = (id: string, v: string) => {
    setValues((p) => ({ ...p, [id]: v }));
    if (errors[id])
      setErrors((p) => {
        const next = { ...p };
        delete next[id];
        return next;
      });
  };

  const errorFor = (f: Field): string | null => {
    const v = values[f.id] ?? "";
    if (f.type === "intlPhone") return intlPhoneError(countryOf(f.id), v);
    const base = fieldError(v, f);
    if (base) return base;
    if (f.id === AGE_ID && Number(v.trim()) < MIN_AGE)
      return `კურსი ${MIN_AGE} წლიდან არის`;
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    fields.forEach((f) => {
      const message = errorFor(f);
      if (message) errs[f.id] = message;
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setStatus("submitting");
    const fd = new FormData();
    fields.forEach((f) =>
      fd.append(
        f.id,
        f.type === "intlPhone"
          ? intlPhone(countryOf(f.id), values[f.id])
          : values[f.id].trim(),
      ),
    );
    fd.append("pageHistory", "0");
    fd.append("fvv", "1");
    try {
      await fetch(FORM_ACTION, { method: "POST", mode: "no-cors", body: fd });
    } catch {
      // no-cors: response is opaque; treat a completed request as sent
    }
    // Instant jump to the top so the confirmation is in view (the global
    // smooth scrolling is switched off for this one move).
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo({ top: 0 });
    root.style.scrollBehavior = prev;
    setStatus("success");
  };

  const borderFor = (id: string) =>
    errors[id] ? "border-[#e24b4a]" : "border-[#e3e7ec] focus:border-lingo-green";

  const renderField = (f: Field) => (
    <div key={f.id}>
      <label
        className={`block text-[14px] font-bold sm:text-base text-lingo-black ${
          f.hint ? "mb-1" : "mb-2"
        }`}
      >
        {f.label}
      </label>
      {f.hint && (
        <p className="mb-2 text-[13px] sm:text-sm text-[#6b7280]">{f.hint}</p>
      )}
      {f.type === "select" ? (
        <select
          value={values[f.id] || ""}
          onChange={(e) => set(f.id, e.target.value)}
          className={`${inputBase} ${borderFor(f.id)}`}
        >
          <option value="" disabled>
            აირჩიეთ…
          </option>
          {f.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : f.type === "intlPhone" ? (
        <IntlPhoneInput
          country={countryOf(f.id)}
          onCountryChange={(iso) => set(`${f.id}:country`, iso)}
          value={values[f.id] || ""}
          onChange={(v) => set(f.id, v)}
          invalid={!!errors[f.id]}
        />
      ) : (
        <input
          type={f.type === "number" ? "text" : f.type}
          inputMode={
            f.type === "number" || f.type === "tel" ? "numeric" : undefined
          }
          value={values[f.id] || ""}
          onChange={(e) => set(f.id, e.target.value)}
          className={`${inputBase} ${borderFor(f.id)}`}
        />
      )}
      {errors[f.id] && (
        <p className="mt-1 text-[13px] sm:text-sm text-[#e24b4a]">
          {errors[f.id]}
        </p>
      )}
    </div>
  );

  return (
    <div
      style={{ fontFeatureSettings: "normal" }}
      className="w-full max-w-lg mx-auto bg-[#fff] rounded-[24px] border border-[#eceef2] shadow-[0_24px_54px_-24px_rgba(47,158,77,0.45)]"
    >
      <div className="px-6 py-5 border-b border-[#eceef2]">
        <h2
          style={{ fontFeatureSettings: "'case' on" }}
          className="text-xl font-bold sm:text-2xl text-lingo-black"
        >
          ვიდეო კურსი ილიკოსთან
        </h2>
      </div>

        {status === "success" ? (
          <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
            <span className="flex items-center justify-center w-16 h-16 text-2xl rounded-full bg-lingo-green/10 text-lingo-green">
              <FaCheck />
            </span>
            <h3 className="text-xl font-bold sm:text-2xl text-lingo-black">
              მადლობა რეგისტრაციისთვის!
            </h3>
            <p className="text-base sm:text-lg text-[#5f6b74] max-w-sm">
              თქვენი განაცხადი მიღებულია — ჩვენ მალევე დაგიკავშირდებით.
              იქამდე გაიარეთ ჩვენი დონის ტესტი.
            </p>
            <Link
              href="/language-test"
              style={{ fontFeatureSettings: "'case' on" }}
              className="px-7 py-3 mt-2 text-[15px] font-bold rounded-xl text-[#fff] bg-lingo-green hover:bg-[#2b904a]"
            >
              დონის ტესტის გაკეთება
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="px-6 py-6">
            <div className="flex flex-col gap-4">
              {fields.map(renderField)}
              <button
                type="submit"
                disabled={status === "submitting"}
                style={{ fontFeatureSettings: "'case' on" }}
                className="inline-flex items-center justify-center w-full gap-2 px-6 py-4 mt-3 text-base sm:text-lg font-bold rounded-xl text-[#fff] bg-lingo-green shadow-[0_16px_36px_-14px_rgba(47,158,77,0.7)] transition-all hover:bg-[#2b904a] disabled:opacity-60"
              >
                {status === "submitting" ? "იგზავნება…" : "გაგზავნა"}
                {status !== "submitting" && (
                  <AiOutlineArrowRight className="shrink-0" />
                )}
              </button>
            </div>
          </form>
        )}
    </div>
  );
}
