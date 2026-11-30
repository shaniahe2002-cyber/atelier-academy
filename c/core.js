/* Atelier Academy — course registry, shared links and the lab database.
   All lecture text is original writing for this course; readings are real published works. */
(function(){
const A = window.ATELIER = {weeks:[], add(w){ this.weeks[w.n - 1] = w; }};
A.L = {
  SH: q => ({t:'Smarthistory — ' + q, u:'https://smarthistory.org/?s=' + encodeURIComponent(q)}),
  SHV: q => ({t:'Smarthistory videos: ' + q, u:'https://www.youtube.com/results?search_query=' + encodeURIComponent('smarthistory ' + q)}),
  CC: q => ({t:'Crash Course World History: ' + q, u:'https://www.youtube.com/results?search_query=' + encodeURIComponent('crash course world history ' + q)}),
  MET: {t:'The Met · Heilbrunn Timeline of Art History', u:'https://www.metmuseum.org/toah'},
  KHAN: {t:'Khan Academy · World History', u:'https://www.khanacademy.org/humanities/world-history'},
  ZC: (p, t) => ({t:'DE Zoomcamp — ' + t, u:'https://github.com/DataTalksClub/data-engineering-zoomcamp' + (p ? '/tree/main/' + p : '')}),
  PG: (p, t) => ({t:'PostgreSQL documentation — ' + t, u:'https://www.postgresql.org/docs/current/' + p}),
  SQLITE: (p, t) => ({t:'SQLite documentation — ' + t, u:'https://www.sqlite.org/' + p}),
  TV5: {t:'TV5MONDE · Apprendre le français', u:'https://apprendre.tv5monde.com/en'},
  RFI: {t:'RFI · Le français facile', u:'https://francaisfacile.rfi.fr/fr'},
  GUT: (q, t) => ({t:'Project Gutenberg — ' + t, u:'https://www.gutenberg.org/ebooks/search/?query=' + encodeURIComponent(q)}),
  WS: (q, t) => ({t:'Wikisource (fr) — ' + t, u:'https://fr.wikisource.org/w/index.php?search=' + encodeURIComponent(q)})
};
A.courses = {
  art:{code:'ARH 601', name:'Art History', full:'Seminar in the History of Art: Image, Patronage and Meaning from Sumer to the Present',
    desc:'A graduate survey of the visual arts organised as twelve weekly seminars. Each week pairs close looking at canonical and non-canonical objects with the historiography that has shaped how they are read — formalism, iconography, the social history of art, feminist and post-colonial critique. Students are expected to read the required scholarship before each lecture and to write analytically about objects and arguments.',
    goals:['Describe and analyse works using precise formal and technical vocabulary','Situate objects within their conditions of production, patronage and reception','Evaluate competing methodological approaches and their assumptions','Construct evidence-based arguments in written form']},
  history:{code:'HIS 610', name:'World History', full:'Problems in World History: States, Exchange and Ideas, 3500 BCE to the Present',
    desc:'A graduate reading course in global history. Rather than a narrative of events, each week poses a historical problem — the origins of the state, the transmission of knowledge, divergence and convergence between regions — and examines the evidence and the major interpretive positions. Emphasis falls on historiography, comparison and the critical use of primary sources.',
    goals:['Explain major processes of world history across regions and periods','Identify and assess major historiographical debates','Read primary sources critically for authorship, audience and purpose','Write comparative, evidence-driven historical analysis']},
  data:{code:'DEN 620', name:'Data Engineering', full:'Data Systems Engineering: Models, Storage, Pipelines and Distributed Processing',
    desc:'A graduate course on the design of data systems, from the relational model to stream processing. Lectures develop the theory (relational algebra, normalisation, storage layouts, consistency, dataflow) alongside engineering practice (SQL, orchestration, testing, infrastructure as code). Weekly problem sets are auto-graded against a live SQLite database in the browser; the course closes with a capstone pipeline built on The Met Collection API.',
    goals:['Reason formally about relational schemas, keys and dependencies','Write correct, efficient analytical SQL including joins, aggregation and window functions','Select storage formats, processing models and consistency guarantees for a workload','Design reproducible, tested and observable data pipelines']},
  french:{code:'FRE 500', name:'French for Reading Knowledge', full:'French for Graduate Reading Knowledge, with Foundations of Spoken French',
    desc:'Modelled on the graduate reading-knowledge course offered to doctoral students preparing for a language examination. The course treats French systematically — phonology, morphology, syntax — and moves quickly to authentic texts from the periods studied in the other three courses, including La Fontaine, Voltaire, Diderot, Baudelaire and modern scholarly prose. Exercises are typed and graded strictly, including accents. The goal is accurate translation of academic and literary French, with a working foundation in pronunciation and conversation.',
    goals:['Master the core morphology of nouns, determiners, pronouns and verbs (all indicative tenses, conditional, subjunctive)','Parse complex sentences: relative clauses, participial constructions, the passé simple and literary inversions','Translate authentic academic and literary prose accurately and idiomatically','Pronounce French intelligibly and handle basic academic conversation']}
};

/* ---------- lab database (SQLite in the browser) ----------
   museums, artists and artworks are real; exhibitions, visits, raw_objects and events are SYNTHETIC teaching data. */
A.db = {
 museums:[[1,'Louvre','Paris','France'],[2,'The Metropolitan Museum of Art','New York','USA'],[3,'National Gallery','London','UK'],[4,'Uffizi Gallery','Florence','Italy'],[5,'Rijksmuseum','Amsterdam','Netherlands'],[6,'Wallace Collection','London','UK'],[7,'Musée d’Orsay','Paris','France'],[8,'Mauritshuis','The Hague','Netherlands'],[9,'Belvedere','Vienna','Austria'],[10,'Art Institute of Chicago','Chicago','USA'],[11,'Musée Marmottan Monet','Paris','France'],[12,'Palace of Versailles','Versailles','France'],[13,'National Gallery of Art','Washington','USA'],[14,'Alte Pinakothek','Munich','Germany'],[15,'Städel Museum','Frankfurt','Germany'],[16,'Musée Cognacq-Jay','Paris','France']],
 artists:[[1,'Jean-Honoré Fragonard',1732,1806,'French','M'],[2,'Élisabeth Louise Vigée Le Brun',1755,1842,'French','F'],[3,'Antoine Watteau',1684,1721,'French','M'],[4,'François Boucher',1703,1770,'French','M'],[5,'Johannes Vermeer',1632,1675,'Dutch','M'],[6,'Sandro Botticelli',1445,1510,'Italian','M'],[7,'Claude Monet',1840,1926,'French','M'],[8,'Berthe Morisot',1841,1895,'French','F'],[9,'Mary Cassatt',1844,1926,'American','F'],[10,'Artemisia Gentileschi',1593,1656,'Italian','F'],[11,'J. M. W. Turner',1775,1851,'British','M'],[12,'Gustav Klimt',1862,1918,'Austrian','M'],[13,'Eugène Delacroix',1798,1863,'French','M'],[14,'Jacques-Louis David',1748,1825,'French','M']],
 artworks:[[1,'The Swing',1,1767,'Oil on canvas',6,'Rococo'],[2,'Young Girl Reading',1,1770,'Oil on canvas',13,'Rococo'],[3,'The Love Letter',1,1771,'Oil on canvas',2,'Rococo'],[4,'Marie Antoinette with a Rose',2,1783,'Oil on canvas',12,'Neoclassicism'],[5,'Self-Portrait in a Straw Hat',2,1782,'Oil on canvas',3,'Neoclassicism'],[6,'Madame Grand',2,1783,'Oil on canvas',2,'Neoclassicism'],[7,'Pilgrimage to Cythera',3,1717,'Oil on canvas',1,'Rococo'],[8,'Mezzetin',3,1719,'Oil on canvas',2,'Rococo'],[9,'Madame de Pompadour',4,1756,'Oil on canvas',14,'Rococo'],[10,'Girl with a Pearl Earring',5,1665,'Oil on canvas',8,'Dutch Golden Age'],[11,'The Milkmaid',5,1658,'Oil on canvas',5,'Dutch Golden Age'],[12,'The Geographer',5,1669,'Oil on canvas',15,'Dutch Golden Age'],[13,'The Birth of Venus',6,1485,'Tempera on canvas',4,'Renaissance'],[14,'Primavera',6,1480,'Tempera on panel',4,'Renaissance'],[15,'Impression, Sunrise',7,1872,'Oil on canvas',11,'Impressionism'],[16,'Bridge over a Pond of Water Lilies',7,1899,'Oil on canvas',2,'Impressionism'],[17,'The Cradle',8,1872,'Oil on canvas',7,'Impressionism'],[18,'Summer’s Day',8,1879,'Oil on canvas',3,'Impressionism'],[19,'The Child’s Bath',9,1893,'Oil on canvas',10,'Impressionism'],[20,'The Boating Party',9,1894,'Oil on canvas',13,'Impressionism'],[21,'Judith Slaying Holofernes',10,1620,'Oil on canvas',4,'Baroque'],[22,'The Fighting Temeraire',11,1839,'Oil on canvas',3,'Romanticism'],[23,'Rain, Steam and Speed',11,1844,'Oil on canvas',3,'Romanticism'],[24,'The Kiss',12,1908,'Oil and gold leaf on canvas',9,'Art Nouveau'],[25,'Liberty Leading the People',13,1830,'Oil on canvas',1,'Romanticism'],[26,'Oath of the Horatii',14,1784,'Oil on canvas',1,'Neoclassicism']]
};
A.seed = function(db){
  const D = A.db;
  db.run(`DROP VIEW IF EXISTS v_tmp;
  DROP TABLE IF EXISTS loans; DROP TABLE IF EXISTS exhibitions; DROP TABLE IF EXISTS visits; DROP TABLE IF EXISTS raw_objects; DROP TABLE IF EXISTS events; DROP TABLE IF EXISTS artworks; DROP TABLE IF EXISTS artists; DROP TABLE IF EXISTS museums;
  CREATE TABLE museums(id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, country TEXT);
  CREATE TABLE artists(id INTEGER PRIMARY KEY, name TEXT NOT NULL, born INT, died INT, nationality TEXT, gender TEXT);
  CREATE TABLE artworks(id INTEGER PRIMARY KEY, title TEXT NOT NULL, artist_id INT REFERENCES artists(id), year INT, medium TEXT, museum_id INT REFERENCES museums(id), movement TEXT);
  CREATE TABLE exhibitions(id INTEGER PRIMARY KEY, title TEXT, museum_id INT REFERENCES museums(id), start_date TEXT, end_date TEXT);
  CREATE TABLE loans(artwork_id INT REFERENCES artworks(id), exhibition_id INT REFERENCES exhibitions(id), PRIMARY KEY(artwork_id, exhibition_id));
  CREATE TABLE visits(visit_date TEXT, museum_id INT REFERENCES museums(id), visitors INT, PRIMARY KEY(visit_date, museum_id));
  CREATE TABLE raw_objects(load_id INT, object_id INT, title TEXT, artist_text TEXT, year_text TEXT, ingested_at TEXT);
  CREATE TABLE events(event_id INT, event_time TEXT, arrival_time TEXT, museum_id INT, kind TEXT);`);
  const ins = (t, rows) => { if (!rows.length) return; const st = db.prepare(`INSERT INTO ${t} VALUES (${rows[0].map(() => '?').join(',')})`); rows.forEach(r => st.run(r)); st.free(); };
  ins('museums', D.museums); ins('artists', D.artists); ins('artworks', D.artworks);
  ins('exhibitions', [[1,'Women Painters of the Salon',2,'2025-02-01','2025-05-31'],[2,'Light and Water',3,'2025-03-15','2025-06-30'],[3,'Fêtes galantes',6,'2025-01-10','2025-04-20'],[4,'The Golden Age of Description',5,'2025-04-01','2025-08-31']]);
  ins('loans', [[2,1],[6,1],[17,1],[19,1],[20,1],[21,1],[15,2],[16,2],[22,2],[23,2],[7,3],[8,3],[1,3],[10,4],[11,4],[12,4]]);
  let s = 20250101; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  const v = [], base = {1:24000,2:17000,3:13000,5:7000,6:1500};
  for (let d = new Date(Date.UTC(2025,0,1)); d < new Date(Date.UTC(2025,6,1)); d.setUTCDate(d.getUTCDate() + 1)){
    const ds = d.toISOString().slice(0,10), wk = d.getUTCDay();
    for (const m of [1,2,3,5,6]){ if (m === 1 && wk === 2) continue; v.push([ds, m, Math.round(base[m] * (wk === 0 || wk === 6 ? 1.3 : 1) * (0.8 + rnd() * 0.4))]); }
  }
  ins('visits', v);
  ins('raw_objects', [[1,436535,'Wheat Field with Cypresses','Vincent van Gogh','1889','2025-06-01 02:00'],[1,900112,'Madame Grand (Noël Catherine Verlée, 1761–1835)','Élisabeth Louise Vigée Le Brun','1783','2025-06-01 02:00'],[1,900105,'The Death of Socrates','Jacques Louis David','1787','2025-06-01 02:00'],[1,900153,'Bridge over a Pond of Water Lilies','Claude Monet','1899','2025-06-01 02:00'],[2,436535,'Wheat Field with Cypresses','Vincent van Gogh','1889','2025-06-02 02:00'],[2,900112,'Madame Grand','Élisabeth Louise Vigée Le Brun','1783','2025-06-02 02:00'],[2,999001,'  untitled sketch ',null,'ca. 1760','2025-06-02 02:00'],[2,999002,'Portrait of a Woman','',null,'2025-06-02 02:00'],[2,900105,'The Death of Socrates','Jacques Louis David','1787','2025-06-02 02:00']]);
  const ev = []; let id = 1;
  for (let mnt = 0; mnt < 60; mnt += 3){ for (const m of [2,3]){ const t = `2025-06-01 10:${String(mnt).padStart(2,'0')}:00`; const late = id % 7 === 0 ? 12 : 0; const arr = `2025-06-01 10:${String(Math.min(59, mnt + late)).padStart(2,'0')}:30`; ev.push([id++, t, arr, m, id % 5 === 0 ? 'exit' : 'entry']); } }
  ins('events', ev);
};
})();
