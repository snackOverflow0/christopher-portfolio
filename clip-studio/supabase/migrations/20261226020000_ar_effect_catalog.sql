-- Every effect of the AR camera, so a clip can remember which one it used.
-- Made by scripts/make-effect-catalog.mjs. Change the effects in the code, then run it again.
-- Apply this together with the new camera: an older camera may not know the new names.

insert into public.ar_effects (slug, name, description, kind, web_supported, mobile_supported, fallback_kind, config, sort_order)
values
  ('shades', 'Cool Shades', 'Sunglasses that follow your face.', 'face_filter', true, true, 'overlay', '{"group":"faces","needs":{"face":true}}'::jsonb, 10),
  ('crown', 'Golden Crown', 'A crown that sits on your head.', 'face_filter', true, true, 'overlay', '{"group":"faces","needs":{"face":true}}'::jsonb, 20),
  ('cat', 'Cat', 'Cat ears, whiskers and a nose. The ears move with your eyebrows.', 'face_filter', true, true, 'overlay', '{"group":"faces","needs":{"face":true},"hint":"Raise your eyebrows"}'::jsonb, 30),
  ('bunny', 'Bunny', 'Long soft ears that swing when you move.', 'face_filter', true, true, 'overlay', '{"group":"faces","needs":{"face":true},"hint":"Shake your head"}'::jsonb, 40),
  ('salakot', 'Salakot', 'The wide woven hat of the Philippines.', 'face_filter', true, true, 'overlay', '{"group":"faces","needs":{"face":true}}'::jsonb, 50),
  ('flower-crown', 'Flower Crown', 'A ring of sampaguita, gumamela and leaves.', 'face_filter', true, true, 'overlay', '{"group":"faces","needs":{"face":true}}'::jsonb, 60),
  ('butterflies', 'Butterflies', 'Butterflies fly around your head, and one lands on your nose.', 'face_filter', true, true, 'overlay', '{"group":"faces","needs":{"face":true},"hint":"Hold still and one will land"}'::jsonb, 70),
  ('confetti', 'Confetti Pop', 'Open your mouth to shoot confetti.', 'overlay', true, true, 'overlay', '{"group":"faces","needs":{"face":true},"hint":"Open your mouth"}'::jsonb, 80),
  ('dragon-breath', 'Dragon Breath', 'Open your mouth to breathe fire.', 'overlay', true, true, 'color_grade', '{"group":"faces","needs":{"face":true},"hint":"Open your mouth"}'::jsonb, 90),
  ('neon-visor', 'Neon Visor', 'A glowing visor from the future.', 'face_filter', true, true, 'color_grade', '{"group":"faces","needs":{"face":true}}'::jsonb, 100),
  ('headphones', 'Headphones', 'Headphones with light rings that pulse when you nod.', 'face_filter', true, true, 'overlay', '{"group":"faces","needs":{"face":true},"hint":"Nod to the beat"}'::jsonb, 110),
  ('halo', 'Angel', 'A floating halo and soft light.', 'face_filter', true, true, 'color_grade', '{"group":"faces","needs":{"face":true}}'::jsonb, 120),
  ('birthday', 'Birthday', 'A birthday cake hat. Blow to put out the candles.', 'face_filter', true, true, 'overlay', '{"group":"faces","needs":{"face":true},"hint":"Open your mouth"}'::jsonb, 130),
  ('sparkles', 'Sparkles', 'Floating sparkles around you. Smile for more.', 'overlay', true, true, 'overlay', '{"group":"faces","needs":{"face":true},"hint":"Smile"}'::jsonb, 140),
  ('blush', 'Soft Blush', 'Rosy cheeks and a warm glow.', 'face_filter', true, true, 'color_grade', '{"group":"makeup","needs":{"face":true}}'::jsonb, 150),
  ('red-lip', 'Red Lip', 'Classic red lips and winged eyeliner.', 'face_filter', true, true, 'color_grade', '{"group":"makeup","needs":{"face":true}}'::jsonb, 160),
  ('fiesta', 'Fiesta', 'Festival face paint with dots and gold.', 'face_filter', true, true, 'color_grade', '{"group":"makeup","needs":{"face":true}}'::jsonb, 170),
  ('tiger', 'Tiger Paint', 'Full tiger face paint.', 'face_filter', true, true, 'color_grade', '{"group":"makeup","needs":{"face":true}}'::jsonb, 180),
  ('big-eyes', 'Big Eyes', 'Cartoon eyes, a tiny nose and a tiny mouth.', 'face_filter', true, true, 'none', '{"group":"shape","needs":{"face":true}}'::jsonb, 190),
  ('chipmunk', 'Chipmunk', 'Cheeks full of snacks. They grow when you smile.', 'face_filter', true, true, 'none', '{"group":"shape","needs":{"face":true},"hint":"Smile"}'::jsonb, 200),
  ('big-mouth', 'Big Mouth', 'A huge mouth. Good for singing.', 'face_filter', true, true, 'none', '{"group":"shape","needs":{"face":true},"hint":"Talk or sing"}'::jsonb, 210),
  ('alien', 'Alien', 'Green skin, huge eyes and wobbly antennas.', 'face_filter', true, true, 'color_grade', '{"group":"shape","needs":{"face":true},"hint":"Nod your head"}'::jsonb, 220),
  ('blur', 'Blur Room', 'Keeps you sharp and hides the room behind you.', 'overlay', true, true, 'none', '{"group":"places","needs":{"person":true}}'::jsonb, 230),
  ('beach-sunset', 'Sunset Beach', 'A La Union sunset behind you.', 'overlay', true, true, 'color_grade', '{"group":"places","needs":{"person":true}}'::jsonb, 240),
  ('night-city', 'Night City', 'City lights at night.', 'overlay', true, true, 'color_grade', '{"group":"places","needs":{"person":true}}'::jsonb, 250),
  ('deep-space', 'Deep Space', 'Stars, a nebula and a ringed planet behind you.', 'overlay', true, true, 'color_grade', '{"group":"places","needs":{"person":true}}'::jsonb, 260),
  ('golden-hour', 'Golden Hour', 'Warm sunset color.', 'color_grade', true, true, 'color_grade', '{"group":"looks","needs":{}}'::jsonb, 270),
  ('noir', 'Noir', 'Classic black and white.', 'color_grade', true, true, 'color_grade', '{"group":"looks","needs":{}}'::jsonb, 280),
  ('vhs', 'Retro VHS', 'Tape lines and soft color bleed.', 'color_grade', true, true, 'color_grade', '{"group":"looks","needs":{}}'::jsonb, 290),
  ('film', 'Old Film', 'Faded film with soft grain.', 'color_grade', true, true, 'color_grade', '{"group":"looks","needs":{}}'::jsonb, 300),
  ('cool-blue', 'Cool Blue', 'Clean and cool.', 'color_grade', true, true, 'color_grade', '{"group":"looks","needs":{}}'::jsonb, 310),
  ('candy', 'Candy', 'Bright pink and purple.', 'color_grade', true, true, 'color_grade', '{"group":"looks","needs":{}}'::jsonb, 320)
on conflict (slug) do update set
  name = excluded.name, description = excluded.description, kind = excluded.kind, web_supported = excluded.web_supported,
  mobile_supported = excluded.mobile_supported, fallback_kind = excluded.fallback_kind, config = excluded.config, sort_order = excluded.sort_order;
