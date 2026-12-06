import { describe, expect, test } from "bun:test";
import {
  leesVormConceptWaarde,
  vormConceptWaarde,
} from "../src/app/editor-opslag";

describe("vormconcept bewaren", () => {
  test("een echte wijziging wordt bewaard en teruggelezen", () => {
    const ruw = vormConceptWaarde("basis", "canoniek");
    expect(ruw).not.toBeNull();
    expect(leesVormConceptWaarde(ruw)).toEqual({
      basis: "basis",
      vorm: "canoniek",
    });
  });

  test("een lege of gelijke vorm wordt niet bewaard", () => {
    expect(vormConceptWaarde("basis", "basis")).toBeNull();
    expect(vormConceptWaarde("basis", "")).toBeNull();
    expect(leesVormConceptWaarde(null)).toBeNull();
  });

  test("kapotte of onvolledige opslag wordt genegeerd", () => {
    expect(leesVormConceptWaarde("geen json")).toBeNull();
    expect(leesVormConceptWaarde('{"basis":"a"}')).toBeNull();
    expect(leesVormConceptWaarde('{"basis":"a","vorm":3}')).toBeNull();
  });
});
