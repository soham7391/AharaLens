import type {ScanAnalysisReport} from '../types/ayurveda';
import {monthBounds, type LogEntry} from '../utils/monthlyScans';

// Only the current page owns these reports. No storage or account identifiers.
export const reports = new Map<string, ScanAnalysisReport>();
export async function listMonth(_uid: string, year: number, month: number): Promise<LogEntry[]> {
  const [from,to] = monthBounds(year,month);
  return Array.from(reports.values()).filter(r => {
    const date = new Date(r.createdAt);
    return date >= from && date < to;
  }).map(r => ({
    id:r.id, product:r.productName, date:r.createdAt, ingredients:r.confirmedIngredients,
    allergy:r.alerts.some(a=>a.severity==='allergy'),
    crossContact:r.alerts.some(a=>a.severity==='cross_contact'),
    sample:r.sourceType==='sample_preset', incomplete:false,
  }));
}
