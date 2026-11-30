import type { APIRoute } from "astro";
import {
  getLogCommitHash,
  renderMarkdownLog,
} from "../data/defensive-coscaling";

export const GET: APIRoute = () => {
  const md = renderMarkdownLog(getLogCommitHash());
  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
