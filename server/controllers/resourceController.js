const { getDb, getAllEnrichedResources, getEnrichedResourceById } = require('../database/db');

function listResources(req, res) {
  try {
    const db = getDb();
    const { search, category, building, minCapacity, status, facility } = req.query;
    let items = getAllEnrichedResources(db);

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.resource_code.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.building_name.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.equipment.toLowerCase().includes(q)
      );
    }
    if (category && category !== 'All') {
      items = items.filter((r) => r.category === category);
    }
    if (building && building !== 'All') {
      items = items.filter((r) => r.building_name === building);
    }
    if (status && status !== 'All') {
      items = items.filter((r) => r.availability_status === status);
    }
    if (minCapacity) {
      const cap = Number(minCapacity);
      if (!Number.isNaN(cap)) items = items.filter((r) => r.capacity >= cap);
    }
    if (facility && facility !== 'All') {
      items = items.filter((r) => (r.facilities || []).includes(facility));
    }

    return res.json({ resources: items });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function getResourceMeta(req, res) {
  try {
    const db = getDb();
    const buildings = db.prepare('SELECT * FROM campus_buildings ORDER BY name').all();
    const facilities = db.prepare('SELECT * FROM facilities ORDER BY name').all();
    const categories = [
      'Classroom',
      'Computer Laboratory',
      'Seminar Hall',
      'Library Resource',
      'Sports Facility',
      'Projector & Equipment',
      'Meeting Room',
      'Study Space',
    ];
    return res.json({ buildings, facilities, categories });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function getResourceDetail(req, res) {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const resource = getEnrichedResourceById(db, id);
    if (!resource) return res.status(404).json({ error: 'Resource not found.' });

    const schedules = db
      .prepare('SELECT * FROM resource_schedules WHERE resource_id = ? ORDER BY day_of_week, start_time')
      .all(id);
    const upcomingBookings = db
      .prepare(`
        SELECT b.*, u.name AS user_name, u.role AS user_role
        FROM bookings b
        JOIN users u ON u.id = b.user_id
        WHERE b.resource_id = ? AND b.status IN ('approved','pending')
        ORDER BY b.booking_date, b.start_time
        LIMIT 12
      `)
      .all(id);
    const feedback = db
      .prepare(`
        SELECT f.*, u.name AS user_name
        FROM feedback f
        JOIN users u ON u.id = f.user_id
        WHERE f.resource_id = ?
        ORDER BY f.created_at DESC
        LIMIT 10
      `)
      .all(id);

    return res.json({ resource, schedules, upcomingBookings, feedback });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function createResource(req, res) {
  try {
    const db = getDb();
    const {
      resource_code,
      name,
      category,
      building_id,
      floor_number = 1,
      capacity = 30,
      equipment = '',
      availability_status = 'available',
      operating_start = '08:00',
      operating_end = '20:00',
      description = '',
      facilities = [],
    } = req.body || {};

    if (!resource_code || !name || !category || !building_id) {
      return res.status(400).json({ error: 'Code, name, category, and building are required.' });
    }

    const info = db
      .prepare(`
        INSERT INTO resources (
          resource_code, name, category, building_id, floor_number, capacity,
          equipment, availability_status, operating_start, operating_end, description
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        resource_code.trim().toUpperCase(),
        name.trim(),
        category,
        Number(building_id),
        Number(floor_number),
        Number(capacity),
        equipment,
        availability_status,
        operating_start,
        operating_end,
        description
      );

    const newId = Number(info.lastInsertRowid);
    if (Array.isArray(facilities) && facilities.length > 0) {
      const findFac = db.prepare('SELECT id FROM facilities WHERE name = ?');
      const linkFac = db.prepare('INSERT OR IGNORE INTO resource_facilities (resource_id, facility_id) VALUES (?, ?)');
      for (const fName of facilities) {
        const f = findFac.get(fName);
        if (f) linkFac.run(newId, f.id);
      }
    }

    return res.status(201).json({ resource: getEnrichedResourceById(db, newId), message: 'Resource created successfully.' });
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'A resource with that code already exists.' });
    }
    return res.status(500).json({ error: err.message });
  }
}

function updateResource(req, res) {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM resources WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Resource not found.' });

    const {
      name = existing.name,
      category = existing.category,
      building_id = existing.building_id,
      floor_number = existing.floor_number,
      capacity = existing.capacity,
      equipment = existing.equipment,
      availability_status = existing.availability_status,
      operating_start = existing.operating_start,
      operating_end = existing.operating_end,
      description = existing.description,
      facilities,
    } = req.body || {};

    db.prepare(`
      UPDATE resources
      SET name=?, category=?, building_id=?, floor_number=?, capacity=?,
          equipment=?, availability_status=?, operating_start=?, operating_end=?, description=?
      WHERE id=?
    `).run(
      name.trim(),
      category,
      Number(building_id),
      Number(floor_number),
      Number(capacity),
      equipment,
      availability_status,
      operating_start,
      operating_end,
      description,
      id
    );

    if (Array.isArray(facilities)) {
      db.prepare('DELETE FROM resource_facilities WHERE resource_id = ?').run(id);
      const findFac = db.prepare('SELECT id FROM facilities WHERE name = ?');
      const linkFac = db.prepare('INSERT OR IGNORE INTO resource_facilities (resource_id, facility_id) VALUES (?, ?)');
      for (const fName of facilities) {
        const f = findFac.get(fName);
        if (f) linkFac.run(id, f.id);
      }
    }

    return res.json({ resource: getEnrichedResourceById(db, id), message: 'Resource updated.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function deleteResource(req, res) {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const info = db.prepare('DELETE FROM resources WHERE id = ?').run(id);
    if (info.changes === 0) return res.status(404).json({ error: 'Resource not found.' });
    return res.json({ message: 'Resource deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  listResources,
  getResourceMeta,
  getResourceDetail,
  createResource,
  updateResource,
  deleteResource,
};
