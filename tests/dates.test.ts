import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateAge, formatDate, parseDate } from "../lib/dates";

test("las fechas se muestran igual en UTC, Argentina y otras zonas", () => {
  const original = process.env.TZ;
  try {
    for (const zone of ["UTC", "America/Argentina/Buenos_Aires", "Pacific/Auckland"]) {
      process.env.TZ = zone;
      assert.match(formatDate("2008-10-01"), /^Octubre.*2008$/);
      assert.match(formatDate("2020-03-01"), /^Marzo.*2020$/);
      assert.equal(calculateAge("2011-05-04"), 15);
      assert.equal(calculateAge("2011-05-05"), 16);
      assert.equal(calculateAge("1995-05-05"), 0);
    }
  } finally {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  }
});

test("rechaza fechas inexistentes y acepta años bisiestos", () => {
  for (const date of ["2025-02-29", "2020-02-30", "2025-13-01", "no-date", "2020-2-1"]) {
    assert.throws(() => parseDate(date), /Fecha inválida/);
  }
  assert.equal(parseDate("2024-02-29").getUTCDate(), 29);
});
