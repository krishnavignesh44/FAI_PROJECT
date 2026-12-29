/**
 * CampusConnect AI - Database Seeder
 * Populates realistic university campus data across all 11 tables.
 * Safe to run repeatedly (idempotent if tables already have data unless --reset is passed).
 */
const bcrypt = require('bcryptjs');
const { getDb } = require('./db');

function formatDateOffset(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
}

function seed(reset = false) {
  const db = getDb();

  if (reset) {
    console.log('Resetting database tables...');
    db.exec(`
      PRAGMA foreign_keys = OFF;
      DELETE FROM learning_data;
      DELETE FROM knowledge_base;
      DELETE FROM feedback;
      DELETE FROM notifications;
      DELETE FROM bookings;
      DELETE FROM resource_schedules;
      DELETE FROM resource_facilities;
      DELETE FROM resources;
      DELETE FROM facilities;
      DELETE FROM campus_buildings;
      DELETE FROM users;
      DELETE FROM sqlite_sequence;
      PRAGMA foreign_keys = ON;
    `);
  }

  const existingUsers = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  if (existingUsers > 0) {
    console.log('Database already seeded. Use `node server/database/seed.js --reset` to re-seed.');
    return;
  }

  console.log('Seeding CampusConnect AI database...');

  // 1. Users (3 roles)
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, department, phone, avatar_initials)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const passHash = (p) => bcrypt.hashSync(p, 10);

  const users = [
    ['Aarav Sharma', 'student@campusconnect.edu', passHash('student123'), 'student', 'Computer Science & Engineering', '+91 98765 43210', 'AS'],
    ['Ananya Reddy', 'ananya@campusconnect.edu', passHash('student123'), 'student', 'Artificial Intelligence & Data Science', '+91 98765 43211', 'AR'],
    ['Dr. Meera Nair', 'faculty@campusconnect.edu', passHash('faculty123'), 'faculty', 'Computer Science & Engineering', '+91 98765 43220', 'MN'],
    ['Prof. Rohan Kulkarni', 'rohan@campusconnect.edu', passHash('faculty123'), 'faculty', 'Electronics & Communication', '+91 98765 43221', 'RK'],
    ['Dr. Vikram Joshi', 'admin@campusconnect.edu', passHash('admin123'), 'admin', 'Campus Administration', '+91 98765 43200', 'VJ'],
  ];
  for (const u of users) insertUser.run(...u);

  // 2. Campus Buildings (with grid coordinates for A* distance heuristic)
  const insertBuilding = db.prepare(`
    INSERT INTO campus_buildings (name, code, floors, latitude, longitude, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const buildings = [
    ['Engineering Block', 'ENG', 4, 0, 0, 'Primary academic block for CSE, AI, and IT labs and smart classrooms.'],
    ['Innovation Center', 'INV', 3, 2, 1, 'Houses seminar halls, collaborative meeting rooms, and media equipment.'],
    ['Central Library', 'LIB', 3, 1, 2, 'Quiet reading zones, digital library terminals, and group study pods.'],
    ['Science Block', 'SCI', 3, 3, 0, 'Lecture halls, physics & electronics labs, and research rooms.'],
    ['Sports Complex', 'SPT', 2, 4, 3, 'Indoor badminton courts, gymnasium, and outdoor athletic spaces.'],
  ];
  for (const b of buildings) insertBuilding.run(...b);

  const buildingMap = {};
  for (const b of db.prepare('SELECT id, name FROM campus_buildings').all()) {
    buildingMap[b.name] = b.id;
  }

  // 3. Facilities
  const insertFacility = db.prepare('INSERT INTO facilities (name, category, icon) VALUES (?, ?, ?)');
  const facilities = [
    ['Projector', 'AV', 'Projector'],
    ['Wi-Fi', 'Connectivity', 'Wifi'],
    ['Air Conditioning', 'Comfort', 'Wind'],
    ['Computers', 'Computing', 'Monitor'],
    ['Whiteboard', 'Teaching', 'Edit3'],
    ['Audio System', 'AV', 'Volume2'],
    ['Smart Board', 'Teaching', 'Tv'],
    ['Video Conferencing', 'AV', 'Video'],
    ['Power Backup', 'Infrastructure', 'Zap'],
    ['Wheelchair Access', 'Accessibility', 'Accessibility'],
    ['Printing', 'Utility', 'Printer'],
    ['Sports Gear', 'Recreation', 'Trophy'],
  ];
  for (const f of facilities) insertFacility.run(...f);

  const facMap = {};
  for (const f of db.prepare('SELECT id, name FROM facilities').all()) {
    facMap[f.name] = f.id;
  }

  // 4. Resources (20 realistic resources across all 8 categories)
  const insertResource = db.prepare(`
    INSERT INTO resources (
      resource_code, name, category, building_id, floor_number, capacity,
      equipment, availability_status, operating_start, operating_end, description, utilization_score
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const linkFac = db.prepare('INSERT INTO resource_facilities (resource_id, facility_id) VALUES (?, ?)');

  const resourceDefs = [
    ['LAB-101', 'AI & ML Lab 101', 'Computer Laboratory', 'Engineering Block', 1, 40, '40 High-End PCs (RTX 4060), Dual Monitors', 'available', '08:00', '20:00', 'Dedicated laboratory for Artificial Intelligence, Python, and Deep Learning practicals.', 84, ['Computers', 'Projector', 'Wi-Fi', 'Air Conditioning', 'Whiteboard', 'Power Backup']],
    ['LAB-102', 'Software Engineering Lab 102', 'Computer Laboratory', 'Engineering Block', 1, 35, '35 Desktop PCs, Linux Dual Boot', 'available', '08:00', '19:00', 'General programming, database, and web engineering lab.', 72, ['Computers', 'Projector', 'Wi-Fi', 'Air Conditioning', 'Whiteboard']],
    ['LAB-201', 'Cybersecurity & Networks Lab', 'Computer Laboratory', 'Science Block', 2, 30, '30 PCs, Cisco Routers & Switches', 'available', '08:30', '18:30', 'Specialized networking and information security laboratory.', 61, ['Computers', 'Wi-Fi', 'Air Conditioning', 'Power Backup', 'Whiteboard']],
    ['LAB-204', 'Data Science Studio 204', 'Computer Laboratory', 'Innovation Center', 2, 45, '45 Workstations, 4K Wall Display', 'occupied', '08:00', '20:00', 'Collaborative analytics studio with large GPU-backed desktops.', 89, ['Computers', 'Projector', 'Smart Board', 'Wi-Fi', 'Air Conditioning', 'Audio System']],

    ['SEM-01', 'Main Seminar Hall A', 'Seminar Hall', 'Innovation Center', 1, 150, 'Dual Laser Projectors, Wireless Mics, Stage', 'available', '08:00', '21:00', 'Flagship auditorium-style seminar hall for workshops, conferences, and guest lectures.', 78, ['Projector', 'Audio System', 'Wi-Fi', 'Air Conditioning', 'Video Conferencing', 'Wheelchair Access', 'Power Backup']],
    ['SEM-02', 'Mini Seminar Hall B', 'Seminar Hall', 'Engineering Block', 3, 90, 'HD Projector, Podium Mic, Surround Speakers', 'available', '08:00', '20:00', 'Ideal for departmental workshops, project presentations, and hackathons.', 68, ['Projector', 'Audio System', 'Wi-Fi', 'Air Conditioning', 'Whiteboard', 'Power Backup']],
    ['SEM-03', 'Science Auditorium', 'Seminar Hall', 'Science Block', 1, 200, 'Cinema Projector, Stage Lighting, 4 Mics', 'available', '08:00', '21:00', 'Largest hall on campus for symposiums and university-wide events.', 55, ['Projector', 'Audio System', 'Wi-Fi', 'Air Conditioning', 'Wheelchair Access', 'Power Backup']],

    ['CLS-101', 'Smart Classroom 101', 'Classroom', 'Engineering Block', 1, 60, 'Interactive Smart Board, Ceiling Projector', 'available', '08:00', '18:00', 'Modern tiered classroom suited for core engineering lectures.', 81, ['Projector', 'Smart Board', 'Wi-Fi', 'Air Conditioning', 'Whiteboard']],
    ['CLS-202', 'Lecture Room 202', 'Classroom', 'Engineering Block', 2, 50, 'Whiteboard, Podium', 'available', '08:00', '18:00', 'Standard well-ventilated lecture classroom for tutorials and classes.', 64, ['Wi-Fi', 'Whiteboard', 'Air Conditioning']],
    ['CLS-305', 'Interactive Classroom 305', 'Classroom', 'Science Block', 3, 70, 'Short-throw Projector, Speaker Bar', 'available', '08:00', '19:00', 'Spacious lecture hall designed for collaborative group learning.', 59, ['Projector', 'Audio System', 'Wi-Fi', 'Air Conditioning', 'Whiteboard']],
    ['CLS-104', 'Room 104 (Maintenance)', 'Classroom', 'Science Block', 1, 45, 'Projector (Under Repair)', 'maintenance', '08:00', '18:00', 'Temporarily closed for AC servicing and electrical inspection.', 20, ['Whiteboard', 'Wi-Fi']],

    ['LIB-01', 'Digital Library Pod A', 'Library Resource', 'Central Library', 2, 12, '10 Reference Terminals, Scanner', 'available', '08:00', '22:00', 'Quiet digital access zone for research papers and e-journals.', 74, ['Computers', 'Wi-Fi', 'Air Conditioning', 'Printing', 'Power Backup']],
    ['LIB-02', 'Silent Reading Zone', 'Library Resource', 'Central Library', 1, 80, 'Power Outlets, Reading Lamps', 'available', '07:30', '22:00', 'Dedicated silent zone for exam preparation and individual reading.', 88, ['Wi-Fi', 'Air Conditioning', 'Power Backup', 'Wheelchair Access']],

    ['MTG-01', 'Faculty Conference Room 1', 'Meeting Room', 'Innovation Center', 2, 16, '4K Conference Camera, Large Table', 'available', '09:00', '19:00', 'Executive room for faculty reviews, project vivas, and committee meetings.', 66, ['Projector', 'Video Conferencing', 'Wi-Fi', 'Air Conditioning', 'Whiteboard']],
    ['MTG-02', 'Project Discussion Room 2', 'Meeting Room', 'Central Library', 2, 10, 'TV Screen, Glass Whiteboard', 'available', '08:30', '21:00', 'Compact room ideal for team sprints and capstone brainstorming.', 71, ['Smart Board', 'Wi-Fi', 'Air Conditioning', 'Whiteboard']],

    ['STD-01', 'Collaborative Study Pod 1', 'Study Space', 'Central Library', 3, 6, 'Charging Dock, Acoustic Panels', 'available', '08:00', '22:00', 'Sound-insulated booth for small study groups.', 79, ['Wi-Fi', 'Power Backup', 'Whiteboard', 'Air Conditioning']],
    ['STD-02', 'Open Innovation Lounge', 'Study Space', 'Innovation Center', 1, 25, 'Beanbags, Writable Glass Walls', 'available', '08:00', '21:00', 'Relaxed ideation space for student clubs and peer learning.', 63, ['Wi-Fi', 'Power Backup', 'Whiteboard']],

    ['EQP-01', 'Portable Epson 4K Projector', 'Projector & Equipment', 'Innovation Center', 1, 1, 'HDMI/USB-C Kit, Carrying Case', 'available', '08:00', '20:00', 'High-lumen portable projector available for checkout across blocks.', 76, ['Projector', 'Power Backup']],
    ['EQP-02', 'Wireless PA & Mic Kit', 'Projector & Equipment', 'Innovation Center', 1, 1, '2 Wireless Mics, Portable Speaker', 'available', '08:00', '20:00', 'Mobile sound reinforcement kit for outdoor or temporary events.', 48, ['Audio System', 'Power Backup']],

    ['SPT-01', 'Indoor Badminton Court A', 'Sports Facility', 'Sports Complex', 1, 8, '4 Rackets, Shuttlecocks, Scoreboard', 'available', '06:00', '21:00', 'Synthetic indoor court suitable for matches and recreational play.', 82, ['Sports Gear', 'Power Backup', 'Wheelchair Access']],
  ];

  const resourceIdByCode = {};
  for (const r of resourceDefs) {
    const [code, name, cat, bName, floor, cap, equip, status, start, end, desc, util, facs] = r;
    const info = insertResource.run(code, name, cat, buildingMap[bName], floor, cap, equip, status, start, end, desc, util);
    const resId = Number(info.lastInsertRowid);
    resourceIdByCode[code] = resId;
    for (const fName of facs) {
      if (facMap[fName]) linkFac.run(resId, facMap[fName]);
    }
  }

  // 5. Resource Schedules (recurring weekly timetable)
  const insertSched = db.prepare(`
    INSERT INTO resource_schedules (resource_id, day_of_week, start_time, end_time, subject, faculty_name)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const schedules = [
    ['LAB-101', 'Monday', '09:00', '11:00', 'FAI Practical Batch A', 'Dr. Meera Nair'],
    ['LAB-101', 'Wednesday', '14:00', '16:00', 'Machine Learning Lab', 'Dr. Meera Nair'],
    ['LAB-102', 'Tuesday', '10:00', '12:00', 'DBMS Lab', 'Prof. Rohan Kulkarni'],
    ['CLS-101', 'Monday', '11:00', '12:00', 'Foundations of AI Lecture', 'Dr. Meera Nair'],
    ['CLS-101', 'Thursday', '10:00', '11:00', 'Operating Systems Lecture', 'Prof. Rohan Kulkarni'],
    ['SEM-01', 'Friday', '14:00', '16:00', 'Weekly Tech Colloquium', 'Dr. Vikram Joshi'],
  ];
  for (const [code, day, s, e, subj, fac] of schedules) {
    insertSched.run(resourceIdByCode[code], day, s, e, subj, fac);
  }

  // 6. Bookings (realistic mix of past, today, upcoming, pending, approved, rejected, cancelled)
  const insertBooking = db.prepare(`
    INSERT INTO bookings (user_id, resource_id, booking_date, start_time, end_time, purpose, participants, status, rejection_reason, ai_recommended)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const today = formatDateOffset(0);
  const tomorrow = formatDateOffset(1);
  const day2 = formatDateOffset(2);
  const yesterday = formatDateOffset(-1);
  const dayMinus2 = formatDateOffset(-2);
  const dayMinus3 = formatDateOffset(-3);
  const dayMinus5 = formatDateOffset(-5);

  const bookings = [
    [1, resourceIdByCode['LAB-101'], today, '10:00', '12:00', 'AI Project Coding Session', 25, 'approved', '', 1],
    [3, resourceIdByCode['SEM-01'], tomorrow, '09:30', '12:30', 'Departmental AI Workshop', 120, 'approved', '', 1],
    [2, resourceIdByCode['MTG-02'], today, '14:00', '15:30', 'Capstone Team Brainstorming', 6, 'approved', '', 0],
    [4, resourceIdByCode['CLS-101'], tomorrow, '14:00', '15:00', 'Embedded Systems Guest Talk', 48, 'pending', '', 1],
    [1, resourceIdByCode['SEM-02'], day2, '10:00', '12:00', 'Coding Club Hackathon Briefing', 75, 'pending', '', 1],
    [2, resourceIdByCode['LAB-102'], day2, '14:00', '16:00', 'Web Dev Bootcamp', 30, 'approved', '', 1],
    [3, resourceIdByCode['MTG-01'], today, '16:00', '17:30', 'FAI Project Evaluation Prep', 10, 'approved', '', 0],
    [1, resourceIdByCode['SPT-01'], tomorrow, '17:00', '18:30', 'Friendly Badminton Match', 4, 'approved', '', 0],
    [2, resourceIdByCode['LAB-204'], today, '10:00', '12:00', 'Data Visualization Lab', 38, 'approved', '', 1],
    [1, resourceIdByCode['CLS-101'], yesterday, '09:00', '11:00', 'Algorithm Study Group', 35, 'approved', '', 0],
    [3, resourceIdByCode['SEM-02'], yesterday, '13:00', '15:00', 'Research Paper Presentation', 65, 'approved', '', 1],
    [4, resourceIdByCode['LAB-201'], dayMinus2, '10:00', '12:00', 'Network Security Demo', 22, 'approved', '', 0],
    [2, resourceIdByCode['EQP-01'], dayMinus2, '14:00', '16:00', 'Outdoor Club Showcase', 1, 'approved', '', 0],
    [1, resourceIdByCode['SEM-01'], dayMinus3, '11:00', '13:00', 'Unauthorized Party Request', 180, 'rejected', 'Capacity exceeds limit (max 150) and non-academic event policy.', 0],
    [2, resourceIdByCode['STD-01'], dayMinus3, '15:00', '17:00', 'Exam Revision', 4, 'cancelled', '', 0],
    [3, resourceIdByCode['CLS-305'], dayMinus5, '10:00', '12:00', 'Linear Algebra Review', 55, 'approved', '', 0],
    [4, resourceIdByCode['SEM-03'], day2, '13:00', '16:00', 'Annual Science Symposium', 175, 'approved', '', 1],
    [1, resourceIdByCode['LIB-01'], tomorrow, '11:00', '13:00', 'Literature Survey Session', 8, 'approved', '', 0],
  ];
  for (const b of bookings) insertBooking.run(...b);

  // 7. Notifications
  const insertNotif = db.prepare(`
    INSERT INTO notifications (user_id, title, message, type, is_read)
    VALUES (?, ?, ?, ?, ?)
  `);
  const notifs = [
    [1, 'Booking Approved', 'Your booking for AI & ML Lab 101 today (10:00–12:00) has been approved.', 'success', 0],
    [1, 'AI Recommendation Ready', 'Based on your upcoming Hackathon Briefing, Mini Seminar Hall B is the optimal A* match.', 'info', 0],
    [2, 'Booking Approved', 'Your booking for Project Discussion Room 2 today (14:00–15:30) is confirmed.', 'success', 0],
    [3, 'Workshop Confirmed', 'Main Seminar Hall A is reserved for Departmental AI Workshop tomorrow (09:30–12:30).', 'success', 0],
    [5, '2 Pending Approvals', 'There are 2 new booking requests waiting for administrator review.', 'warning', 0],
    [5, 'Maintenance Alert', 'Room 104 (Maintenance) is currently marked unavailable for AC servicing.', 'error', 1],
  ];
  for (const n of notifs) insertNotif.run(...n);

  // 8. Feedback
  const insertFeedback = db.prepare(`
    INSERT INTO feedback (user_id, resource_id, booking_id, rating, comment)
    VALUES (?, ?, ?, ?, ?)
  `);
  const feedbacks = [
    [1, resourceIdByCode['LAB-101'], 1, 5, 'Fast GPUs and crisp projector. Ideal for AI project demos!'],
    [3, resourceIdByCode['SEM-01'], 2, 5, 'Audio clarity and dual projectors made the workshop seamless.'],
    [2, resourceIdByCode['MTG-02'], 3, 4, 'Great collaborative space, slightly chilly AC.'],
    [4, resourceIdByCode['LAB-201'], 12, 5, 'All Cisco lab equipment worked without issues.'],
  ];
  for (const f of feedbacks) insertFeedback.run(...f);

  // 9. Knowledge Base (Module VI: Structured facts, relations, categories, rules, policies)
  const insertKB = db.prepare(`
    INSERT INTO knowledge_base (entity_type, subject, predicate, object, confidence, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const kbEntries = [
    // Facts about key resources
    ['fact', 'AI & ML Lab 101', 'has_category', 'Computer Laboratory', 1.0, 'LAB-101 is classified as a Computer Laboratory.'],
    ['fact', 'AI & ML Lab 101', 'located_in', 'Engineering Block', 1.0, 'Situated on Floor 1 of Engineering Block.'],
    ['fact', 'AI & ML Lab 101', 'has_capacity', '40', 1.0, 'Seats up to 40 students with dedicated workstations.'],
    ['fact', 'AI & ML Lab 101', 'has_facility', 'Computers, Projector, Wi-Fi, Air Conditioning', 1.0, 'Equipped for AI/ML practical sessions.'],
    ['fact', 'Main Seminar Hall A', 'has_category', 'Seminar Hall', 1.0, 'Primary auditorium-style hall for large events.'],
    ['fact', 'Main Seminar Hall A', 'located_in', 'Innovation Center', 1.0, 'Situated on Floor 1 of Innovation Center.'],
    ['fact', 'Main Seminar Hall A', 'has_capacity', '150', 1.0, 'Maximum seating capacity is 150 participants.'],
    ['fact', 'Science Auditorium', 'has_capacity', '200', 1.0, 'Largest indoor campus venue.'],
    ['fact', 'Smart Classroom 101', 'has_facility', 'Projector, Smart Board, Wi-Fi', 1.0, 'Supports interactive lectures up to 60 students.'],
    ['fact', 'Room 104 (Maintenance)', 'status', 'maintenance', 1.0, 'Currently unavailable for bookings.'],
    // Relations
    ['relation', 'Engineering Block', 'adjacent_to', 'Central Library', 1.0, 'Short walking distance (~150m).'],
    ['relation', 'Engineering Block', 'adjacent_to', 'Innovation Center', 1.0, 'Connected via main quad (~220m).'],
    ['relation', 'Innovation Center', 'contains', 'Main Seminar Hall A', 1.0, 'Building-to-resource containment relation.'],
    ['relation', 'Sports Complex', 'contains', 'Indoor Badminton Court A', 1.0, 'Building-to-resource containment relation.'],
    // Categories
    ['category', 'Computer Laboratory', 'supports_activity', 'Practical Coding & AI Labs', 0.95, 'Best suited when computers are required.'],
    ['category', 'Seminar Hall', 'supports_activity', 'Workshops, Seminars & Conferences', 0.98, 'Best suited for large groups (> 60 participants).'],
    ['category', 'Meeting Room', 'supports_activity', 'Small Group Discussions & Reviews', 0.95, 'Best suited for 4 to 16 participants.'],
    ['category', 'Study Space', 'supports_activity', 'Quiet Revision & Team Sprints', 0.9, 'Best suited for informal student collaboration.'],
    // Logical Rules (used conceptually with Module V)
    ['rule', 'Large Event Rule', 'implies', 'IF participants > 100 AND Seminar Hall available THEN recommend Seminar Hall', 1.0, 'Prioritizes large halls for big audiences.'],
    ['rule', 'Computing Rule', 'implies', 'IF computers required AND participants <= 45 THEN recommend Computer Laboratory', 1.0, 'Ensures every attendee gets a workstation.'],
    ['rule', 'Projector Rule', 'implies', 'IF projector required THEN filter resources WITH Projector facility', 1.0, 'Guarantees AV readiness for presentations.'],
    ['rule', 'Conflict Fallback Rule', 'implies', 'IF selected resource is booked THEN search alternative compatible resources', 1.0, 'Automatic conflict recovery using AI search.'],
    // Policies
    ['policy', 'Operating Hours Policy', 'enforces', 'Bookings allowed only within resource operating_start and operating_end', 1.0, 'Prevents after-hours unauthorized access.'],
    ['policy', 'No Double-Booking Policy', 'enforces', 'Zero overlapping approved/pending slots for the same resource and date', 1.0, 'Core CSP hard constraint.'],
  ];
  for (const k of kbEntries) insertKB.run(...k);

  // 10. Learning Data (Module IX: Decision Tree training dataset - 28 labeled examples)
  const insertLearn = db.prepare(`
    INSERT INTO learning_data (purpose_type, participants_band, needs_computers, needs_projector, preferred_building, recommended_category, user_satisfied, source)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const trainingRows = [
    ['practical', 'medium', 'yes', 'yes', 'Engineering Block', 'Computer Laboratory', 'yes', 'seed'],
    ['practical', 'small', 'yes', 'yes', 'Engineering Block', 'Computer Laboratory', 'yes', 'seed'],
    ['practical', 'medium', 'yes', 'no', 'Science Block', 'Computer Laboratory', 'yes', 'seed'],
    ['practical', 'medium', 'yes', 'yes', 'Innovation Center', 'Computer Laboratory', 'yes', 'seed'],
    ['practical', 'small', 'yes', 'no', 'Engineering Block', 'Computer Laboratory', 'yes', 'seed'],
    ['workshop', 'large', 'no', 'yes', 'Innovation Center', 'Seminar Hall', 'yes', 'seed'],
    ['workshop', 'large', 'no', 'yes', 'Science Block', 'Seminar Hall', 'yes', 'seed'],
    ['workshop', 'xlarge', 'no', 'yes', 'Innovation Center', 'Seminar Hall', 'yes', 'seed'],
    ['workshop', 'xlarge', 'no', 'yes', 'Science Block', 'Seminar Hall', 'yes', 'seed'],
    ['workshop', 'large', 'no', 'yes', 'Engineering Block', 'Seminar Hall', 'yes', 'seed'],
    ['seminar', 'large', 'no', 'yes', 'Innovation Center', 'Seminar Hall', 'yes', 'seed'],
    ['seminar', 'xlarge', 'no', 'yes', 'Science Block', 'Seminar Hall', 'yes', 'seed'],
    ['lecture', 'medium', 'no', 'yes', 'Engineering Block', 'Classroom', 'yes', 'seed'],
    ['lecture', 'medium', 'no', 'no', 'Engineering Block', 'Classroom', 'yes', 'seed'],
    ['lecture', 'large', 'no', 'yes', 'Science Block', 'Classroom', 'yes', 'seed'],
    ['lecture', 'medium', 'no', 'yes', 'Science Block', 'Classroom', 'yes', 'seed'],
    ['lecture', 'medium', 'no', 'yes', 'Any', 'Classroom', 'yes', 'seed'],
    ['meeting', 'small', 'no', 'yes', 'Innovation Center', 'Meeting Room', 'yes', 'seed'],
    ['meeting', 'small', 'no', 'no', 'Central Library', 'Meeting Room', 'yes', 'seed'],
    ['meeting', 'small', 'no', 'yes', 'Central Library', 'Meeting Room', 'yes', 'seed'],
    ['meeting', 'small', 'no', 'no', 'Innovation Center', 'Meeting Room', 'yes', 'seed'],
    ['study', 'small', 'no', 'no', 'Central Library', 'Study Space', 'yes', 'seed'],
    ['study', 'small', 'no', 'no', 'Innovation Center', 'Study Space', 'yes', 'seed'],
    ['study', 'medium', 'no', 'no', 'Central Library', 'Library Resource', 'yes', 'seed'],
    ['study', 'small', 'yes', 'no', 'Central Library', 'Library Resource', 'yes', 'seed'],
    ['sports', 'small', 'no', 'no', 'Sports Complex', 'Sports Facility', 'yes', 'seed'],
    ['sports', 'small', 'no', 'no', 'Any', 'Sports Facility', 'yes', 'seed'],
    ['workshop', 'medium', 'no', 'yes', 'Engineering Block', 'Classroom', 'no', 'seed'],
  ];
  for (const t of trainingRows) insertLearn.run(...t);

  console.log('Seed complete!');
  console.log('Sample logins:');
  console.log('  Admin:   admin@campusconnect.edu   / admin123');
  console.log('  Faculty: faculty@campusconnect.edu / faculty123');
  console.log('  Student: student@campusconnect.edu / student123');
}

if (require.main === module) {
  const isReset = process.argv.includes('--reset');
  seed(isReset);
}

module.exports = { seed };
