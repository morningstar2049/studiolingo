"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AiOutlineClose, AiOutlineArrowRight } from "react-icons/ai";
import { FaCheck } from "react-icons/fa";
import TermsModal from "./TermsModal";
import { fieldError, type FieldRules } from "@/lib/formValidation";
import {
  DEFAULT_COUNTRY,
  intlPhone,
  intlPhoneError,
} from "@/lib/phoneCountries";
import IntlPhoneInput from "./IntlPhoneInput";

// Native registration form that submits straight into the school's Google Form
// (englishForTeens). Responses land in the same Google Form / linked Sheet.
const FORM_ACTION =
  "https://docs.google.com/forms/d/e/1FAIpQLScWvfV_Xb5WxrzScAnxtJLjPbh23kFIkywyj6TSmaHp9udZVA/formResponse";
const AGREE_ID = "entry.456632150";
const AGREE_VALUE =
  "ყურადღებით გავეცანი ყველა წესს და, როგორც მშობელი, ვეთანხმები";

type Field = FieldRules & {
  id: string;
  label: string;
  // "intlPhone": country-code picker beside the number; Google receives the
  // combined international number (see lib/phoneCountries).
  type: "text" | "tel" | "email" | "number" | "select" | "intlPhone";
  options?: string[];
  hint?: string;
};

const sections: { title: string; fields: Field[] }[] = [
  {
    title: "მოსწავლის მონაცემები",
    fields: [
      { id: "entry.2113546230", label: "მოსწავლის სახელი, გვარი", type: "text" },
      {
        id: "entry.2115745881",
        label: "მოსწავლის ასაკი",
        type: "number",
        digitsOnly: true,
      },
      {
        id: "entry.1957136311",
        label: "მოსწავლის საკონტაქტო ნომერი",
        type: "tel",
        minDigits: 9,
      },
      { id: "entry.835886771", label: "მოსწავლის მოქმედი ელფოსტა", type: "email" },
      {
        id: "entry.501891752",
        label: "ინგლისურის (სავარაუდო) დონე",
        type: "select",
        options: [
          "ნულიდან იწყებს",
          "საბაზისო",
          "საბაზისოზე მაღალი",
          "საშუალო",
          "საშუალოზე მაღალი",
        ],
      },
    ],
  },
  {
    title: "მშობლის მონაცემები",
    fields: [
      { id: "entry.1757371366", label: "მშობლის სახელი, გვარი", type: "text" },
      {
        id: "entry.648000447",
        label: "მშობლის საკონტაქტო ნომერი",
        type: "tel",
        minDigits: 9,
      },
      {
        id: "entry.1841984171",
        label: "მშობლის WhatsApp ნომერი",
        type: "intlPhone",
        hint: "აირჩიეთ ქვეყანა და ჩაწერეთ ნომერი",
      },
      { id: "entry.1383942736", label: "მშობლის მოქმედი ელფოსტა", type: "email" },
    ],
  },
  {
    title: "კურსი და გადახდა",
    fields: [
      {
        id: "entry.1701890631",
        label: "კურსის ტიპი",
        type: "select",
        options: [
          "ინდივიდუალური კვირაში 2 გაკვეთილი",
          "ინდივიდუალური კვირაში 3 გაკვეთილი",
          "ორმოსწავლიანი კვირაში 2 გაკვეთილი",
          "ჯგუფური -კვირაში 2 გაკვეთილი",
        ],
      },
      {
        id: "entry.1903572487",
        label: "თქვენთვის სასურველი გადახდის მეთოდი",
        type: "select",
        options: ["ერთიანად კურსის", "ბანკის უპროცენტო განვადებით"],
      },
      {
        id: "entry.438502329",
        label: "საიდან შეიტყვეთ ჩვენ შესახებ?",
        type: "select",
        options: [
          "Google",
          "Facebook",
          "Instagram",
          "Tiktok",
          "Youtube",
          "Linkedin",
          "ხელოვნური ინტელექტისგან",
          "სხვამ მირჩია",
        ],
      },
    ],
  },
];

const allFields = sections.flatMap((s) => s.fields);
// text-base (16px): iPhone Safari zooms the page into any field under 16px.
const inputBase =
  "w-full px-4 py-2.5 text-base rounded-xl border bg-[#fff] outline-none transition-colors";

