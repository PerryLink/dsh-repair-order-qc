import { describe, it, expect } from 'vitest';
import {
  evaluateRepairOrderQc,
  checkRuleFreshness,
  REPAIR_ORDER_QC_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-repair-order-qc v2 compliance module', () => {
  it('passes complete repair order with post-repair test and sign-off', () => {
    const res = evaluateRepairOrderQc(
      {
        workOrderId: 'WO-2026-3310',
        faultDiagnosis: '主轴轴承磨损导致异响',
        partsRecorded: true,
        postRepairTestPassed: true,
        inspectorSigned: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags missing parts record and unsigned post-repair test', () => {
    const res = evaluateRepairOrderQc(
      {
        workOrderId: 'WO-2026-3311',
        faultDiagnosis: '电源模块故障',
        partsRecorded: false,
        postRepairTestPassed: false,
        inspectorSigned: false,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.filter((f) => f.severity === 'error')).toHaveLength(2);
  });

  it('flags stale medium-volatility rules beyond 180 days', () => {
    const warnings = checkRuleFreshness(REPAIR_ORDER_QC_RULES, new Date('2027-07-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('180');
  });
});
