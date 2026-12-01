import {altaKeys, type AltaSheet} from '../../shared/altaSheet';
type Values = Record<string, any>;

export function prefillAlta(c:Values, group:Values, campaign:Values, company:Values, answers:Values): AltaSheet {
  const labor=c.hiring?.laborData ?? {}, account=c.salaryAccount ?? {};
  const opening=account.requestOpening || account.option==='REQUEST_OPENING';
  const known:Partial<Record<keyof AltaSheet,unknown>>={
    trainer:group.trainerName || c.training?.trainerName, company:company.legalName || labor.company || campaign.company || group.company,
    campaign:group.product || labor.campaignOrArea || c.campaignName || group.campaignName, supervisor:labor.assignedSupervisor,
    dni:c.dni || answers.documentNumber, name:c.fullName, phone:c.phone, management:labor.modality || c.workModality || campaign.managementType,
    salary:labor.remuneration || labor.baseSalary || campaign.salaryBase || '', workday:c.workSchedule || answers.workday,
    schedule:campaign.shift || answers.availability, trainingDate:c.training?.startDate || group.startDate,
    ojtStart:c.ojt?.startDate || group.ojtStartDate, ojtEnd:c.ojt?.endDate || group.ojtEndDate,
    days:group.totalDays && group.ojtTotalDays ? Number(group.totalDays)+Number(group.ojtTotalDays) : '',
    signatureDate:c.hiring?.contract?.signedDate, birthDate:c.birthDate || answers.birthDate,
    birthplace:answers.birthplace, sex:answers.sex, civil:answers.maritalStatus,
    address:c.address || answers.addressReference, email:c.email, payment:answers.contractType,
    enrolled:answers.pensionEnrollment, pension:answers.pensionRegime, bank:account.bankOtherName || account.bank,
    account:opening?'CREAR':account.accountNumber, cci:opening?'CREAR':account.cci, education:answers.education
  };
  return Object.fromEntries(altaKeys.map(key=>[key,String(c.hiring?.altaSheet?.[key] ?? known[key] ?? '').trim()])) as AltaSheet;
}
