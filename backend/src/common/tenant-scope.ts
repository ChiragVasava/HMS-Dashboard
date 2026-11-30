export type TenantContext = { hospitalId: string };

export function hospitalWhere(context: TenantContext, where: Record<string, unknown> = {}) {
  return { ...where, hospitalId: context.hospitalId };
}

export function assertSameHospital(context: TenantContext, hospitalId: string): void {
  if (context.hospitalId !== hospitalId) throw new Error('Cross-hospital access denied');
}
