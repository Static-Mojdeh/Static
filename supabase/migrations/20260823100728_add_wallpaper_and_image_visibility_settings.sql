/*
# Add wallpaper and decorative image visibility settings

## Overview
Adds two new site_settings keys to support full-page background wallpaper
and a toggle to hide decorative "photo frame" images on the homepage and library.

## New Settings (inserted into existing site_settings table)
- `wallpaper_url` — URL of a full-page background image. When set, the image
  covers the entire page behind all content. Empty string means no wallpaper.
- `hide_decorative_images` — 'true' or 'false'. When 'true', the gold-bordered
  decorative images on the homepage hero, homepage library section, homepage
  feature cards, and library entrance are hidden from view.

## Security
- No new tables. Uses the existing site_settings table which already has
  public read (anon + authenticated) and admin-only write policies.
- No RLS changes needed.
*/

INSERT INTO public.site_settings (key, value, description)
VALUES
  ('wallpaper_url', '', 'Full-page background wallpaper image URL (empty = none)')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.site_settings (key, value, description)
VALUES
  ('hide_decorative_images', 'false', 'Hide gold-bordered decorative images (true/false)')
ON CONFLICT (key) DO NOTHING;
