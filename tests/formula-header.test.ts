import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'

const root = new URL('../', import.meta.url)
const ruleset = loadRuleset(readFileSync(new URL('rules/repair-order-qc.yaml', root), 'utf8'))
const options = { plugin: 'dsh-repair-order-qc', checkedAt: '2026-12-14T00:00:00.000Z', disabledRules: [], onlyRules: ['RO-004'] }

describe('formula header regression', () => {
  it('checks a header-only aggregate once, not once per row', () => {
    const material = {
      total: '560',
      partsTotal: '360',
      laborTotal: '340',
      discount: '0',
      rows: [
        { 工单号: 'WX-1', 项目名称: '前制动片', 数量: '1', 单价: '100', 金额: '100' },
        { 工单号: 'WX-2', 项目名称: '机油', 数量: '1', 单价: '100', 金额: '100' },
      ],
    }
    const report = runCheck(parseMaterial(JSON.stringify(material), 'inline'), ruleset, options)
    const issues = report.issues.filter((issue) => issue.ruleId === 'RO-004')
    expect(issues).toHaveLength(1)
    expect(issues[0]?.locator.row).toBeUndefined()
    expect(issues[0]?.found).toContain('表头')
  })

  it('uses row-level figures when the row carries them', () => {
    const material = {
      total: '999',
      partsTotal: '1',
      laborTotal: '1',
      discount: '0',
      rows: [
        { 工单号: 'WX-1', 项目名称: '前制动片', 配件费合计: '360', 工时费合计: '200', 折扣: '0', 结算总额: '560' },
      ],
    }
    const report = runCheck(parseMaterial(JSON.stringify(material), 'inline'), ruleset, options)
    expect(report.issues.filter((issue) => issue.ruleId === 'RO-004')).toHaveLength(0)
  })
})
