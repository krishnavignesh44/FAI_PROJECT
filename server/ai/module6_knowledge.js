/**
 * MODULE VI – KNOWLEDGE REPRESENTATION & REASONING
 * Queries and reasons over the structured campus Knowledge Base stored in SQLite
 * (Facts, Relations, Categories, Rules, and Policies).
 */

function queryKnowledgeBase(db, { search = '', entityType = 'all' } = {}) {
  let sql = 'SELECT * FROM knowledge_base WHERE 1=1';
  const params = [];

  if (entityType && entityType !== 'all') {
    sql += ' AND entity_type = ?';
    params.push(entityType);
  }
  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    sql += ' AND (subject LIKE ? OR predicate LIKE ? OR object LIKE ? OR description LIKE ?)';
    params.push(q, q, q, q);
  }
  sql += ' ORDER BY entity_type, id';

  const entries = db.prepare(sql).all(...params);

  // Also synthesize live structured frames from the relational database
  const sampleResources = db.prepare(`
    SELECT r.id, r.resource_code, r.name, r.category, r.capacity, r.availability_status,
           b.name AS building_name, r.floor_number
    FROM resources r
    JOIN campus_buildings b ON b.id = r.building_id
    ORDER BY r.id
    LIMIT 12
  `).all();

  const facStmt = db.prepare(`
    SELECT f.name FROM resource_facilities rf
    JOIN facilities f ON f.id = rf.facility_id
    WHERE rf.resource_id = ?
  `);

  const frames = sampleResources.map((r) => ({
    frame: r.resource_code,
    slots: {
      Name: r.name,
      Category: r.category,
      Building: `${r.building_name} (Floor ${r.floor_number})`,
      Capacity: r.capacity,
      Status: r.availability_status,
      Facilities: facStmt.all(r.id).map((f) => f.name),
    },
  }));

  // Summary counts
  const counts = db.prepare(`
    SELECT entity_type, COUNT(*) as count
    FROM knowledge_base
    GROUP BY entity_type
  `).all();

  return {
    module: 'Module VI – Knowledge Representation & Reasoning',
    concept: 'Semantic Triples (Subject–Predicate–Object) & Resource Frames',
    totalEntries: entries.length,
    countsByType: counts.reduce((acc, row) => ({ ...acc, [row.entity_type]: row.count }), {}),
    entries,
    frames,
  };
}

/**
 * Performs simple semantic reasoning over the knowledge base for a query term.
 */
function reasonOverKB(db, subjectQuery) {
  const q = `%${String(subjectQuery || '').trim()}%`;
  const directFacts = db.prepare(`
    SELECT * FROM knowledge_base
    WHERE subject LIKE ? OR object LIKE ?
    ORDER BY entity_type
  `).all(q, q);

  const matchingResources = db.prepare(`
    SELECT r.name, r.resource_code, r.category, r.capacity, r.availability_status, b.name AS building_name
    FROM resources r
    JOIN campus_buildings b ON b.id = r.building_id
    WHERE r.name LIKE ? OR r.category LIKE ? OR b.name LIKE ?
  `).all(q, q, q);

  return {
    query: subjectQuery,
    directFacts,
    matchingResources,
    inferredSummary:
      directFacts.length > 0 || matchingResources.length > 0
        ? `Retrieved ${directFacts.length} KB triple(s) and ${matchingResources.length} live resource fact(s) related to "${subjectQuery}".`
        : `No knowledge base facts matched "${subjectQuery}".`,
  };
}

module.exports = { queryKnowledgeBase, reasonOverKB };
