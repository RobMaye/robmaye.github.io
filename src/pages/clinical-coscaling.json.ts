import type { APIRoute } from "astro";
import {
  CLINICAL_LOG_ENTRIES,
  CLINICAL_LOG_META,
  DATA_FILE_PATH,
  EVERGREEN_EVIDENCE_BASELINE,
  REPO_URL,
  SITE_URL,
  getClinicalContentHash,
  getClinicalCounts,
  getClinicalEntryHash,
  getClinicalHeadlineStatus,
  getClinicalLogCommitHash,
} from "../data/clinical-coscaling";

export const GET: APIRoute = () => {
  const commit = getClinicalLogCommitHash() ?? null;
  const status = getClinicalHeadlineStatus();

  const payload = {
    schema: CLINICAL_LOG_META.schema,
    revision: CLINICAL_LOG_META.revision,
    contentHash: getClinicalContentHash(),
    title: CLINICAL_LOG_META.title,
    canonicalUrl: `${SITE_URL}/clinical-coscaling`,
    markdownUrl: `${SITE_URL}/clinical-coscaling.md`,
    lastUpdated: CLINICAL_LOG_META.lastUpdated,
    commit,
    changelogUrl: `${REPO_URL}/commits/master/${DATA_FILE_PATH}`,
    statusLabel: status.label,
    statusLine: status.line,
    evidenceBaseline: EVERGREEN_EVIDENCE_BASELINE,
    counts: getClinicalCounts(),
    entries: CLINICAL_LOG_ENTRIES.map((e) => ({
      ...e,
      hash: getClinicalEntryHash(e),
    })),
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
