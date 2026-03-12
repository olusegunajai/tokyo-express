-- Seed data for Tokyo Express CMS

-- Insert default admin user (password: admin123, hashed with bcrypt)
INSERT INTO users (id, email, password_hash, first_name, last_name, role, status)
VALUES (
    '550e8400-e29b-41d4-a716-446655440000',
    'admin@tokyoexpress.jp',
    '$2a$10$YourHashedPasswordHere', -- Replace with actual bcrypt hash
    'Admin',
    'User',
    'admin',
    'active'
) ON CONFLICT (email) DO NOTHING;

-- Insert default settings
INSERT INTO settings (id, site_name, site_description, theme, language)
VALUES (
    1,
    'Tokyo Express',
    'Your premium guide to Tokyo''s railway system. Real-time updates, route planning, and station information.',
    'dark',
    'en'
) ON CONFLICT (id) DO NOTHING;

-- Insert sample stations
INSERT INTO stations (name, name_jp, lines, latitude, longitude, facilities) VALUES
('Tokyo Station', '東京駅', ARRAY['Yamanote Line', 'Chuo Line', 'Keihin-Tohoku Line'], 35.6812, 139.7671, '{"wifi": true, "lockers": true, "atm": true, "restaurant": true}'),
('Shinjuku Station', '新宿駅', ARRAY['Yamanote Line', 'Chuo Line', 'Shonan-Shinjuku Line'], 35.6917, 139.6966, '{"wifi": true, "lockers": true, "atm": true, "department_store": true}'),
('Shibuya Station', '渋谷駅', ARRAY['Yamanote Line', 'Ginza Line', 'Hanzomon Line'], 35.6580, 139.7016, '{"wifi": true, "lockers": true, "scramble_crossing": true}'),
('Akihabara Station', '秋葉原駅', ARRAY['Yamanote Line', 'Keihin-Tohoku Line', 'Chuo-Sobu Line'], 35.6984, 139.7731, '{"wifi": true, "electronics": true, "anime_shops": true}'),
('Ueno Station', '上野駅', ARRAY['Yamanote Line', 'Keihin-Tohoku Line', 'Ginza Line', 'Hibiya Line'], 35.7138, 139.7770, '{"wifi": true, "park": true, "museums": true, "zoo": true}'),
('Ikebukuro Station', '池袋駅', ARRAY['Yamanote Line', 'Marunouchi Line', 'Yurakucho Line'], 35.7295, 139.7109, '{"wifi": true, "lockers": true, "shopping": true, "aquarium": true}')
ON CONFLICT DO NOTHING;

-- Insert sample routes
INSERT INTO routes (name, color, distance_km, stations_count, status, waypoints) VALUES
('Yamanote Line', '#2ed573', 34.5, 29, 'active', '[
    {"name": "Tokyo", "lat": 35.6812, "lng": 139.7671},
    {"name": "Yurakucho", "lat": 35.6749, "lng": 139.7627},
    {"name": "Shimbashi", "lat": 35.6662, "lng": 139.7583},
    {"name": "Hamamatsucho", "lat": 35.6556, "lng": 139.7567},
    {"name": "Tamachi", "lat": 35.6458, "lng": 139.7476},
    {"name": "Shinagawa", "lat": 35.6298, "lng": 139.7388},
    {"name": "Osaki", "lat": 35.6197, "lng": 139.7284},
    {"name": "Gotanda", "lat": 35.6263, "lng": 139.7237},
    {"name": "Meguro", "lat": 35.6339, "lng": 139.7157},
    {"name": "Ebisu", "lat": 35.6467, "lng": 139.7100},
    {"name": "Shibuya", "lat": 35.6580, "139.7016"},
    {"name": "Harajuku", "lat": 35.6702, "lng": 139.7024},
    {"name": "Yoyogi", "lat": 35.6830, "lng": 139.7020},
    {"name": "Shinjuku", "lat": 35.6917, "lng": 139.6966},
    {"name": "Shin-Okubo", "lat": 35.7013, "lng": 139.6999},
    {"name": "Takadanobaba", "lat": 35.7126, "lng": 139.7039},
    {"name": "Mejiro", "lat": 35.7205, "lng": 139.7067},
    {"name": "Ikebukuro", "lat": 35.7295, "lng": 139.7109},
    {"name": "Otsuka", "lat": 35.7314, "lng": 139.7284},
    {"name": "Sugamo", "lat": 35.7334, "lng": 139.7393},
    {"name": "Komagome", "lat": 35.7365, "lng": 139.7469},
    {"name": "Tabata", "lat": 35.7402, "lng": 139.7608},
    {"name": "Nishiguruma", "lat": 35.7420, "lng": 139.7662},
    {"name": "Nippori", "lat": 35.7323, "lng": 139.7707},
    {"name": "Uguisudani", "lat": 35.7215, "lng": 139.7781},
    {"name": "Ueno", "lat": 35.7138, "lng": 139.7770},
    {"name": "Okachimachi", "lat": 35.7078, "lng": 139.7735},
    {"name": "Akihabara", "lat": 35.6984, "lng": 139.7731},
    {"name": "Kanda", "lat": 35.6917, "lng": 139.7708}
]'),
('Chuo-Sobu Line', '#e94560', 60.2, 39, 'active', '[
    {"name": "Chiba", "lat": 35.6074, "lng": 140.1233},
    {"name": "Nishi-Chiba", "lat": 35.6224, "lng": 140.1162},
    {"name": "Inage", "lat": 35.6375, "lng": 140.1071},
    {"name": "Shin-Kemigawa", "lat": 35.6469, "lng": 140.0722},
    {"name": "Makuhari", "lat": 35.6591, "lng": 140.0418},
    {"name": "Kaihimmakuhari", "lat": 35.6484, "lng": 140.0418},
    {"name": "Kemigawahama", "lat": 35.6364, "lng": 140.0588},
    {"name": "Inagekaigan", "lat": 35.6368, "lng": 140.0721},
    {"name": "Chibaminato", "lat": 35.6074, "lng": 140.1034},
    {"name": "Nishi-Nobuto", "lat": 35.6224, "lng": 140.1034}
]')
ON CONFLICT DO NOTHING;