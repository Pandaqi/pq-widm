/**
 * Buildvlaggen. De build vervangt ze door `true` of `false`; de dev-server zet
 * ze in `index.html` op true voordat de app start. Zo kan dezelfde code zonder
 * runtime-instellingen per build worden samengesteld.
 */
declare const __PQ_EDITOR__: boolean;
declare const __PQ_THEMA__: boolean;
declare const __PQ_WIZARD__: boolean;
declare const __PQ_HELP__: boolean;
declare const __PQ_CODE__: boolean;
declare const __PQ_TIMER__: boolean;
declare const __PQ_EXECUTIE__: boolean;
declare const __PQ_PORTOFOON__: boolean;
declare const __PQ_HOOFDKWARTIER__: boolean;
declare const __PQ_MOL__: boolean;
declare const __PQ_SPELLEN__: boolean;
declare const __PQ_SPEURTOCHT__: boolean;
declare const __PQ_FOTO__: boolean;
declare const __PQ_VIDEO__: boolean;
declare const __PQ_KNOP__: boolean;
declare const __PQ_BIECHT__: boolean;
declare const __PQ_MOLBOEKJE__: boolean;
declare const __PQ_HINTS__: boolean;
declare const __PQ_MEDIA__: boolean;
declare const __PQ_OPDRACHTEN__: boolean;
declare const __PQ_PRODUCTIE__: boolean;
declare const __PQ_PAD_ROUTER__: boolean;
/** Alleen de talen die deze build meeneemt. */
declare const __PQ_HEEFT_EN__: boolean;
declare const __PQ_TALEN__: string[];

/** De app-versie uit package.json, ingevuld door de build. */
declare const __PQ_VERSIE__: string;
