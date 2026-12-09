insert into public.story_clusters (
  slug,
  display_title,
  summary,
  summary_status,
  category,
  tags,
  label,
  status,
  is_demo,
  featured
) values
  (
    'demo-ai-research',
    'DEMO: What researchers measure when evaluating an AI model',
    'DEMO placeholder only. This is not a report about real research and has no publisher or source article.',
    'demo',
    'ai',
    array['DEMO', 'research sample'],
    'DEMO',
    'demo',
    true,
    false
  ),
  (
    'demo-cybersecurity',
    'DEMO: A practical guide to reading a software security notice',
    'DEMO placeholder only. No real security advisory or vulnerability is described.',
    'demo',
    'cybersecurity',
    array['DEMO', 'explainer sample'],
    'DEMO',
    'demo',
    true,
    false
  ),
  (
    'demo-africa-tech',
    'DEMO: Building a clearer picture of Africa''s technology ecosystem',
    'DEMO placeholder only. No real company, launch, or investment is described.',
    'demo',
    'africa-tech',
    array['DEMO', 'regional sample'],
    'DEMO',
    'demo',
    true,
    false
  )
on conflict (slug) do nothing;
