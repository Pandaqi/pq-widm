import { describe, expect, test } from "bun:test";
import {
  ROL_JSON_SCHEMA,
  controleerRol,
  parseRolBestand,
  rolNaarJson,
  rolVanJson,
  serialiseerRolBestand,
  type WidmRolBestand,
} from "../src/core/formaten";

function maakRol(): WidmRolBestand {
  return {
    versie: 1,
    sessieId: "sessie-1",
    speler: "Noor",
    rol: "Mol",
    code: "ABC123",
    verloopt: "2026-12-07T00:00:00.000Z",
    hints: ["Kijk onder de tafel", "Tel de stoelen"],
    geheimen: ["Open de kluis om 21:00"],
    extra: {},
  };
}

describe("rolbestand", () => {
  test("schrijft en leest de tekstvorm waarden-gelijk", () => {
    const rol = maakRol();
    const tekst = serialiseerRolBestand(rol);
    const { rol: gelezen, diagnoses } = parseRolBestand(tekst);

    expect(diagnoses.filter((item) => item.ernst === "fout")).toEqual([]);
    expect(gelezen).toEqual(rol);
    expect(tekst).toContain("Rol => Mol");
    expect(tekst).toContain("Hints => Kijk onder de tafel | Tel de stoelen");
  });

  test("meldt een ontbrekende speler, sessie of rol", () => {
    const { diagnoses } = parseRolBestand("# Rol\nVersie => 1\n");
    const codes = diagnoses.map((item) => item.code);
    expect(codes).toContain("ROL_SESSIE");
    expect(codes).toContain("ROL_SPELER");
    expect(codes).toContain("ROL_ROL");
  });

  test("een toekomstige versie waarschuwt maar blijft leesbaar", () => {
    const { rol, diagnoses } = parseRolBestand(
      "# Rol\nVersie => 2\nSessie => s\nSpeler => Noor\nRol => Mol\n",
    );
    expect(rol.rol).toBe("Mol");
    expect(
      diagnoses.some((item) => item.code === "ROL_TOEKOMSTIGE_VERSIE"),
    ).toBe(true);
  });

  test("JSON laat codes en geheimen standaard weg", () => {
    const rol = maakRol();
    const json = JSON.parse(rolNaarJson(rol)) as Record<string, unknown>;

    expect(json["formaat"]).toBe("widm-rol");
    expect(json["code"]).toBeUndefined();
    expect(json["geheimen"]).toBeUndefined();
    expect(json["hints"]).toEqual(rol.hints);

    const volledig = JSON.parse(
      rolNaarJson(rol, { metCode: true, metGeheimen: true }),
    ) as Record<string, unknown>;
    expect(volledig["code"]).toBe("ABC123");
    expect(volledig["geheimen"]).toEqual(rol.geheimen);
  });

  test("JSON leest terug zonder code en geheimen", () => {
    const { rol, diagnoses } = rolVanJson(rolNaarJson(maakRol()));
    expect(diagnoses.filter((item) => item.ernst === "fout")).toEqual([]);
    expect(rol.speler).toBe("Noor");
    expect(rol.rol).toBe("Mol");
    expect(rol.code).toBeUndefined();
    expect(rol.geheimen).toEqual([]);
    expect(ROL_JSON_SCHEMA.required).toContain("rol");
  });

  test("een verlopen of verkeerd codebestand noemt de juiste naam niet", () => {
    const rol = maakRol();
    const verlopen = controleerRol(rol, {
      nu: new Date("2026-12-08T00:00:00.000Z"),
    });
    expect(verlopen.ok).toBe(false);
    expect(verlopen.bericht).not.toContain("Noor");

    const verkeerd = controleerRol(rol, { code: "FOUT" });
    expect(verkeerd.ok).toBe(false);
    expect(verkeerd.code).toBe("VERKEERDE_CODE");
    expect(verkeerd.bericht).not.toContain("Noor");

    const sessie = controleerRol(rol, { sessieId: "andere-sessie" });
    expect(sessie.ok).toBe(false);
    expect(sessie.code).toBe("VERKEERDE_SESSIE");

    expect(controleerRol(rol, { code: "abc123" }).ok).toBe(true);
  });
});
