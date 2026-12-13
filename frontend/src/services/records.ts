/**
 * The only place the interface gets data from.
 * Replace the bodies with API calls when the backend exists.
 */
import { REPORTS, RESULTS, TIMELINE } from '../data/sample'

export interface RecordsService {
  listReports(): typeof REPORTS
  listResults(): typeof RESULTS
  listTimeline(): typeof TIMELINE
}

export const records: RecordsService = {
  listReports: () => REPORTS,
  listResults: () => RESULTS,
  listTimeline: () => TIMELINE,
}
