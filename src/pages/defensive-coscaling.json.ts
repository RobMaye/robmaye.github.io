import type { APIRoute } from "astro";
import {
  DATA_FILE_PATH,
  EVERGREEN_FAMILY_BASELINE,
  LOG_ENTRIES,
  LOG_META,
  REPO_URL,
  SITE_URL,
  getContentHash,
  getCounts,
  getEntryHash,
  getFamilyStatus,
  getLogCommitHash,
} from "../data/defensive-coscaling";

export const GET: APIRoute = () => {
  const commit = getLogCommitHash() ?? null;
  const family = getFamilyStatus();

  const payload = {
    schema: LOG_META.schema,
    revision: LOG_META.revision,
    contentHash: getContentHash(),
    title: LOG_META.title,
    canonicalUrl: `${SITE_URL}/defensive-coscaling`,
    markdownUrl: `${SITE_URL}/defensive-coscaling.md`,
    lastUpdated: LOG_META.lastUpdated,
    commit,
    changelogUrl: `${REPO_URL}/commits/master/${DATA_FILE_PATH}`,
    familyActionNeeded: family.actionNeeded,
    familyStatusLine: family.line,
    familyUpdates: family.updates,
    familyBaseline: EVERGREEN_FAMILY_BASELINE,
    counts: getCounts(),
    entries: LOG_ENTRIES.map((e) => ({
      ...e,
      hash: getEntryHash(e),
    })),
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
