/** Money is stored as whole pesewas (1 cedi = 100 pesewas) so totals never drift. */
export function money(pesewas: number): string {
  const whole = pesewas % 100 === 0;
  return `GH₵${(pesewas / 100).toLocaleString("en-GH", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Accepts 024 123 4567, 24 123 4567, +233 24 123 4567 or 00233… and returns +233241234567, or null. */
export function normaliseGhanaPhone(input: string): string | null {
  let digits = input.replace(/[\s().-]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (!/^\d+$/.test(digits)) return null;
  if (digits.startsWith("233")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  // National numbers are nine digits: 2x/5x are mobile, 3x are landlines.
  return /^[235]\d{8}$/.test(digits) ? `+233${digits}` : null;
}

export function displayPhone(phone: string): string {
  const m = /^\+233(\d{2})(\d{3})(\d{4})$/.exec(phone);
  return m ? `+233 ${m[1]} ${m[2]} ${m[3]}` : phone;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Accra",
  });
}
