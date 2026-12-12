import { idAuth } from "./auth";
import { idChartOfAccount } from "./chartOfAccount";
import { idCommonErrors } from "./errors";
import { idLoanProduct } from "./loanProduct";
import { idMember } from "./member";
import { idNavigation } from "./navigation";
import { idOfficer } from "./officer";
import { idPosition } from "./position";
import { idProfile } from "./profile";
import { idRole } from "./role";
import { idSavingsAccount } from "./savingsAccount";
import { idSavingsProduct } from "./savingsProduct";
import { idShared } from "./shared";
import { idUser } from "./user";

// prettier-ignore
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
  shared: idShared,
  navigation: idNavigation,
  auth: idAuth,
  role: idRole,
  user: idUser,
  member: idMember,
  position: idPosition,
  profile: idProfile,
  officer: idOfficer,
  savingsProduct: idSavingsProduct,
  savingsAccount: idSavingsAccount,
  loanProduct: idLoanProduct,
  chartOfAccount: idChartOfAccount,
};

export {
  idAuth,
  idChartOfAccount,
  idCommonErrors,
  idLoanProduct,
  idMember,
  idNavigation,
  idOfficer,
  idPosition,
  idProfile,
  idRole,
  idSavingsAccount,
  idSavingsProduct,
  idShared,
  idUser,
};
