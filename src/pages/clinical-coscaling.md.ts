import type { APIRoute } from "astro";
import {
  getClinicalLogCommitHash,
  renderClinicalMarkdownLog,
} from "../data/clinical-coscaling";

export const GET: APIRoute = () => {
  const md = renderClinicalMarkdownLog(getClinicalLogCommitHash());
  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
