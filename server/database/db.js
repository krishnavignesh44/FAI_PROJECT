const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'campusconnect.sqlite');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

let dbInstance = null;

function getDb() {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    dbInstance.exec('PRAGMA journal_mode = WAL;');
    initSchema(dbInstance);
  }
  return dbInstance;
}

function initSchema(db) {
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  db.exec(schema);
}

/**
 * Helper to fetch a resource with its building details and facilities array.
 */
function enrichResources(db, rows) {
  if (!rows || rows.length === 0) return [];
  const facStmt = db.prepare(`
    SELECT f.name, f.category
    FROM resource_facilities rf
    JOIN facilities f ON f.id = rf.facility_id
    WHERE rf.resource_id = ?
    ORDER BY f.name
  `);
  return rows.map((r) => ({
    ...r,
    facilities: facStmt.all(r.id).map((f) => f.name),
  }));
}

function getAllEnrichedResources(db) {
  const rows = db.prepare(`
    SELECT r.*, b.name AS building_name, b.code AS building_code,
           b.latitude AS building_lat, b.longitude AS building_lng
    FROM resources r
    JOIN campus_buildings b ON b.id = r.building_id
    ORDER BY r.id
  `).all();
  return enrichResources(db, rows);
}

function getEnrichedResourceById(db, id) {
  const row = db.prepare(`
    SELECT r.*, b.name AS building_name, b.code AS building_code,
           b.latitude AS building_lat, b.longitude AS building_lng
    FROM resources r
    JOIN campus_buildings b ON b.id = r.building_id
    WHERE r.id = ?
  `).get(id);
  if (!row) return null;
  return enrichResources(db, [row])[0];
}

module.exports = {
  getDb,
  DB_PATH,
  enrichResources,
  getAllEnrichedResources,
  getEnrichedResourceById,
};
