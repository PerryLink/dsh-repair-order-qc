import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'

const pack = readFileSync(new URL('../rules/repair-order-qc.yaml', import.meta.url), 'utf8')
const ruleset = loadRuleset(pack)
const options = { plugin: 'dsh-repair-order-qc', checkedAt: '2026-12-14T00:00:00.000Z', disabledRules: [], onlyRules: ['RO-006'] }
function issues(material: unknown) {
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), ruleset, options).issues.filter((issue) => issue.ruleId === 'RO-006')
}

describe('RO-006 order number uniqueness within one item', () => {
  it('allows one order number across different item lines', () => {
    const material = { rows: [
      { 工单号: 'WX-1', 项目名称: '前制动片' },
      { 工单号: 'WX-1', 项目名称: '制动液' },
    ] }
    expect(issues(material)).toHaveLength(0)
  })
  it('reports the same order number twice for the same item', () => {
    const material = { rows: [
      { 工单号: 'WX-1', 项目名称: '前制动片' },
      { 工单号: 'WX-1', 项目名称: '前制动片' },
    ] }
    expect(issues(material)).toHaveLength(1)
  })
})
