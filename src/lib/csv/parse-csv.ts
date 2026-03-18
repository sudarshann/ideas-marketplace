const VALID_CLASSIFICATIONS = ["business", "entrepreneur", "startup"] as const;

export const REQUIRED_COLUMNS = [
  "title",
  "title_ta",
  "description",
  "description_ta",
  "classification",
  "category",
  "price",
] as const;

export interface RowError {
  row: number;
  errors: string[];
}

export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let current = "";
  let inQuotes = false;
  let row: string[] = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(current.trim());
      current = "";
    } else if (ch === "\n" || (ch === "\r" && text[i + 1] === "\n")) {
      row.push(current.trim());
      current = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      if (ch === "\r") i++;
    } else {
      current += ch;
    }
  }
  row.push(current.trim());
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
}

export function validateRow(
  record: Record<string, string>,
  index: number
): RowError | null {
  const errors: string[] = [];

  if (!record.title) errors.push("title is required");
  if (!record.description) errors.push("description is required");
  if (!record.classification) {
    errors.push("classification is required");
  } else if (
    !VALID_CLASSIFICATIONS.includes(
      record.classification as (typeof VALID_CLASSIFICATIONS)[number]
    )
  ) {
    errors.push(
      `classification must be one of: ${VALID_CLASSIFICATIONS.join(", ")}`
    );
  }
  if (!record.category) errors.push("category is required");

  const price = Number(record.price);
  if (!record.price) {
    errors.push("price is required");
  } else if (isNaN(price) || price <= 0) {
    errors.push("price must be a positive number");
  }

  return errors.length > 0 ? { row: index + 1, errors } : null;
}
