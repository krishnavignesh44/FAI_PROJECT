-- CampusConnect AI - SQLite Database Schema
-- Covers all 11 required tables with primary keys, foreign keys, and indexes

PRAGMA foreign_keys = ON;

-- 1. Users table (Student, Faculty, Administrator)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'faculty', 'admin')) DEFAULT 'student',
  department TEXT DEFAULT 'Computer Science',
  phone TEXT DEFAULT '',
  avatar_initials TEXT DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Campus buildings table
CREATE TABLE IF NOT EXISTS campus_buildings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  floors INTEGER NOT NULL DEFAULT 3,
  latitude REAL DEFAULT 0,
  longitude REAL DEFAULT 0,
  description TEXT DEFAULT ''
);

-- 3. Facilities catalog table
CREATE TABLE IF NOT EXISTS facilities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  category TEXT DEFAULT 'General',
  icon TEXT DEFAULT 'CheckCircle'
);

-- 4. Resources table
CREATE TABLE IF NOT EXISTS resources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  resource_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'Classroom',
    'Computer Laboratory',
    'Seminar Hall',
    'Library Resource',
    'Sports Facility',
    'Projector & Equipment',
    'Meeting Room',
    'Study Space'
  )),
  building_id INTEGER NOT NULL,
  floor_number INTEGER NOT NULL DEFAULT 1,
  capacity INTEGER NOT NULL DEFAULT 30,
  equipment TEXT DEFAULT '',
  availability_status TEXT NOT NULL CHECK (availability_status IN ('available', 'occupied', 'maintenance')) DEFAULT 'available',
  operating_start TEXT NOT NULL DEFAULT '08:00',
  operating_end TEXT NOT NULL DEFAULT '20:00',
  description TEXT DEFAULT '',
  utilization_score REAL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (building_id) REFERENCES campus_buildings(id) ON DELETE RESTRICT
);

-- 5. Resource-Facilities junction table
CREATE TABLE IF NOT EXISTS resource_facilities (
  resource_id INTEGER NOT NULL,
  facility_id INTEGER NOT NULL,
  PRIMARY KEY (resource_id, facility_id),
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
  FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE
);

-- 6. Resource schedules (recurring academic timetables / blocked slots)
CREATE TABLE IF NOT EXISTS resource_schedules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  resource_id INTEGER NOT NULL,
  day_of_week TEXT NOT NULL CHECK (day_of_week IN ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  subject TEXT NOT NULL,
  faculty_name TEXT DEFAULT '',
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
);

-- 7. Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  resource_id INTEGER NOT NULL,
  booking_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  purpose TEXT NOT NULL,
  participants INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')) DEFAULT 'pending',
  rejection_reason TEXT DEFAULT '',
  ai_recommended INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
);

-- 8. Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('info', 'success', 'warning', 'error')) DEFAULT 'info',
  is_read INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 9. Feedback table (also used by Module IX Learning Agent)
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  resource_id INTEGER NOT NULL,
  booking_id INTEGER,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL
);

-- 10. Knowledge Base table (Module VI: Structured facts, relations, and rules)
CREATE TABLE IF NOT EXISTS knowledge_base (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('fact', 'rule', 'relation', 'category', 'policy')),
  subject TEXT NOT NULL,
  predicate TEXT NOT NULL,
  object TEXT NOT NULL,
  confidence REAL DEFAULT 1.0,
  description TEXT DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 11. Learning Data table (Module IX: Decision Tree training dataset)
CREATE TABLE IF NOT EXISTS learning_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  purpose_type TEXT NOT NULL,
  participants_band TEXT NOT NULL,
  needs_computers TEXT NOT NULL CHECK (needs_computers IN ('yes', 'no')),
  needs_projector TEXT NOT NULL CHECK (needs_projector IN ('yes', 'no')),
  preferred_building TEXT DEFAULT 'Any',
  recommended_category TEXT NOT NULL,
  user_satisfied TEXT NOT NULL CHECK (user_satisfied IN ('yes', 'no')) DEFAULT 'yes',
  source TEXT DEFAULT 'seed',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_resources_category ON resources(category);
CREATE INDEX IF NOT EXISTS idx_resources_building ON resources(building_id);
CREATE INDEX IF NOT EXISTS idx_resources_status ON resources(availability_status);
CREATE INDEX IF NOT EXISTS idx_bookings_resource_date ON bookings(resource_id, booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_kb_type ON knowledge_base(entity_type);
CREATE INDEX IF NOT EXISTS idx_learning_category ON learning_data(recommended_category);
