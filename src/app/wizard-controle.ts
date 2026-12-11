import { t } from "../core/i18n";
import { toolNaam } from "../tools/meta-teksten";
import {
  FORMAAT_TOOLS,
  type WidmPakket,
  type WidmTool,
} from "../core/widm";

export interface ControleTool {
  naam: string;
  detail: string;
  klaar: boolean;
  ontbreekt?: string;
}

export interface ControleOpdracht {
  naam: string;
  tools: ControleTool[];
  waarschuwingen: string[];
}

export interface Controle {
  spelers: string[];
  opdrachten: ControleOpdracht[];
  duur: number;
  pot: number;
  waarschuwingen: string[];
}

/** Korte duur voor het controle-overzicht: 90 minuten wordt `1u 30m`. */
export function duurTekst(milliseconden: number): string {
  if (!Number.isFinite(milliseconden) || milliseconden <= 0) return "0m";
  const minuten = Math.max(1, Math.round(milliseconden / 60_000));
  const uren = Math.floor(minuten / 60);
  const rest = minuten % 60;
  if (uren === 0) return `${rest}m`;
  return rest === 0 ? `${uren}u` : `${uren}u ${rest}m`;
}

function toolSoort(type: string): { meervoud: string; leeg: string } {
  if (type === "test") {
    return {
      meervoud: t("wizard.controle.vragen"),
      leeg: t("wizard.controle.nogGeenVragen"),
    };
  }
  if (type === "code") {
    return {
      meervoud: t("wizard.controle.codes"),
      leeg: t("wizard.controle.nogGeenCodes"),
    };
  }
  if (type === "schermen") {
    return {
      meervoud: t("wizard.controle.scenes"),
      leeg: t("wizard.controle.nogGeenScenes"),
    };
  }
  return {
    meervoud: t("wizard.controle.onderdelen"),
    leeg: t("wizard.controle.nogGeenOnderdelen"),
  };
}

function toolControle(tool: WidmTool): ControleTool {
  const naam =
    tool.naam.trim() || tool.typeNaam.trim() || toolNaam(tool.type) || tool.type;

  if (tool.type === "timer") {
    const waarde = tool.waarden.duur;
    if (typeof waarde === "number" && Number.isFinite(waarde) && waarde > 0) {
      return {
        naam,
        detail: t("wizard.controle.timerDuur", { duur: duurTekst(waarde) }),
        klaar: true,
      };
    }
    return {
      naam,
      detail: t("wizard.controle.timerZonderDuur"),
      klaar: false,
      ontbreekt: t("wizard.controle.duurOntbreekt"),
    };
  }

  const schema = FORMAAT_TOOLS.find((item) => item.id === tool.type)?.schema;
  const heeftRecords = schema
    ? Object.keys(schema.records).length > 0
    : false;
  const soort = toolSoort(tool.type);
  if (heeftRecords) {
    const aantal = tool.records.length;
    if (aantal > 0) {
      return {
        naam,
        detail: `${aantal} ${soort.meervoud}`,
        klaar: true,
      };
    }
    return {
      naam,
      detail: soort.leeg,
      klaar: false,
      ontbreekt: soort.meervoud,
    };
  }

  return {
    naam,
    detail: t("wizard.controle.standaard"),
    klaar: true,
  };
}

/** Bouwt het controle-overzicht van de laatste wizardstap. */
export function maakControle(
  pakket: WidmPakket,
  spelers: readonly string[],
  dubbeleSpelers: readonly string[],
  standaardDuur = 0,
): Controle {
  const dubbele = [...new Set(dubbeleSpelers)];
  const waarschuwingen: string[] = [];

  if (spelers.length < 2) {
    waarschuwingen.push(t("wizard.controle.weinigSpelers"));
  }
  if (dubbele.length > 0) {
    waarschuwingen.push(
      t("wizard.controle.dubbeleSpelers", { namen: dubbele.join(", ") }),
    );
  }

  const opdrachten = pakket.opdrachten.map((opdracht): ControleOpdracht => {
    const eigen: string[] = [];
    const tools = opdracht.tools.map(toolControle);
    if (tools.length === 0) {
      eigen.push(
        t("wizard.controle.opdrachtZonderTools", { naam: opdracht.naam }),
      );
    }

    const perType = new Map<string, { naam: string; aantal: number }>();
    for (const tool of opdracht.tools) {
      const bestaand = perType.get(tool.type);
      perType.set(tool.type, {
        naam: tool.naam || toolNaam(tool.type),
        aantal: (bestaand?.aantal ?? 0) + 1,
      });
    }
    for (const item of perType.values()) {
      if (item.aantal > 1) {
        eigen.push(
          t("wizard.controle.dubbeleTool", { naam: item.naam }),
        );
      }
    }

    for (const tool of tools) {
      if (tool.klaar || !tool.ontbreekt) continue;
      eigen.push(
        t("wizard.controle.toolNietIngesteld", {
          naam: tool.naam,
          detail: tool.ontbreekt,
        }),
      );
    }
    waarschuwingen.push(...eigen);
    return { naam: opdracht.naam, tools, waarschuwingen: eigen };
  });

  const pot = pakket.opdrachten.reduce(
    (som, opdracht) =>
      som + (typeof opdracht.pot === "number" ? opdracht.pot : 0),
    0,
  );

  return {
    spelers: [...spelers],
    opdrachten,
    duur: pakket.duur ?? standaardDuur,
    pot,
    waarschuwingen,
  };
}
