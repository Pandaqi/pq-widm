import type { WidmSessieBestand } from "./formaten/sessie";
import type { WidmPakket } from "./widm";
import type {
  DraaiboekStatus,
  SpelleiderDefinitie,
  SpelleiderState,
  SpelleiderTool,
} from "./spelleider";
import type { SpeelVoortgang } from "./voortgang";

/**
 * De vaste gegevens van het speelscherm. Pot, opdrachten en spelers staan op
 * één plek, zodat de home pagina en de losse panelen nooit iets anders zeggen.
 */
export interface DashboardOpdracht {
  nummer: number;
  id: string;
  naam: string;
  intro: string;
  tools: SpelleiderTool[];
  status: DraaiboekStatus;
}

export interface DashboardSpeler {
  naam: string;
  afgevallen: boolean;
}

export interface DashboardSamenvatting {
  naam: string;
  pakketNaam: string;
  pot: number;
  potDoel: number;
  spelers: DashboardSpeler[];
  afvallers: string[];
  opdrachten: DashboardOpdracht[];
  actief: DashboardOpdracht | null;
  volgende: DashboardOpdracht | null;
  /** Opdrachten die klaar zijn of bewust zijn overgeslagen. */
  klaar: number;
  totaal: number;
}

export interface DashboardInvoer {
  sessie: WidmSessieBestand;
  definitie?: SpelleiderDefinitie | null;
  state?: SpelleiderState | null;
  /** Terugval als het pakket geen spelleiderblok heeft. */
  pakket?: WidmPakket | null;
  /** De simpele start/stop-stand als het draaiboek niet loopt. */
  voortgang?: SpeelVoortgang | null;
  afvallers?: readonly string[];
}

/** De opdrachten uit het pakket, als er geen draaiboek is. */
function pakketOpdrachten(
  pakket: WidmPakket | null | undefined,
  voortgang: SpeelVoortgang | null = null,
) {
  return (pakket?.opdrachten ?? []).map((opdracht, index) => {
    const id = opdracht.id || `opdracht-${index + 1}`;
    return {
      nummer: index + 1,
      id,
      naam: opdracht.naam,
      intro: opdracht.intro ?? "",
      tools: opdracht.tools.map((tool) => ({
        id: tool.id,
        type: tool.type,
        naam:
          (typeof tool.waarden.naam === "string" &&
          tool.waarden.naam.trim()) ||
          tool.naam ||
          tool.typeNaam ||
          tool.type,
      })),
      status:
        voortgang?.statussen[id]?.status ?? ("teDoen" as const),
    };
  });
}

export function dashboardSamenvatting(
  invoer: DashboardInvoer,
): DashboardSamenvatting {
  const {
    sessie,
    definitie = null,
    state = null,
    pakket = null,
    voortgang = null,
  } = invoer;
  const afvallers = [...(invoer.afvallers ?? [])];
  const actiefId = state?.actief ?? voortgang?.actief ?? null;

  const bron =
    definitie && definitie.draaiboek.length > 0
      ? definitie.draaiboek.map((item, index) => ({
          nummer: index + 1,
          id: item.id,
          naam: item.naam,
          intro: item.intro,
          tools: item.tools,
          status:
            state?.draaiboek[item.id]?.status ??
            voortgang?.statussen[item.id]?.status ??
            ("teDoen" as const),
        }))
      : pakketOpdrachten(pakket, voortgang);

  const opdrachten = bron.map((item, index) => ({
    ...item,
    nummer: index + 1,
  }));

  const actief = opdrachten.find((item) => item.id === actiefId) ?? null;
  const actiefIndex = actief ? opdrachten.indexOf(actief) : -1;
  const volgende =
    opdrachten.find(
      (item, index) =>
        item.status === "teDoen" &&
        item.id !== actiefId &&
        index > actiefIndex,
    ) ?? null;

  const afgevallen = new Set(afvallers);

  return {
    naam: sessie.naam,
    pakketNaam: sessie.pakket.naam,
    pot: state?.pot ?? sessie.pot,
    potDoel: state?.potDoel ?? definitie?.potDoel ?? 0,
    spelers: sessie.spelers.map((speler) => ({
      naam: speler.naam,
      afgevallen: afgevallen.has(speler.naam),
    })),
    afvallers,
    opdrachten,
    actief,
    volgende,
    klaar: opdrachten.filter(
      (item) => item.status === "klaar" || item.status === "overgeslagen",
    ).length,
    totaal: opdrachten.length,
  };
}
