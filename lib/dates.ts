export const BIRTH_DATE = "1995-05-05";

export function parseDate(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`Fecha inválida: ${value}. Usar YYYY-MM-DD.`);
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error(`Fecha inválida: ${value}`);
  }
  return date;
}

const monthFormatter = new Intl.DateTimeFormat("es-AR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(value: string): string {
  const formatted = monthFormatter.format(parseDate(value));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function calculateAge(value: string, birth = BIRTH_DATE): number {
  const date = parseDate(value);
  const birthDate = parseDate(birth);
  let age = date.getUTCFullYear() - birthDate.getUTCFullYear();
  if (
    date.getUTCMonth() < birthDate.getUTCMonth() ||
    (date.getUTCMonth() === birthDate.getUTCMonth() &&
      date.getUTCDate() < birthDate.getUTCDate())
  ) {
    age--;
  }
  return age;
}
