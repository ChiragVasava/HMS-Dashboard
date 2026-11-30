import { assertSameHospital, hospitalWhere } from '../src/common/tenant-scope';

describe('hospital isolation', () => {
  it('always adds the authenticated hospital to a query', () => { expect(hospitalWhere({ hospitalId: 'hospital-a' }, { status: 'ACTIVE' })).toEqual({ status: 'ACTIVE', hospitalId: 'hospital-a' }); });
  it('rejects a record belonging to another hospital', () => { expect(() => assertSameHospital({ hospitalId: 'hospital-a' }, 'hospital-b')).toThrow('Cross-hospital access denied'); });
  it('allows records in the same hospital', () => { expect(() => assertSameHospital({ hospitalId: 'hospital-a' }, 'hospital-a')).not.toThrow(); });
});
