import promptData from "./prompt-data.json";

export type FieldKey = (typeof promptData.fields)[number]["key"];

export type PromptValues = Partial<Record<FieldKey, string>>;

export const fields = promptData.fields;
export const options = promptData.options;
export const descriptions = promptData.descriptions;

const EMPTY_VALUES = new Set(["", "ว่าง"]);

export function isEmptyValue(value: string | undefined): boolean {
  return !value || EMPTY_VALUES.has(value.trim());
}

export function buildFinalPrompt(values: PromptValues): string {
  const lines: string[] = [];

  for (const field of fields) {
    const value = values[field.key as FieldKey];
    if (isEmptyValue(value)) continue;
    lines.push(`${field.promptKey}: ${value}`);
  }

  return lines.join("\n");
}

export function getDescription(
  fieldKey: string,
  value: string | undefined,
): string | undefined {
  if (!value || isEmptyValue(value)) return undefined;

  const fieldDescriptions = descriptions[fieldKey as keyof typeof descriptions] as
    | Record<string, string>
    | undefined;
  if (!fieldDescriptions) return undefined;

  if (fieldDescriptions[value]) return fieldDescriptions[value];

  const short = value.split(" — ")[0].split(" - ")[0].trim();
  return fieldDescriptions[short];
}

export const fieldGroups: Record<string, string> = {
  subject: "ตัวละคร & การกระทำ",
  style: "สไตล์",
  composition: "องค์ประกอบภาพ",
  scene: "ฉาก & บรรยากาศ",
  camera: "กล้อง & เลนส์",
  detail: "รายละเอียด",
  output: "ผลลัพธ์ & การใช้งาน",
  mood: "อารมณ์ & บริบท",
};