export default function RegistrationForm({
  open = true,
  onClose,
  variant = "modal",
  terms,
  termsTitle,
}: {
  open?: boolean;
  onClose?: () => void;
  // "modal" — overlay opened from a button; "page" — inline on /register/teens
  variant?: "modal" | "page";
  // Course rules for this form, from Sanity. Left out, the modal shows the
  // copy written in code.
  terms?: ReactNode;
  termsTitle?: string;
}) {
  const isModal = variant === "modal";
  const cardRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [termsOpen, setTermsOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">(
    "idle",
  );

  useEffect(() => {
    if (!isModal || !open) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && onClose && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isModal, open, onClose]);

  // After a successful submit the success view is shorter than the form, so the
  // page shrinks and (on mobile) can be left scrolled down near the footer. Run
  // this once the shorter view has committed, and jump instantly: a smooth scroll
  // would animate while the page is still shrinking and get clamped to the new
  // bottom (the footer). We force scroll-behavior:auto for the jump so the global
  // html { scroll-behavior: smooth } can't turn it into an animation.
  if (isModal && !open) return null;

  // Bring the confirmation into view with the global smooth behavior temporarily
  // disabled (instant jump, not an animation). On the /register/teens page scroll
  // the whole window to the very top so the hero stays visible above the card; in
  // the modal there's no page hero, so just align the card to the top.
  const scrollToTop = () => {
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    if (isModal) cardRef.current?.scrollIntoView({ block: "start" });
    else window.scrollTo({ top: 0 });
    root.style.scrollBehavior = prev;
  };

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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    allFields.forEach((f) => {
      const message =
        f.type === "intlPhone"
          ? intlPhoneError(countryOf(f.id), values[f.id] ?? "")
          : fieldError(values[f.id] ?? "", f);
      if (message) errs[f.id] = message;
    });
    if (!agreed) errs[AGREE_ID] = "ეს ველი სავალდებულოა";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setStatus("submitting");
    const fd = new FormData();
    allFields.forEach((f) =>
      fd.append(
        f.id,
        f.type === "intlPhone"
          ? intlPhone(countryOf(f.id), values[f.id])
          : values[f.id],
      ),
    );
    fd.append(AGREE_ID, AGREE_VALUE);
    // The Google Form has 4 pages (student → parent → course → final). Multi-page
    // forms drop every field after the first section unless pageHistory lists all
    // pages the respondent "visited".
    fd.append("pageHistory", "0,1,2,3");
    fd.append("fvv", "1");
    try {
      await fetch(FORM_ACTION, { method: "POST", mode: "no-cors", body: fd });
    } catch {
      // no-cors: response is opaque; treat a completed request as sent
    }
    // Scroll to the top BEFORE swapping in the shorter success view. Doing it
    // while the tall form is still mounted lands us at the page top, so the shrink
    // can't strand the view down at the footer (a post-shrink scroll gets
    // overridden by the browser's scroll clamp/anchoring).
    scrollToTop();
    setStatus("success");
  };

  return (
    <>
      <div
        className={
          isModal
            ? "fixed inset-0 z-[100] flex items-start justify-center p-4 overflow-y-auto bg-[#0d1322cc] backdrop-blur-sm"
            : ""
        }
        onClick={isModal && onClose ? onClose : undefined}
      >
      <div
        ref={cardRef}
        style={{ fontFeatureSettings: "normal" }}
        onClick={isModal ? (e) => e.stopPropagation() : undefined}
        className={`w-full max-w-lg bg-[#fff] rounded-[24px] ${
          isModal
            ? "my-6 shadow-[0_40px_80px_-24px_rgba(10,14,24,0.6)]"
            : "mx-auto border border-[#eceef2] shadow-[0_24px_54px_-24px_rgba(47,158,77,0.45)]"
        }`}
      >
        {/* header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#eceef2]">
          <h2
            style={{ fontFeatureSettings: "'case' on" }}
            className="text-xl font-bold sm:text-2xl text-lingo-black"
          >
            ინგლისური მოზარდებისთვის
          </h2>
          {isModal && (
            <button
              type="button"
              onClick={onClose}
              aria-label="დახურვა"
              className="flex items-center justify-center w-9 h-9 rounded-full text-[#6b7280] hover:bg-[#f2f4f7]"
            >
              <AiOutlineClose />
            </button>
          )}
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
            </p>
            {isModal ? (
              <button
                type="button"
                onClick={onClose}
                style={{ fontFeatureSettings: "'case' on" }}
                className="px-7 py-3 mt-2 text-[15px] font-bold rounded-xl text-[#fff] bg-lingo-green hover:bg-[#2b904a]"
              >
                დახურვა
              </button>
            ) : (
              <a
                href="/courses"
                className="px-7 py-3 mt-2 text-[15px] font-bold rounded-xl text-[#fff] bg-lingo-green hover:bg-[#2b904a]"
              >
                კურსებზე დაბრუნება
              </a>
            )}
          </div>
        ) : (
          <form onSubmit={submit} className="px-6 py-6">
            <div className="flex flex-col gap-7">
              {sections.map((section) => (
                <div key={section.title}>
                  <h3
                    style={{ fontFeatureSettings: "'case' on" }}
                    className="mb-3 text-base font-bold sm:text-lg text-lingo-green"
                  >
                    {section.title}
                  </h3>
                  <div className="flex flex-col gap-4">
                    {section.fields.map((f) => (
                      <div key={f.id}>
                        <label
                          className={`block text-[14px] font-bold sm:text-base text-lingo-black ${
                            f.hint ? "mb-1" : "mb-2"
                          }`}
                        >
                          {f.label}
                        </label>
                        {f.hint && (
                          <p className="mb-2 text-[13px] sm:text-sm text-[#6b7280]">
                            {f.hint}
                          </p>
                        )}
                        {f.type === "intlPhone" ? (
                          <IntlPhoneInput
                            country={countryOf(f.id)}
                            onCountryChange={(iso) =>
                              set(`${f.id}:country`, iso)
                            }
                            value={values[f.id] || ""}
                            onChange={(v) => set(f.id, v)}
                            invalid={!!errors[f.id]}
                          />
                        ) : f.type === "select" ? (
                          <select
                            value={values[f.id] || ""}
                            onChange={(e) => set(f.id, e.target.value)}
                            className={`${inputBase} ${
                              errors[f.id]
                                ? "border-[#e24b4a]"
                                : "border-[#e3e7ec] focus:border-lingo-green"
                            }`}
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
                        ) : (
                          <input
                            type={f.type === "number" ? "text" : f.type}
                            inputMode={
                              f.type === "number" || f.type === "tel"
                                ? "numeric"
                                : undefined
                            }
                            value={values[f.id] || ""}
                            onChange={(e) => set(f.id, e.target.value)}
                            className={`${inputBase} ${
                              errors[f.id]
                                ? "border-[#e24b4a]"
                                : "border-[#e3e7ec] focus:border-lingo-green"
                            }`}
                          />
                        )}
                        {errors[f.id] && (
                          <p className="mt-1 text-[13px] sm:text-sm text-[#e24b4a]">
                            {errors[f.id]}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* terms agreement */}
              <div>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => {
                      setAgreed(e.target.checked);
                      if (errors[AGREE_ID])
                        setErrors((p) => {
                          const next = { ...p };
                          delete next[AGREE_ID];
                          return next;
                        });
                    }}
                    className="mt-1 w-5 h-5 sm:w-6 sm:h-6 accent-lingo-green shrink-0"
                  />
                  <span className="text-[15px] sm:text-lg leading-relaxed text-[#3f4a52]">
                    ვეთანხმები საიტზე განთავსებულ{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setTermsOpen(true);
                      }}
                      className="font-bold underline text-lingo-green"
                    >
                      წესებსა და პირობებს
                    </button>
                    .
                  </span>
                </label>
                {errors[AGREE_ID] && (
                  <p className="mt-1 text-[13px] sm:text-sm text-[#e24b4a]">
                    გთხოვთ, დაეთანხმოთ წესებსა და პირობებს
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={status === "submitting"}
                style={{ fontFeatureSettings: "'case' on" }}
                className="inline-flex items-center justify-center w-full gap-2 px-6 py-4 text-base sm:text-lg font-bold rounded-xl text-[#fff] bg-lingo-green shadow-[0_16px_36px_-14px_rgba(47,158,77,0.7)] transition-all hover:bg-[#2b904a] disabled:opacity-60"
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
      </div>
      <TermsModal
        open={termsOpen}
        onClose={() => setTermsOpen(false)}
        title={termsTitle}
      >
        {terms}
      </TermsModal>
    </>
  );
}
