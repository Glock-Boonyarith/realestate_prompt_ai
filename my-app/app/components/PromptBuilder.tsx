"use client";

import { useMemo, useState } from "react";
import {
  buildFinalPrompt,
  fieldGroups,
  fields,
  getDescription,
  options,
  type FieldKey,
  type PromptValues,
} from "@/lib/prompt-builder";

const defaultValues: PromptValues = {
  subject: "",
  movement: "",
};

export default function PromptBuilder() {
  const [values, setValues] = useState<PromptValues>(defaultValues);
  const [copied, setCopied] = useState(false);

  const finalPrompt = useMemo(() => buildFinalPrompt(values), [values]);

  const groupedFields = useMemo(() => {
    const groups = new Map<string, typeof fields>();
    for (const field of fields) {
      const group = field.group ?? "other";
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group)!.push(field);
    }
    return groups;
  }, []);

  function updateValue(key: FieldKey, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setCopied(false);
  }

  function resetAll() {
    setValues(defaultValues);
    setCopied(false);
  }

  async function copyPrompt() {
    if (!finalPrompt) return;
    await navigator.clipboard.writeText(finalPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-full bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800/80 bg-zinc-950/60 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              {/* <p className="text-xs font-medium uppercase tracking-widest text-amber-400/90">
                คู่มือฝึก Prompt by Sugar
              </p> */}
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Prompt Builder
              </h1>
              {/* <p className="mt-1 text-sm text-zinc-400">
                เลือกรายละเอียดจาก Google Sheets แล้วสร้าง Final Prompt อัตโนมัติ
              </p> */}
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="mt-3 rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 transition hover:border-zinc-500 hover:bg-zinc-800 sm:mt-0"
            >
              รีเซ็ตทั้งหมด
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-8">
            {Array.from(groupedFields.entries()).map(([groupKey, groupFields]) => (
              <section
                key={groupKey}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 sm:p-6"
              >
                <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
                  <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
                  {fieldGroups[groupKey] ?? groupKey}
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  {groupFields.map((field) => {
                    const fieldKey = field.key as FieldKey;
                    const currentValue = values[fieldKey] ?? "";
                    const description = getDescription(field.key, currentValue);
                    const fieldOptions =
                      field.type === "select"
                        ? (options[field.key as keyof typeof options] ?? [])
                        : [];

                    return (
                      <div
                        key={field.key}
                        className={
                          field.type === "text" ? "sm:col-span-1" : "sm:col-span-1"
                        }
                      >
                        <label
                          htmlFor={field.key}
                          className="mb-1.5 block text-sm font-medium text-zinc-200"
                        >
                          {field.label}
                          <span className="ml-1.5 text-xs font-normal text-zinc-500">
                            {field.labelEn}
                          </span>
                        </label>

                        {field.type === "text" ? (
                          <input
                            id={field.key}
                            type="text"
                            value={currentValue}
                            onChange={(e) => updateValue(fieldKey, e.target.value)}
                            placeholder={`ระบุ${field.label}...`}
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-amber-500/60 focus:ring-2 focus:ring-amber-500/20"
                          />
                        ) : (
                          <select
                            id={field.key}
                            value={currentValue}
                            onChange={(e) => updateValue(fieldKey, e.target.value)}
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none transition focus:border-amber-500/60 focus:ring-2 focus:ring-amber-500/20"
                          >
                            <option value="">— ว่าง (ไม่กำหนด) —</option>
                            {fieldOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        )}

                        {description && (
                          <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                            {description}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-amber-500/20 bg-zinc-900/80 p-5 shadow-xl shadow-black/20">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Final Prompt</h2>
                <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-400">
                  Live Preview
                </span>
              </div>

              <pre className="min-h-[280px] max-h-[60vh] overflow-auto rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs leading-relaxed text-zinc-300 whitespace-pre-wrap font-mono">
                {finalPrompt || (
                  <span className="text-zinc-600">
                    เลือกตัวเลือกหรือกรอกข้อมูลเพื่อสร้าง Prompt...
                  </span>
                )}
              </pre>

              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={copyPrompt}
                  disabled={!finalPrompt}
                  className="flex-1 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {copied ? "คัดลอกแล้ว ✓" : "คัดลอก Prompt"}
                </button>
              </div>

              {/* <p className="mt-4 text-xs text-zinc-500">
                ข้อมูลตัวเลือกดึงจาก{" "}
                <a
                  href="https://docs.google.com/spreadsheets/d/11oRy3xdhuREqy_s77fre380w5a7hU0gPK2uML8qQmwA/edit"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400/80 underline-offset-2 hover:underline"
                >
                  Google Sheets
                </a>
              </p> */}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
