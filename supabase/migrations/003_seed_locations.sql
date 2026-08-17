-- ============================================================
-- DEEN DIRECTORY — Bangladesh Location Seed Data
-- Migration: 003_seed_locations.sql
--
-- All 8 divisions and 64 districts of Bangladesh.
-- Areas (upazillas/thanas) should be added incrementally
-- as content is added to those areas.
-- ============================================================

-- ============================================================
-- DIVISIONS
-- ============================================================

INSERT INTO divisions (id, name, name_bn, slug) VALUES
  ('d1000000-0000-0000-0000-000000000001', 'Dhaka',      'ঢাকা',       'dhaka'),
  ('d1000000-0000-0000-0000-000000000002', 'Chattogram', 'চট্টগ্রাম',  'chattogram'),
  ('d1000000-0000-0000-0000-000000000003', 'Rajshahi',   'রাজশাহী',    'rajshahi'),
  ('d1000000-0000-0000-0000-000000000004', 'Khulna',     'খুলনা',      'khulna'),
  ('d1000000-0000-0000-0000-000000000005', 'Barisal',    'বরিশাল',     'barisal'),
  ('d1000000-0000-0000-0000-000000000006', 'Sylhet',     'সিলেট',      'sylhet'),
  ('d1000000-0000-0000-0000-000000000007', 'Rangpur',    'রংপুর',      'rangpur'),
  ('d1000000-0000-0000-0000-000000000008', 'Mymensingh', 'ময়মনসিংহ',  'mymensingh');

-- ============================================================
-- DISTRICTS
-- ============================================================

-- DHAKA DIVISION (13 districts)
INSERT INTO districts (division_id, name, name_bn, slug) VALUES
  ('d1000000-0000-0000-0000-000000000001', 'Dhaka',          'ঢাকা',          'dhaka'),
  ('d1000000-0000-0000-0000-000000000001', 'Gazipur',        'গাজীপুর',       'gazipur'),
  ('d1000000-0000-0000-0000-000000000001', 'Narayanganj',    'নারায়ণগঞ্জ',   'narayanganj'),
  ('d1000000-0000-0000-0000-000000000001', 'Manikganj',      'মানিকগঞ্জ',     'manikganj'),
  ('d1000000-0000-0000-0000-000000000001', 'Munshiganj',     'মুন্সিগঞ্জ',    'munshiganj'),
  ('d1000000-0000-0000-0000-000000000001', 'Narsingdi',      'নরসিংদী',       'narsingdi'),
  ('d1000000-0000-0000-0000-000000000001', 'Faridpur',       'ফরিদপুর',       'faridpur'),
  ('d1000000-0000-0000-0000-000000000001', 'Rajbari',        'রাজবাড়ী',      'rajbari'),
  ('d1000000-0000-0000-0000-000000000001', 'Madaripur',      'মাদারীপুর',     'madaripur'),
  ('d1000000-0000-0000-0000-000000000001', 'Gopalganj',      'গোপালগঞ্জ',     'gopalganj'),
  ('d1000000-0000-0000-0000-000000000001', 'Shariatpur',     'শরীয়তপুর',     'shariatpur'),
  ('d1000000-0000-0000-0000-000000000001', 'Kishoreganj',    'কিশোরগঞ্জ',     'kishoreganj'),
  ('d1000000-0000-0000-0000-000000000001', 'Tangail',        'টাঙ্গাইল',      'tangail');

-- CHATTOGRAM DIVISION (11 districts)
INSERT INTO districts (division_id, name, name_bn, slug) VALUES
  ('d1000000-0000-0000-0000-000000000002', 'Chattogram',     'চট্টগ্রাম',    'chattogram'),
  ('d1000000-0000-0000-0000-000000000002', 'Cox''s Bazar',   'কক্সবাজার',     'coxs-bazar'),
  ('d1000000-0000-0000-0000-000000000002', 'Rangamati',      'রাঙামাটি',      'rangamati'),
  ('d1000000-0000-0000-0000-000000000002', 'Khagrachhari',   'খাগড়াছড়ি',    'khagrachhari'),
  ('d1000000-0000-0000-0000-000000000002', 'Bandarban',      'বান্দরবান',     'bandarban'),
  ('d1000000-0000-0000-0000-000000000002', 'Comilla',        'কুমিল্লা',      'comilla'),
  ('d1000000-0000-0000-0000-000000000002', 'Chandpur',       'চাঁদপুর',       'chandpur'),
  ('d1000000-0000-0000-0000-000000000002', 'Lakshmipur',     'লক্ষ্মীপুর',    'lakshmipur'),
  ('d1000000-0000-0000-0000-000000000002', 'Noakhali',       'নোয়াখালী',      'noakhali'),
  ('d1000000-0000-0000-0000-000000000002', 'Feni',           'ফেনী',          'feni'),
  ('d1000000-0000-0000-0000-000000000002', 'Brahmanbaria',   'ব্রাহ্মণবাড়িয়া', 'brahmanbaria');

