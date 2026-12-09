create extension if not exists pgcrypto;

create table if not exists public.sources (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  tier smallint not null check (tier between 1 and 4),
  badge text not null check (badge in ('Approved outlet', 'Coverage context', 'Primary source')),
  publisher_url text,
  feed_url text,
  feed_status text not null default 'not-verified'
    check (feed_status in ('verified-pending-terms', 'ready', 'not-verified', 'not-applicable', 'disabled')),
  approved boolean not null default true,
  ingestion_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (feed_url is null or feed_url like 'https://%')
);

create table if not exists public.story_clusters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  display_title text not null,
  title_fingerprint text unique,
  summary text,
  summary_status text not null default 'needs-review'
    check (summary_status in ('human', 'ai-assisted', 'needs-review', 'demo')),
  category text not null,
  tags text[] not null default '{}',
  label text not null check (label in ('BREAKING', 'ANALYSIS', 'OPINION', 'RESEARCH', 'PRESS RELEASE', 'EXPLAINER', 'UNCLASSIFIED', 'DEMO')),
  status text not null default 'pending-review'
    check (status in ('pending-review', 'published', 'hidden', 'flagged', 'demo')),
  is_demo boolean not null default false,
  featured boolean not null default false,
  reading_time_minutes integer check (reading_time_minutes between 1 and 120),
  search_document tsvector generated always as (
    setweight(to_tsvector('english'::regconfig, coalesce(display_title, '')), 'A') ||
    setweight(to_tsvector('english'::regconfig, coalesce(summary, '')), 'B') ||
    setweight(to_tsvector('english'::regconfig, coalesce(array_to_string(tags, ' '), '')), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'demo') = is_demo),
  check (
    status <> 'published' or (
      label not in ('UNCLASSIFIED', 'DEMO') and
      summary is not null and
      summary_status in ('human', 'ai-assisted')
    )
  )
);

create table if not exists public.source_articles (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.sources(id) on delete restrict,
  cluster_id uuid references public.story_clusters(id) on delete set null,
  external_id text,
  canonical_url text not null,
  title text not null,
  author text,
  published_at timestamptz,
  source_updated_at timestamptz,
  image_url text,
  image_credit text,
  is_primary boolean not null default false,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (canonical_url like 'https://%'),
  check (image_url is null or image_url like 'https://%'),
  unique (source_id, canonical_url)
);

create unique index if not exists source_articles_external_id_unique
  on public.source_articles (source_id, external_id)
  where external_id is not null;

create unique index if not exists source_articles_one_primary_per_cluster
  on public.source_articles (cluster_id)
  where is_primary and cluster_id is not null;

create index if not exists story_clusters_search_idx
  on public.story_clusters using gin (search_document);

create index if not exists story_clusters_published_idx
  on public.story_clusters (updated_at desc)
  where status = 'published' and not is_demo;

create index if not exists source_articles_cluster_idx
  on public.source_articles (cluster_id, published_at desc);

create table if not exists public.ingestion_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running'
    check (status in ('running', 'completed', 'partial', 'failed')),
  items_seen integer not null default 0 check (items_seen >= 0),
  items_added integer not null default 0 check (items_added >= 0),
  items_updated integer not null default 0 check (items_updated >= 0),
  error_count integer not null default 0 check (error_count >= 0)
);

create table if not exists public.ingestion_run_sources (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.ingestion_runs(id) on delete cascade,
  source_id uuid not null references public.sources(id) on delete restrict,
  status text not null check (status in ('completed', 'failed', 'skipped')),
  items_seen integer not null default 0 check (items_seen >= 0),
  error_code text,
  completed_at timestamptz not null default now(),
  unique (run_id, source_id)
);

create table if not exists public.editorial_events (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.story_clusters(id) on delete cascade,
  actor_id uuid,
  action text not null check (action in ('approve', 'feature', 'hide', 'flag', 'correct', 'update', 'merge')),
  note text,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger sources_set_updated_at
before update on public.sources
for each row execute function public.set_updated_at();

create trigger story_clusters_set_updated_at
before update on public.story_clusters
for each row execute function public.set_updated_at();

create trigger source_articles_set_updated_at
before update on public.source_articles
for each row execute function public.set_updated_at();

alter table public.sources enable row level security;
alter table public.story_clusters enable row level security;
alter table public.source_articles enable row level security;
alter table public.ingestion_runs enable row level security;
alter table public.ingestion_run_sources enable row level security;
alter table public.editorial_events enable row level security;

create policy "Public can read approved source names"
  on public.sources for select
  using (approved = true);

create policy "Public can read published non-demo stories"
  on public.story_clusters for select
  using (status = 'published' and is_demo = false);

create policy "Public can read sources for published non-demo stories"
  on public.source_articles for select
  using (
    exists (
      select 1
      from public.story_clusters
      where story_clusters.id = source_articles.cluster_id
        and story_clusters.status = 'published'
        and story_clusters.is_demo = false
    )
  );
