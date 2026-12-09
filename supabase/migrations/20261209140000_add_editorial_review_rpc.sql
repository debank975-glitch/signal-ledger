create or replace function public.publish_editorial_story(
  p_story_id uuid,
  p_action text,
  p_actor_id uuid,
  p_title text default null,
  p_summary text default null,
  p_category text default null,
  p_label text default null,
  p_summary_status text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_action is null or p_action not in ('approve', 'hide', 'restore') then
    raise exception 'Unsupported editorial action.';
  end if;

  if p_action = 'approve' then
    if length(trim(coalesce(p_title, ''))) not between 1 and 240
      or length(trim(coalesce(p_summary, ''))) not between 1 and 600
      or length(trim(coalesce(p_category, ''))) = 0
      or trim(p_category) not in (
        'AI & Machine Learning',
        'Generative AI',
        'Big Tech',
        'Startups & Funding',
        'Cybersecurity',
        'Robotics',
        'Gadgets & Reviews',
        'Space & Science',
        'Policy & Regulation',
        'Africa Tech'
      )
      or p_label is null
      or p_label not in ('BREAKING', 'ANALYSIS', 'OPINION', 'RESEARCH', 'PRESS RELEASE', 'EXPLAINER')
      or p_summary_status is null
      or p_summary_status not in ('human', 'ai-assisted')
    then
      raise exception 'Editorial fields are incomplete or invalid.';
    end if;

    if not exists (
      select 1
      from public.source_articles
      where cluster_id = p_story_id
    ) then
      raise exception 'A story must have a source article before publication.';
    end if;

    update public.story_clusters
    set display_title = trim(p_title),
        summary = trim(p_summary),
        category = trim(p_category),
        label = p_label,
        summary_status = p_summary_status,
        status = 'published'
    where id = p_story_id
      and status = 'pending-review'
      and is_demo = false;
  elsif p_action = 'hide' then
    update public.story_clusters
    set status = 'hidden'
    where id = p_story_id
      and status = 'pending-review'
      and is_demo = false;
  else
    update public.story_clusters
    set status = 'pending-review'
    where id = p_story_id
      and status = 'hidden'
      and is_demo = false;
  end if;

  if not found then
    raise exception 'Story is missing or is no longer pending review.';
  end if;

  insert into public.editorial_events (cluster_id, actor_id, action, note)
  values (
    p_story_id,
    p_actor_id,
    case when p_action = 'restore' then 'update' else p_action end,
    case
      when p_action = 'approve' then 'Summary status: ' || p_summary_status
      when p_action = 'restore' then 'Restored to review queue'
      else null
    end
  );
end;
$$;

revoke all on function public.publish_editorial_story(uuid, text, uuid, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.publish_editorial_story(uuid, text, uuid, text, text, text, text, text)
  to service_role;
