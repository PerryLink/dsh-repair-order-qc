export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface RepairOrderPayload {
  workOrderId?: string;
  faultDiagnosis?: string;
  partsRecorded?: boolean;
  postRepairTestPassed?: boolean;
  inspectorSigned?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-repair-order-qc';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const REPAIR_ORDER_QC_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'ROQ-001',
    title: '维修工单故障诊断与备件记录完整性校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-15',
  },
  {
    ruleId: 'ROQ-002',
    title: '修后复测与质检员签字放行校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-15',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluateRepairOrderQc(
  payload: RepairOrderPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];

  if (!payload.workOrderId || !payload.faultDiagnosis || !payload.partsRecorded) {
    findings.push({
      ruleId: 'ROQ-001',
      title: '维修工单故障诊断与备件记录完整性校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'workOrderId',
      message: '工单号、故障原因诊断或更换备件清单记录不完整。',
    });
  }

  if (!payload.postRepairTestPassed || !payload.inspectorSigned) {
    findings.push({
      ruleId: 'ROQ-002',
      title: '修后复测与质检员签字放行校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'postRepairTestPassed',
      message: '修后功能复测未通过或缺少质检员签字确认，禁止放行交付。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-repair-order-qc',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(REPAIR_ORDER_QC_RULES, now),
    findings,
    disclaimer: '本结果仅为维修工单质检表单预检参考，设备投运须经现场验收确认。',
  };
}
