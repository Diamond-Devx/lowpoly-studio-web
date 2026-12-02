-- ============================================================================
-- Lowpoly Studio — Reset Placeholder Home Page Stats
-- Safe to run in Supabase SQL Editor on existing databases.
-- stat-1 (โมเดล 3D คุณภาพสูง) automatically syncs from published products count.
-- ============================================================================

update public.site_settings
set
  value = '[
    {"id": "stat-1", "label": "โมเดล 3D คุณภาพสูง", "value": 0, "suffix": ""},
    {"id": "stat-2", "label": "เซิร์ฟเวอร์ที่ไว้วางใจ", "value": 0, "suffix": ""},
    {"id": "stat-3", "label": "Polycount เฉลี่ยต่ำกว่า", "value": 0, "prefix": ""},
    {"id": "stat-4", "label": "คะแนนความพึงพอใจ", "value": 0, "suffix": "%"}
  ]'::jsonb,
  updated_at = now()
where key = 'stats';