-- RAJSHAHI DIVISION (8 districts)
INSERT INTO districts (division_id, name, name_bn, slug) VALUES
  ('d1000000-0000-0000-0000-000000000003', 'Rajshahi',       'রাজশাহী',       'rajshahi'),
  ('d1000000-0000-0000-0000-000000000003', 'Chapai Nawabganj','চাঁপাইনবাবগঞ্জ','chapai-nawabganj'),
  ('d1000000-0000-0000-0000-000000000003', 'Natore',         'নাটোর',         'natore'),
  ('d1000000-0000-0000-0000-000000000003', 'Naogaon',        'নওগাঁ',          'naogaon'),
  ('d1000000-0000-0000-0000-000000000003', 'Bogura',         'বগুড়া',         'bogura'),
  ('d1000000-0000-0000-0000-000000000003', 'Joypurhat',      'জয়পুরহাট',      'joypurhat'),
  ('d1000000-0000-0000-0000-000000000003', 'Pabna',          'পাবনা',          'pabna'),
  ('d1000000-0000-0000-0000-000000000003', 'Sirajganj',      'সিরাজগঞ্জ',      'sirajganj');

-- KHULNA DIVISION (10 districts)
INSERT INTO districts (division_id, name, name_bn, slug) VALUES
  ('d1000000-0000-0000-0000-000000000004', 'Khulna',         'খুলনা',          'khulna'),
  ('d1000000-0000-0000-0000-000000000004', 'Bagerhat',       'বাগেরহাট',       'bagerhat'),
  ('d1000000-0000-0000-0000-000000000004', 'Satkhira',       'সাতক্ষীরা',      'satkhira'),
  ('d1000000-0000-0000-0000-000000000004', 'Jessore',        'যশোর',           'jessore'),
  ('d1000000-0000-0000-0000-000000000004', 'Narail',         'নড়াইল',          'narail'),
  ('d1000000-0000-0000-0000-000000000004', 'Magura',         'মাগুরা',          'magura'),
  ('d1000000-0000-0000-0000-000000000004', 'Jhenaidah',      'ঝিনাইদহ',        'jhenaidah'),
  ('d1000000-0000-0000-0000-000000000004', 'Kushtia',        'কুষ্টিয়া',       'kushtia'),
  ('d1000000-0000-0000-0000-000000000004', 'Chuadanga',      'চুয়াডাঙ্গা',      'chuadanga'),
  ('d1000000-0000-0000-0000-000000000004', 'Meherpur',       'মেহেরপুর',        'meherpur');

-- BARISAL DIVISION (6 districts)
INSERT INTO districts (division_id, name, name_bn, slug) VALUES
  ('d1000000-0000-0000-0000-000000000005', 'Barisal',        'বরিশাল',         'barisal'),
  ('d1000000-0000-0000-0000-000000000005', 'Patuakhali',     'পটুয়াখালী',      'patuakhali'),
  ('d1000000-0000-0000-0000-000000000005', 'Bhola',          'ভোলা',            'bhola'),
  ('d1000000-0000-0000-0000-000000000005', 'Jhalokati',      'ঝালকাঠি',         'jhalokati'),
  ('d1000000-0000-0000-0000-000000000005', 'Pirojpur',       'পিরোজপুর',        'pirojpur'),
  ('d1000000-0000-0000-0000-000000000005', 'Barguna',        'বরগুনা',           'barguna');

-- SYLHET DIVISION (4 districts)
INSERT INTO districts (division_id, name, name_bn, slug) VALUES
  ('d1000000-0000-0000-0000-000000000006', 'Sylhet',         'সিলেট',           'sylhet'),
  ('d1000000-0000-0000-0000-000000000006', 'Moulvibazar',    'মৌলভীবাজার',      'moulvibazar'),
  ('d1000000-0000-0000-0000-000000000006', 'Habiganj',       'হবিগঞ্জ',          'habiganj'),
  ('d1000000-0000-0000-0000-000000000006', 'Sunamganj',      'সুনামগঞ্জ',        'sunamganj');

