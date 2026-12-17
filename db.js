const path = require('path');
const Database = require('better-sqlite3');

// Store the SQLite database file in the project root
const dbPath = path.join(__dirname, 'internships.db');
const db = new Database(dbPath);

const SEED_INTERNSHIPS = [
  {
    title: 'Backend Developer Intern',
    company: 'CloudSpark Labs',
    location: 'Bengaluru',
    stipend: 18000,
    duration: '3 months',
    skills: 'Node.js, Express, SQLite, REST APIs',
  },
  {
    title: 'Frontend Engineer Intern',
    company: 'PixelCraft Studio',
    location: 'Remote',
    stipend: 15000,
    duration: '6 months',
    skills: 'HTML, CSS, JavaScript, React',
  },
  {
    title: 'Data Analyst Intern',
    company: 'MetricWave Analytics',
    location: 'Hyderabad',
    stipend: 20000,
    duration: '4 months',
    skills: 'SQL, Python, Excel, Data Visualization',
  },
  {
    title: 'Full Stack Intern',
    company: 'NextGen Apps',
    location: 'Pune',
    stipend: 22000,
    duration: '6 months',
    skills: 'JavaScript, Node.js, React, Git',
  },
  {
    title: 'QA Automation Intern',
    company: 'Veritas Software',
    location: 'Chennai',
    stipend: 12000,
    duration: '3 months',
    skills: 'JavaScript, Testing, Playwright, API Testing',
  },
  {
    title: 'DevOps Intern',
    company: 'InfraBridge Tech',
    location: 'Remote',
    stipend: 25000,
    duration: '5 months',
    skills: 'Linux, Docker, GitHub Actions, Networking',
  },
];

/**
 * Creates the internships table if it does not exist and seeds sample records
 * when the table is empty.
 */
function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS internships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT NOT NULL,
      stipend REAL NOT NULL,
      duration TEXT NOT NULL,
      skills TEXT NOT NULL DEFAULT ''
    )
  `);

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM internships').get();

  if (count === 0) {
    const insert = db.prepare(`
      INSERT INTO internships (title, company, location, stipend, duration, skills)
      VALUES (@title, @company, @location, @stipend, @duration, @skills)
    `);

    const seedAll = db.transaction((records) => {
      for (const record of records) {
        insert.run(record);
      }
    });

    seedAll(SEED_INTERNSHIPS);
  }
}

module.exports = {
  db,
  initDatabase,
};
