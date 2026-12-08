export {
  isTestAntwoordGoed,
  juisteAntwoordTekst,
  normaliseerTestAntwoord,
} from "./antwoord";
export {
  isTestProjectie,
  isTestSessie,
  isTestSpelerStand,
  leesTestSessie,
  maakTestProjectie,
  testDefinitieVanTool,
  testenUitPakket,
  vindTest,
} from "./definitie";
export { gebruiktTroeven, magTroef, scoreTest } from "./score";
export {
  codeerLosTest,
  leesLosTest,
  maakLosTest,
  type LosTest,
} from "./los";
export {
  maakOfflineResultaat,
  maakTestResultaat,
  scoreIngezondenResultaat,
} from "./resultaat";
export { berekenUitslag, maakUitslagProjectie } from "./uitslag";
export type {
  TestAntwoord,
  TestAntwoordUitslag,
  TestDefinitie,
  TestImportUitkomst,
  TestModus,
  TestOnthul,
  TestProjectie,
  TestScore,
  TestSessie,
  TestSpellenBezit,
  TestSpelerStand,
  TestTroef,
  TestUitslag,
  TestUitslagProjectie,
  TestUitslagRegel,
  TestVraag,
  TestVraagAnalyse,
  TestVraagProjectie,
  TestVraagType,
  TestWinst,
} from "./types";
export {
  isSpellenTroef,
  legeTestStand,
  SPELLEN_TROEVEN,
} from "./types";
