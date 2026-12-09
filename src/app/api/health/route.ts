import { enabledFeeds } from "@/config/sources";

export function GET() {
  return Response.json({
    status: "ok",
    mode: enabledFeeds.length > 0 ? "source-configured" : "demo",
    liveFeeds: enabledFeeds.length > 0,
    enabledFeedCount: enabledFeeds.length,
    databaseConfigured: Boolean(
      process.env.SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    ),
    editorialAuthConfigured: Boolean(
      process.env.SUPABASE_URL &&
        process.env.SUPABASE_ANON_KEY &&
        process.env.EDITORIAL_ADMIN_EMAILS,
    ),
    ingestionSecretConfigured: Boolean(process.env.CRON_SECRET),
  });
}
