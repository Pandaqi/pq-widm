import type { ToolSchema } from "../../core/types";

export const timerSchema: ToolSchema = {
  sleutels: {
    duur: { type: "duur", label: "Duur", default: "5m" },
    aftellen: { type: "jaNee", label: "Aftellen", default: true },
    interactief: {
      type: "keuze",
      label: "Interactief",
      waarden: ["nee", "stop", "ja"],
      default: "stop",
    },
  },
  records: {},
};
