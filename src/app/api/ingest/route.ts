import { enabledFeeds } from "@/config/sources";
import {
  createIngestionRun,
  finishIngestionRun,
  runIngestion,
} from "@/lib/ingest/rss";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return Response.json(
      { error: "Ingestion is disabled until CRON_SECRET is configured." },
      { status: 503 },
    );
  }

  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (enabledFeeds.length === 0) {
    return Response.json(
      { error: "No feeds have cleared terms review and been enabled in the source registry." },
      { status: 503 },
    );
  }

  if (
    !process.env.SUPABASE_URL ||
    !(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)
  ) {
    return Response.json(
      {
        error:
          "Ingestion requires SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY).",
      },
      { status: 503 },
    );
  }

  try {
    const runId = await createIngestionRun();
    const result = await runIngestion(runId, enabledFeeds);
    const failedFeeds = result.results.filter((feed) => feed.status === "failed").length;
    const status =
      failedFeeds === 0
        ? "completed"
        : failedFeeds === result.results.length
          ? "failed"
          : "partial";

    await finishIngestionRun(runId, {
      status,
      itemsAdded: result.itemsAdded,
      itemsSeen: result.itemsSeen,
      errorCount: failedFeeds,
    });

    return Response.json({
      runId,
      status,
      feedsAttempted: result.results.length,
      feedsFailed: failedFeeds,
      itemsSeen: result.itemsSeen,
      itemsAdded: result.itemsAdded,
      results: result.results,
    });
  } catch (error) {
    console.error("Scheduled ingestion failed:", error);
    return Response.json(
      { error: "Ingestion failed. Review server logs for the run details." },
      { status: 500 },
    );
  }
}
