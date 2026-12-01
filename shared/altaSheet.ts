export const altaLabels = {
  trainer:'Formador', company:'Razón social', campaign:'Campaña', supervisor:'Supervisor',
  dni:'DNI', name:'Nombres y apellidos', phone:'Celular', management:'Gestión',
  salary:'Salario mensual (S/)', workday:'Modalidad / jornada', schedule:'Horario de gestión',
  trainingDate:'Fecha de capacitación', ojtStart:'Inicio de OJT', ojtEnd:'Fin de OJT',
  days:'CAPA + OJT (días)', signatureDate:'Fecha de firma de contrato', birthDate:'Fecha de nacimiento',
  birthplace:'Departamento / provincia / distrito de nacimiento', sex:'Sexo', civil:'Estado civil',
  address:'Dirección', email:'Correo', payment:'Forma de pago', enrolled:'Inscrito en ONP o AFP',
  pension:'Régimen', bank:'Banco', account:'N.º de cuenta', cci:'N.º de CCI', education:'Nivel educativo'
} as const;

export type AltaKey = keyof typeof altaLabels;
export type AltaSheet = Record<AltaKey,string>;
export const altaKeys = Object.keys(altaLabels) as AltaKey[];
export const altaDates: AltaKey[] = ['trainingDate','ojtStart','ojtEnd','signatureDate','birthDate'];

export function validateAlta(input:unknown): string | null {
  const sheet = input as Partial<AltaSheet> | null;
  for (const key of altaKeys) {
    const value = sheet?.[key];
    if (typeof value !== 'string' || !value.trim() || value.length > 350) return 'Completa el campo ' + altaLabels[key] + '.';
    if (altaDates.includes(key) && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10)!==value)) return 'Revisa la fecha de ' + altaLabels[key] + '.';
  }
  const s = sheet as AltaSheet;
  if (!/^\d{8}$/.test(s.dni)) return 'El DNI debe tener 8 dígitos.';
  if (!/^\+?\d{9,15}$/.test(s.phone.replace(/[ ()-]/g,''))) return 'Revisa el celular.';
  if (!/^\S+@\S+\.\S+$/.test(s.email)) return 'Revisa el correo.';
  if (!/^\d+(\.\d{1,2})?$/.test(s.salary) || Number(s.salary)<=0) return 'Indica un salario mayor a cero.';
  if (!/^[1-9]\d*$/.test(s.days)) return 'Indica los días de capacitación y OJT.';
  if (s.ojtEnd<s.ojtStart) return 'El fin de OJT debe ser igual o posterior al inicio.';
  if (s.account.toUpperCase()==='CREAR' && s.cci.toUpperCase()==='CREAR') return null;
  if (!/^\d{6,25}$/.test(s.account) || !/^\d{20}$/.test(s.cci)) return 'Revisa la cuenta y el CCI de 20 dígitos, o indica CREAR en ambos.';
  return null;
}
