import { ServiceType } from '../enums/appointment.enum';

/** Default avg service duration per lane — replace with historical data later. */
export const DEFAULT_SERVICE_TIMES: Record<ServiceType, number> = {
  [ServiceType.VIDANGE]: 20,
  [ServiceType.LAVAGE]: 15,
  [ServiceType.CONTROLE_TECHNIQUE]: 30,
};

export const TICKET_PREFIX: Record<ServiceType, string> = {
  [ServiceType.VIDANGE]: 'V',
  [ServiceType.LAVAGE]: 'L',
  [ServiceType.CONTROLE_TECHNIQUE]: 'C',
};
