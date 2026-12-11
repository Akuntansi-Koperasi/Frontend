import { idCommonErrors } from "./errors";

export const idErrors = {
  apiMessages: {
    ...idCommonErrors.apiMessages,
  },
  errorCodes: {
    ...idCommonErrors.errorCodes,
  },
  httpStatus: idCommonErrors.httpStatus,
  defaultMessage: idCommonErrors.defaultMessage,
};

export const idLocale = {
  errors: idErrors,
  commonErrors: idCommonErrors,
};

export { idCommonErrors };
