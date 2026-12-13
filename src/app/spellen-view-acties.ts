import {
  maakVeiling,
  type SpellenState,
} from "../core/spellen";

export function formateerGeld(waarde: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(waarde);
}

export function nieuweVeilingState(
  stand: SpellenState,
  naam: string,
): SpellenState {
  return maakVeiling(stand, {
    naam,
    kavel: "Joker",
    startbod: 100,
    stap: 50,
    gesloten: false,
  });
}

/**
 * De losse spellendelen delen één stand. Een deel dat later opent, brengt zijn
 * eigen records mee. Deze functie vult alleen wat nog ontbreekt, zodat een
 * bestaande veiling of koffer nooit dubbel komt te staan.
 */
export function vulSpellenAan(
  stand: SpellenState,
  basis: SpellenState,
): SpellenState {
  const ids = new Set<string>([
    ...stand.veilingen.map((item) => item.id),
    ...stand.koffers.map((item) => item.id),
    ...stand.bommen.map((item) => item.id),
    ...stand.dilemmas.map((item) => item.id),
  ]);

  function nieuwId(basisId: string): string {
    let nummer = 2;
    let id = `${basisId}-extra`;
    while (ids.has(id)) {
      id = `${basisId}-extra-${nummer}`;
      nummer += 1;
    }
    ids.add(id);
    return id;
  }

  const veilingen = [
    ...stand.veilingen,
    ...basis.veilingen
      .filter(
        (item) =>
          !stand.veilingen.some((bestaand) => bestaand.naam === item.naam),
      )
      .map((item) => ({ ...item, id: nieuwId(item.id) })),
  ];
  const koffers = [
    ...stand.koffers,
    ...basis.koffers
      .filter(
        (item) =>
          !stand.koffers.some((bestaand) => bestaand.naam === item.naam),
      )
      .map((item) => ({ ...item, id: nieuwId(item.id) })),
  ];
  const bommen = [
    ...stand.bommen,
    ...basis.bommen
      .filter(
        (item) =>
          !stand.bommen.some((bestaand) => bestaand.naam === item.naam),
      )
      .map((item) => ({ ...item, id: nieuwId(item.id) })),
  ];
  const dilemmas = [
    ...stand.dilemmas,
    ...basis.dilemmas
      .filter(
        (item) =>
          !stand.dilemmas.some((bestaand) => bestaand.naam === item.naam),
      )
      .map((item) => ({ ...item, id: nieuwId(item.id) })),
  ];
  const penningmeester = stand.penningmeester || basis.penningmeester;
  const afgevallen =
    stand.afgevallen.length === 0 && basis.afgevallen.length > 0
      ? basis.afgevallen
      : stand.afgevallen;
  const inzetBedrag = stand.inzetBedrag || basis.inzetBedrag;

  const onveranderd =
    veilingen.length === stand.veilingen.length &&
    koffers.length === stand.koffers.length &&
    bommen.length === stand.bommen.length &&
    dilemmas.length === stand.dilemmas.length &&
    penningmeester === stand.penningmeester &&
    afgevallen === stand.afgevallen &&
    inzetBedrag === stand.inzetBedrag;
  if (onveranderd) return stand;

  return {
    ...stand,
    veilingen,
    koffers,
    bommen,
    dilemmas,
    penningmeester,
    afgevallen,
    inzetBedrag,
    revisie: stand.revisie + 1,
  };
}