-- RANGPUR DIVISION (8 districts)
INSERT INTO districts (division_id, name, name_bn, slug) VALUES
  ('d1000000-0000-0000-0000-000000000007', 'Rangpur',        'রংপুর',            'rangpur'),
  ('d1000000-0000-0000-0000-000000000007', 'Dinajpur',       'দিনাজপুর',         'dinajpur'),
  ('d1000000-0000-0000-0000-000000000007', 'Thakurgaon',     'ঠাকুরগাঁও',        'thakurgaon'),
  ('d1000000-0000-0000-0000-000000000007', 'Panchagarh',     'পঞ্চগড়',           'panchagarh'),
  ('d1000000-0000-0000-0000-000000000007', 'Nilphamari',     'নীলফামারী',        'nilphamari'),
  ('d1000000-0000-0000-0000-000000000007', 'Lalmonirhat',    'লালমনিরহাট',       'lalmonirhat'),
  ('d1000000-0000-0000-0000-000000000007', 'Kurigram',       'কুড়িগ্রাম',        'kurigram'),
  ('d1000000-0000-0000-0000-000000000007', 'Gaibandha',      'গাইবান্ধা',        'gaibandha');

-- MYMENSINGH DIVISION (4 districts)
INSERT INTO districts (division_id, name, name_bn, slug) VALUES
  ('d1000000-0000-0000-0000-000000000008', 'Mymensingh',     'ময়মনসিংহ',        'mymensingh'),
  ('d1000000-0000-0000-0000-000000000008', 'Jamalpur',       'জামালপুর',         'jamalpur'),
  ('d1000000-0000-0000-0000-000000000008', 'Sherpur',        'শেরপুর',           'sherpur'),
  ('d1000000-0000-0000-0000-000000000008', 'Netrokona',      'নেত্রকোণা',        'netrokona');

-- ============================================================
-- SEED AREAS for Dhaka city (common upazillas/thanas)
-- Full area data can be added incrementally
-- ============================================================

-- Get Dhaka district ID first, then insert areas
DO $$
DECLARE
  dhaka_district_id UUID;
BEGIN
  SELECT id INTO dhaka_district_id
  FROM districts
  WHERE slug = 'dhaka' AND division_id = 'd1000000-0000-0000-0000-000000000001';

  INSERT INTO areas (district_id, name, name_bn, slug) VALUES
    (dhaka_district_id, 'Mirpur',          'মিরপুর',          'mirpur'),
    (dhaka_district_id, 'Mohammadpur',     'মোহাম্মদপুর',    'mohammadpur'),
    (dhaka_district_id, 'Dhanmondi',       'ধানমন্ডি',        'dhanmondi'),
    (dhaka_district_id, 'Gulshan',         'গুলশান',          'gulshan'),
    (dhaka_district_id, 'Banani',          'বনানী',           'banani'),
    (dhaka_district_id, 'Uttara',          'উত্তরা',          'uttara'),
    (dhaka_district_id, 'Motijheel',       'মতিঝিল',          'motijheel'),
    (dhaka_district_id, 'Old Dhaka',       'পুরান ঢাকা',      'old-dhaka'),
    (dhaka_district_id, 'Wari',            'ওয়ারী',           'wari'),
    (dhaka_district_id, 'Khilgaon',        'খিলগাঁও',         'khilgaon'),
    (dhaka_district_id, 'Rampura',         'রামপুরা',          'rampura'),
    (dhaka_district_id, 'Badda',           'বাড্ডা',           'badda'),
    (dhaka_district_id, 'Demra',           'ডেমরা',            'demra'),
    (dhaka_district_id, 'Jatrabari',       'যাত্রাবাড়ী',     'jatrabari'),
    (dhaka_district_id, 'Lalbagh',         'লালবাগ',           'lalbagh'),
    (dhaka_district_id, 'Hazaribagh',      'হাজারীবাগ',       'hazaribagh'),
    (dhaka_district_id, 'Tejgaon',         'তেজগাঁও',          'tejgaon'),
    (dhaka_district_id, 'Kafrul',          'কাফরুল',           'kafrul'),
    (dhaka_district_id, 'Pallabi',         'পল্লবী',           'pallabi'),
    (dhaka_district_id, 'Shah Ali',        'শাহ আলী',          'shah-ali'),
    (dhaka_district_id, 'Turag',           'তুরাগ',             'turag'),
    (dhaka_district_id, 'Dakshinkhan',     'দক্ষিণখান',       'dakshinkhan'),
    (dhaka_district_id, 'Uttar Khan',      'উত্তর খান',        'uttar-khan'),
    (dhaka_district_id, 'Cantonment',      'ক্যান্টনমেন্ট',   'cantonment'),
    (dhaka_district_id, 'Savar',           'সাভার',             'savar');
END $$;
