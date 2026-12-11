import type { idCommonErrors } from "./id/errors";
import type { idErrors, idLocale } from "./id";

export type Locale = "id";

export type LocaleDictionary = typeof idLocale;
export type ErrorDictionary = typeof idErrors;
export type CommonErrorDictionary = typeof idCommonErrors;
