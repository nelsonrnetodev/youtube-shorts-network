BEGIN TRANSACTION;
CREATE TABLE assets (
    id            INTEGER PRIMARY KEY,
    channel_id    TEXT REFERENCES channels(id),  -- NULL = usable by any channel
    kind          TEXT NOT NULL CHECK (kind IN ('music','sfx','image','video','3d','font','voice','other')),
    path          TEXT,
    source        TEXT NOT NULL,                 -- who made it / where it came from
    url           TEXT,
    license       TEXT NOT NULL,                 -- e.g. own-work, YouTube Audio Library, CC0, NASA media guidelines
    attribution   TEXT,                          -- required credit line, if any
    content_id_claim INTEGER NOT NULL DEFAULT 0, -- 1 if the track/asset is known to trigger Content ID
    notes         TEXT,
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (path)
);
INSERT INTO "assets" VALUES(1,NULL,'other','template/words','production/ (this repository)',NULL,'own work',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(2,NULL,'other','template/maps','production/ (this repository)',NULL,'own work',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(3,NULL,'other','template/business','production/ (this repository)',NULL,'own work',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(4,NULL,'other','template/history','production/ (this repository)',NULL,'own work',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(5,NULL,'other','template/horror','production/ (this repository); corridor drawing is original',NULL,'own work',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(6,NULL,'other','data/natural-earth-countries-50m','world-atlas 2.0.2 (Natural Earth 1:50m)','https://www.naturalearthdata.com/about/terms-of-use/','Natural Earth: public domain; world-atlas package: ISC','Map data: Natural Earth',0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(7,NULL,'font','font/Fraunces','Google Fonts',NULL,'SIL Open Font License 1.1',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(8,NULL,'font','font/DM Mono','Google Fonts',NULL,'SIL Open Font License 1.1',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(9,NULL,'font','font/Archivo','Google Fonts',NULL,'SIL Open Font License 1.1',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(10,NULL,'font','font/Inter Tight','Google Fonts',NULL,'SIL Open Font License 1.1',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(11,NULL,'font','font/Playfair Display','Google Fonts',NULL,'SIL Open Font License 1.1',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(12,NULL,'font','font/Inter','Google Fonts',NULL,'SIL Open Font License 1.1',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(13,NULL,'font','font/Libre Baskerville','Google Fonts',NULL,'SIL Open Font License 1.1',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(14,NULL,'font','font/Source Serif 4','Google Fonts',NULL,'SIL Open Font License 1.1',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(15,NULL,'font','font/Special Elite','Google Fonts',NULL,'Apache License 2.0',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(16,NULL,'font','font/Cormorant Garamond','Google Fonts',NULL,'SIL Open Font License 1.1',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(17,NULL,'font','font/VT323','Google Fonts',NULL,'SIL Open Font License 1.1',NULL,0,NULL,'2026-12-15 23:19:46');
INSERT INTO "assets" VALUES(18,'ch08-words','voice','data/narration/7104e5e87c73cbf8.raw.mp3','OpenRouter elevenlabs/eleven-v3, stock voice ''lily''',NULL,'AI-generated narration (elevenlabs/eleven-v3); stock voice, no cloned person; commercial use per the provider''s terms',NULL,0,'timing: speech; 558 characters','2026-12-15 23:22:45');
INSERT INTO "assets" VALUES(19,'ch07-maps','voice','data/narration/5439435536b9923c.raw.mp3','OpenRouter elevenlabs/eleven-v3, stock voice ''eric''',NULL,'AI-generated narration (elevenlabs/eleven-v3); stock voice, no cloned person; commercial use per the provider''s terms',NULL,0,'timing: speech; 557 characters','2026-12-15 23:24:46');
CREATE TABLE channels (
    id            TEXT PRIMARY KEY,          -- ch09-horror
    name          TEXT NOT NULL,
    handle        TEXT,
    youtube_channel_id TEXT,                 -- UC..., filled after OAuth
    wave          INTEGER NOT NULL,
    tier          TEXT NOT NULL DEFAULT 'test' CHECK (tier IN ('test','grow','scale','paused')),
    launched_on   TEXT,                      -- YYYY-MM-DD
    updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO "channels" VALUES('ch01-space','Astroruler','@astroruler',NULL,2,'test',NULL,'2026-12-15 23:26:53');
INSERT INTO "channels" VALUES('ch02-engineering','Three Layer View','@threelayerview',NULL,2,'test',NULL,'2026-12-15 23:26:53');
INSERT INTO "channels" VALUES('ch03-business','Fork Ledger','@forkledger',NULL,1,'test',NULL,'2026-12-15 23:26:53');
INSERT INTO "channels" VALUES('ch04-futuretech','Readiness Meter','@readinessmeter',NULL,2,'test',NULL,'2026-12-15 23:26:53');
INSERT INTO "channels" VALUES('ch05-history','Pivotal Minute','@pivotalminute',NULL,1,'test',NULL,'2026-12-15 23:26:53');
INSERT INTO "channels" VALUES('ch06-food','Flavor Molecule','@flavormolecule',NULL,2,'test',NULL,'2026-12-15 23:26:53');
INSERT INTO "channels" VALUES('ch07-maps','Pin & Reveal','@pinandreveal',NULL,1,'test',NULL,'2026-12-15 23:26:53');
INSERT INTO "channels" VALUES('ch08-words','Word Wayfarer','@wordwayfarer',NULL,1,'test',NULL,'2026-12-15 23:26:53');
INSERT INTO "channels" VALUES('ch09-horror','After Three Twelve','@afterthreetwelve',NULL,1,'test',NULL,'2026-12-15 23:26:53');
INSERT INTO "channels" VALUES('ch10-psychology','Buggy Brain Lab','@buggybrainlab',NULL,2,'test',NULL,'2026-12-15 23:26:53');
CREATE TABLE events (
    id         INTEGER PRIMARY KEY,
    channel_id TEXT,
    video_id   INTEGER,
    kind       TEXT NOT NULL,
    detail     TEXT,
    at         TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO "events" VALUES(1,'ch08-words',1,'script_added','channels/ch08-words/scripts/muscle-means-little-mouse.md','2026-12-15 23:19:46');
INSERT INTO "events" VALUES(2,'ch07-maps',2,'script_added','channels/ch07-maps/scripts/greenland-vs-africa-the-real-size.md','2026-12-15 23:19:46');
INSERT INTO "events" VALUES(3,'ch08-words',1,'render_set','renders/ch08-words/muscle-means-little-mouse.mp4','2026-12-15 23:19:48');
INSERT INTO "events" VALUES(4,'ch07-maps',2,'render_set','renders/ch07-maps/greenland-vs-africa-the-real-size.mp4','2026-12-15 23:19:48');
INSERT INTO "events" VALUES(5,'ch08-words',1,'script_updated','channels/ch08-words/scripts/muscle-means-little-mouse.md','2026-12-15 23:22:45');
INSERT INTO "events" VALUES(6,'ch08-words',1,'render_set','renders/ch08-words/muscle-means-little-mouse.mp4','2026-12-15 23:22:45');
INSERT INTO "events" VALUES(7,'ch07-maps',2,'script_updated','channels/ch07-maps/scripts/greenland-vs-africa-the-real-size.md','2026-12-15 23:24:46');
INSERT INTO "events" VALUES(8,'ch07-maps',2,'render_set','renders/ch07-maps/greenland-vs-africa-the-real-size.mp4','2026-12-15 23:24:46');
INSERT INTO "events" VALUES(9,'ch03-business',3,'script_added','channels/ch03-business/scripts/nintendo-started-as-a-playing-card-company.md','2026-12-15 23:26:53');
INSERT INTO "events" VALUES(10,'ch05-history',4,'script_added','channels/ch05-history/scripts/the-man-who-didnt-start-a-nuclear-war.md','2026-12-15 23:26:53');
INSERT INTO "events" VALUES(11,'ch09-horror',5,'script_added','channels/ch09-horror/scripts/marrow-lake-01-rule-one.md','2026-12-15 23:26:53');
INSERT INTO "events" VALUES(12,NULL,NULL,'daily_run','{"Intake": 3, "Produce": 3, "Schedule": 1, "Publish": 1, "Waiting for you": 2, "Buffer": 10, "Write next": 5}','2026-12-15 23:26:55');
CREATE TABLE ideas (
    id         INTEGER PRIMARY KEY,
    channel_id TEXT NOT NULL REFERENCES channels(id),
    title      TEXT NOT NULL,
    pillar     TEXT,
    format     TEXT,
    angle      TEXT,
    source     TEXT NOT NULL DEFAULT 'manual',   -- config | manual | research
    status     TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_production','used','dropped')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (channel_id, title)
);
INSERT INTO "ideas" VALUES(1,'ch01-space','If the Sun Were a Basketball','Scale Shock','F1','Earth = peppercorn ~26 m away; Neptune ~0.8 km; nearest star thousands of km','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(2,'ch01-space','A Day on Venus Is Longer Than Its Year','Hostile Worlds','F4','243-day rotation vs 225-day orbit, and it spins backwards','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(3,'ch01-space','Why There Are No Stars in Moon Landing Photos','Space Myths','F4','Camera exposure for a sunlit surface, not a conspiracy','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(4,'ch01-space','What Happens If You Try to Land on Jupiter','Hostile Worlds','F2','No surface: pressure and heat rise until you are crushed','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(5,'ch01-space','Voyager 1''s Messages Take Almost a Day to Arrive','Mission Minute','F3','Light-time to the most distant human-made object','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(6,'ch01-space','A Teaspoon of Neutron Star','Scale Shock','F1','Billions of tonnes per teaspoon (estimates vary with density) — on the order of all 8 billion humans combined','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(7,'ch01-space','Olympus Mons Would Swallow Everest','Scale Shock','F1','~22 km tall (about 2.5x Everest) and ~600 km across — roughly the size of Arizona','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(8,'ch01-space','The Sunlight You See Is 8 Minutes Old','Deep Time','F1','Then the light from other stars: years, centuries, millennia','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(9,'ch01-space','The August 2, 2027 Eclipse, Explained','Mission Minute','F3','One of the longest total eclipses of the century; where and why','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(10,'ch01-space','Apollo 13: A Square Filter in a Round Hole','Mission Minute','F5','3-episode Series: the oxygen tank, the CO2 fix, the re-entry wait','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(11,'ch02-engineering','How a Pin Tumbler Lock Works','Everyday Objects','F1','Spring-loaded pin stacks and the shear line','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(12,'ch02-engineering','How a Zipper Actually Works','Everyday Objects','F1','The slider''s Y-channel interlocks hooks','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(13,'ch02-engineering','Inside a Mechanical Watch: the Escapement','Mechanical Genius','F2','The tick that releases energy in tiny steps','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(14,'ch02-engineering','How a Toilet Flushes Without a Pump','Everyday Objects','F5','Episode 1 of the ''Bathroom Machines'' Series: the smell problem, the S-bend, the siphon','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(15,'ch02-engineering','What Stops an Elevator If the Cable Snaps','Infrastructure','F2','Safety brakes and multiple cables; Otis''s 1853 demonstration','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(16,'ch02-engineering','Inside a Jet Engine in 45 Seconds','Machines','F1','Suck, squeeze, bang, blow','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(17,'ch02-engineering','How Your Car''s Wheels Turn at Different Speeds','Machines','F2','The differential gear','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(18,'ch02-engineering','How a Fridge Moves Heat Out of the Box','Everyday Objects','F1','Refrigeration cycle: compression and evaporation','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(19,'ch02-engineering','Why Airplane Windows Are Round','Why It Failed','F3','Stress concentration at square corners; de Havilland Comet lessons','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(20,'ch02-engineering','How a Microwave Heats Your Food','Everyday Objects','F1','Magnetron, standing waves, why the plate spins','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(21,'ch03-business','The $50 Million Netflix Deal Blockbuster Turned Down','Fatal Decisions','F1','2000 meeting; what Blockbuster misread','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(22,'ch03-business','How Apple Survived 1997','Near-Death Comebacks','F1','Jobs''s return, product cuts, Microsoft''s $150M investment','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(23,'ch03-business','Why Costco''s Hot Dog Is Still $1.50','Price Psychology','F4','Loss leader and membership model','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(24,'ch03-business','Nintendo Started as a Playing Card Company','Origin Stories','F3','1889 hanafuda cards to consoles','config','in_production','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(25,'ch03-business','Kodak Invented the Digital Camera — in 1975','Fatal Decisions','F1','Steve Sasson''s prototype and the film business conflict','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(26,'ch03-business','Why IKEA Makes You Build It Yourself','Hidden Business Models','F2','Flat-pack origin and logistics economics','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(27,'ch03-business','How LEGO Nearly Went Bankrupt','Near-Death Comebacks','F5','Early-2000s overexpansion and the turnaround','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(28,'ch03-business','Why Airlines Sell More Seats Than They Have','Hidden Business Models','F2','Overbooking math and no-show rates','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(29,'ch03-business','New Coke: The 79-Day Disaster','Fatal Decisions','F1','1985 reformulation and the backlash','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(30,'ch03-business','Printers Are Cheap Because Ink Isn''t','Hidden Business Models','F2','Razor-and-blades model','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(31,'ch04-futuretech','Bits vs Qubits in 40 Seconds','Computing','F3','Superposition and why it helps only some problems','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(32,'ch04-futuretech','Why Fusion Is So Hard','Energy','F1','Plasma >100M °C vs Sun''s core ~15M °C; confinement','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(33,'ch04-futuretech','Solid-State Batteries: What''s Actually Different','Energy','F1','Solid electrolyte, safety and density claims; meter','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(34,'ch04-futuretech','How Chips Are Printed With Extreme UV Light','Computing','F4','13.5 nm EUV lithography','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(35,'ch04-futuretech','What Happened to Hyperloop?','Hype Check','F2','Hyperloop One shut down in 2023; cost and physics','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(36,'ch04-futuretech','How Brain-Computer Interfaces Read Signals','Human Interfaces','F1','Electrodes and decoding; tech only','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(37,'ch04-futuretech','How a Language Model Picks the Next Word','Computing','F3','Tokens and probabilities, plainly','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(38,'ch04-futuretech','Lidar vs Cameras: How Self-Driving Cars See','Robots & Autonomy','F3','Trade-offs of each sensor','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(39,'ch04-futuretech','Why Chips Can''t Shrink Forever','Computing','F2','Quantum tunneling and heat','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(40,'ch04-futuretech','Beaming Solar Power From Space','Energy','F1','Caltech''s 2023 in-space power transmission demo; meter','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(41,'ch05-history','The Man Who Didn''t Start a Nuclear War','Close Calls','F2','Stanislav Petrov''s 1983 false alarm','config','in_production','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(42,'ch05-history','The Wrong Turn in Sarajevo','Tiny Mistakes','F1','1914: the driver''s wrong turn put Franz Ferdinand in front of Princip','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(43,'ch05-history','The Great Emu War','Strange but True','F3','Australia, 1932: machine guns vs emus','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(44,'ch05-history','The Submarine Officer Who Said No','Close Calls','F2','Vasili Arkhipov aboard B-59, 1962','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(45,'ch05-history','The Dancing Plague of 1518','Strange but True','F3','Strasbourg''s mysterious dancing epidemic','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(46,'ch05-history','Boston''s Great Molasses Flood','Strange but True','F3','1919 tank failure; told non-graphically','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(47,'ch05-history','A Moldy Dish Changed Medicine','Tiny Mistakes','F1','Fleming''s 1928 return from holiday and penicillin','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(48,'ch05-history','The Word That Opened the Berlin Wall','Tiny Mistakes','F1','Schabowski''s ''immediately'' at the 1989 press conference','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(49,'ch05-history','Napoleon Wasn''t Short','Myth Busting','F4','French vs English inches and propaganda','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(50,'ch05-history','Close Calls of the Cold War','Close Calls','F5','4-episode Series: Arkhipov (1962), Petrov (1983) and two more','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(51,'ch06-food','Why Onions Make You Cry','Taste & Senses','F1','Enzymes release syn-propanethial-S-oxide','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(52,'ch06-food','Why Popcorn Pops','Food Physics','F1','Water inside the kernel turns to steam and bursts the hull','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(53,'ch06-food','The Maillard Reaction, Explained','Kitchen Chemistry','F1','Why seared food tastes better than boiled','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(54,'ch06-food','Why Pringles Are Saddle-Shaped','Why It''s Shaped Like That','F3','Hyperbolic paraboloid: stacking and strength','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(55,'ch06-food','Why Bread Goes Stale','Kitchen Chemistry','F2','Starch retrogradation, not just drying','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(56,'ch06-food','Why Spicy Food ''Burns''','Taste & Senses','F4','Capsaicin activates heat receptors (TRPV1)','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(57,'ch06-food','Why Honey Almost Never Spoils','Kitchen Chemistry','F1','Low water activity and acidity','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(58,'ch06-food','Does Salt Make Water Boil Faster?','Food Myths','F2','Effect is tiny; boiling point actually rises slightly','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(59,'ch06-food','Why Mint Feels Cold','Taste & Senses','F4','Menthol activates cold receptors (TRPM8)','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(60,'ch06-food','The Science of the Perfect Steak','Kitchen Chemistry','F5','3-episode Series: Maillard, resting, salt','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(61,'ch07-maps','The Town Where the Border Runs Through Houses','Weird Borders','F2','Baarle-Nassau / Baarle-Hertog','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(62,'ch07-maps','Greenland vs Africa: The Real Size','True Size','F3','Mercator distortion; Africa ~14x Greenland','config','in_production','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(63,'ch07-maps','Half the World Lives Inside This Circle','Where People Live','F1','The ''Valeriepieris circle'' in Asia','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(64,'ch07-maps','Why Most Canadians Live Near the US Border','Geography Explains','F4','Climate, farmland, history','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(65,'ch07-maps','The US Town You Can Only Drive To Through Canada','Weird Borders','F2','Point Roberts, Washington','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(66,'ch07-maps','The Hidden Cables That Carry the Internet','Hidden Networks','F1','Undersea cable map','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(67,'ch07-maps','Egypt Lives on a Thin Green Line','Where People Live','F4','~95% of people on a small share of land along the Nile','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(68,'ch07-maps','The Country With the Most Time Zones','Weird Borders','F1','France, thanks to overseas territories (12)','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(69,'ch07-maps','Bir Tawil: The Land No Country Claims','Weird Borders','F2','Egypt-Sudan border quirk','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(70,'ch07-maps','Why Chile Is So Long and Thin','Geography Explains','F5','Episode 1 of the ''Countries Shaped by Mountains'' Series','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(71,'ch08-words','Muscle Means ''Little Mouse''','Everyday Words','F1','Latin musculus','config','in_production','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(72,'ch08-words','''Nice'' Used to Mean Foolish','Everyday Words','F3','Latin nescius, ''ignorant''','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(73,'ch08-words','Were Romans Really Paid in Salt?','Fake Origins','F2','Salarium: the salt link is real, the ''paid in salt'' story is doubtful','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(74,'ch08-words','The Number Hidden in ''Quarantine''','Borrowed Words','F1','Venetian quaranta giorni, forty days','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(75,'ch08-words','''Robot'' Comes From a Play','Borrowed Words','F1','Czech robota; Karel Čapek''s R.U.R. (1920)','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(76,'ch08-words','A Disaster Is a ''Bad Star''','Everyday Words','F1','dis- + astro: astrology roots','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(77,'ch08-words','''Goodbye'' Is a Shortened Prayer','Phrase Origins','F3','''God be with ye''','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(78,'ch08-words','OK Started as a Joke','Everyday Words','F1','1839 Boston fad: ''oll korrect''','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(79,'ch08-words','''Silly'' Used to Mean Blessed','Everyday Words','F3','Old English sælig','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(80,'ch08-words','Why English Spelling Makes No Sense','English Is Weird','F5','3-episode Series: the printing press, the Great Vowel Shift, borrowed spellings','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(81,'ch09-horror','The Night Shift Rules at Marrow Lake Motel','Rules Horror','F1','Season 1, 6 episodes; each rule broken escalates the story','config','in_production','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(82,'ch09-horror','Missed Call From My Own Number','POV Nightmares','F2','3:12 a.m. universe anchor','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(83,'ch09-horror','Floor Zero','Liminal Places','F2','An elevator button that shouldn''t exist','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(84,'ch09-horror','The Lighthouse Keeper''s Last Log','Found Notes & Tapes','F4','Diary entries that change handwriting','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(85,'ch09-horror','Black Shuck, Retold','Folklore Retold','F2','The ghostly dog of English coastal folklore in an original modern retelling','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(86,'ch09-horror','The Broadcast Only One Town Can Hear','Found Notes & Tapes','F4','Analog emergency broadcast (fictional)','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(87,'ch09-horror','Three Knocks After Midnight','Rules Horror','F3','House rules left by the previous owner','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(88,'ch09-horror','The Empty Highway','POV Nightmares','F2','Second-person; the radio knows you','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(89,'ch09-horror','Krampus Night, Retold','Folklore Retold','F2','Alpine December folklore (seasonal), non-graphic','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(90,'ch09-horror','The Ice Machine on Floor Two','Liminal Places','F5','Two lines and one shot: every ice machine hums, and this one stops when you walk past','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(91,'ch10-psychology','Why People Gave the Wrong Answer on Purpose','Social Behavior','F1','Asch conformity experiments (1950s)','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(92,'ch10-psychology','The Smoke-Filled Room','Social Behavior','F1','Latané & Darley (1968): groups react slower','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(93,'ch10-psychology','The Marshmallow Test, Revisited','Did It Replicate?','F3','Original Stanford studies vs 2018 replication with controls','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(94,'ch10-psychology','The Invisible Gorilla','Memory & Perception','F4','Simons & Chabris (1999) inattentional blindness','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(95,'ch10-psychology','What''s Wrong With the Stanford Prison Experiment','Did It Replicate?','F3','Methodological critiques','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(96,'ch10-psychology','The 10% Brain Myth','Brain Bugs','F2','Where it came from; imaging shows the whole brain is used','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(97,'ch10-psychology','Anchoring: The Spinning Wheel Study','Brain Bugs','F2','Tversky & Kahneman (1974)','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(98,'ch10-psychology','What Dunning-Kruger Actually Found','Did It Replicate?','F3','1999 paper vs the internet meme','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(99,'ch10-psychology','Why You Like Things You''ve Seen Before','Brain Bugs','F2','Mere-exposure effect (Zajonc, 1968)','config','open','2026-12-15 23:19:46');
INSERT INTO "ideas" VALUES(100,'ch10-psychology','How False Memories Are Made','Memory & Perception','F5','3-episode Series: Loftus''s car-crash wording study, the ''lost in the mall'' study, how recall rebuilds a memory','config','open','2026-12-15 23:19:46');
CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT);
INSERT INTO "meta" VALUES('schema_version','1');
CREATE TABLE metrics_daily (
    channel_id   TEXT NOT NULL REFERENCES channels(id),
    day          TEXT NOT NULL,
    youtube_id   TEXT NOT NULL DEFAULT '',
    source       TEXT NOT NULL,             -- analytics_api | studio_csv
    views        INTEGER,
    engaged_views INTEGER,
    minutes_watched REAL,
    average_view_pct REAL,
    viewed_vs_swiped_pct REAL,              -- Studio only (not in the Analytics API)
    subscribers_gained INTEGER,
    subscribers_lost INTEGER,
    likes        INTEGER,
    comments     INTEGER,
    shares       INTEGER,
    estimated_revenue REAL,
    PRIMARY KEY (channel_id, day, youtube_id, source)
);
CREATE TABLE playlists (
    channel_id  TEXT NOT NULL REFERENCES channels(id),
    series_name TEXT NOT NULL,
    playlist_id TEXT NOT NULL,
    PRIMARY KEY (channel_id, series_name)
);
CREATE TABLE qa_runs (
    id        INTEGER PRIMARY KEY,
    video_id  INTEGER NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    passed    INTEGER NOT NULL,
    results   TEXT NOT NULL,                -- JSON list of {check, ok, blocking, detail}
    ran_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO "qa_runs" VALUES(1,1,1,'[{"id": "1", "label": "Unique thesis or reveal", "ok": true, "blocking": true, "detail": "Every time you flex, you are showing off a Latin mouse, and Greek made the very "}, {"id": "2", "label": "Original script (not read from a site, Reddit or the news)", "ok": true, "blocking": true, "detail": ""}, {"id": "3", "label": "Every asset registered with a licence", "ok": true, "blocking": true, "detail": "3 assets"}, {"id": "4", "label": "Similarity to the channel''s last 30 scripts below 0.25", "ok": true, "blocking": true, "detail": "max 0.00"}, {"id": "5", "label": "Realistic synthetic media declared (true/false)", "ok": true, "blocking": true, "detail": "synthetic_media: False"}, {"id": "6", "label": "No AI persona giving health, finance, legal or political advice", "ok": true, "blocking": true, "detail": "sensitive_advice: False"}, {"id": "7", "label": "No gore or profanity", "ok": true, "blocking": true, "detail": ""}, {"id": "8", "label": "Factual sources listed", "ok": true, "blocking": true, "detail": "1 source URLs"}, {"id": "9", "label": "Music licensed; no Content ID-claimed track in a Short over 60 s", "ok": true, "blocking": true, "detail": "0 music assets"}, {"id": "S1", "label": "Duration within the Shorts limit (180 s)", "ok": true, "blocking": true, "detail": "39 s (103 words)"}, {"id": "S2", "label": "Format and hook exist in the channel config", "ok": true, "blocking": true, "detail": "format=''F1'' hook=''H1''"}, {"id": "S3", "label": "Title 1-100 chars, description <= 5000, tags <= 500 chars", "ok": true, "blocking": true, "detail": "title 27, description 55, tags 45"}, {"id": "S4", "label": "Published content in English", "ok": true, "blocking": true, "detail": "0 non-ASCII letters"}, {"id": "S5", "label": "Paid product placement declared (true/false)", "ok": true, "blocking": true, "detail": "paid_product_placement: False"}, {"id": "S6", "label": "Fiction labelled as fiction; nonfiction not marked fiction", "ok": true, "blocking": true, "detail": "channel nonfiction, fiction: False"}, {"id": "S7", "label": "Rendered video file present", "ok": true, "blocking": true, "detail": "renders/ch08-words/muscle-means-little-mouse.mp4"}]','2026-12-15 23:19:48');
INSERT INTO "qa_runs" VALUES(2,2,1,'[{"id": "1", "label": "Unique thesis or reveal", "ok": true, "blocking": true, "detail": "On the map you grew up with Greenland looks like Africa''s twin, but Africa is ab"}, {"id": "2", "label": "Original script (not read from a site, Reddit or the news)", "ok": true, "blocking": true, "detail": ""}, {"id": "3", "label": "Every asset registered with a licence", "ok": true, "blocking": true, "detail": "4 assets"}, {"id": "4", "label": "Similarity to the channel''s last 30 scripts below 0.25", "ok": true, "blocking": true, "detail": "max 0.00"}, {"id": "5", "label": "Realistic synthetic media declared (true/false)", "ok": true, "blocking": true, "detail": "synthetic_media: False"}, {"id": "6", "label": "No AI persona giving health, finance, legal or political advice", "ok": true, "blocking": true, "detail": "sensitive_advice: False"}, {"id": "7", "label": "No gore or profanity", "ok": true, "blocking": true, "detail": ""}, {"id": "8", "label": "Factual sources listed", "ok": true, "blocking": true, "detail": "3 source URLs"}, {"id": "9", "label": "Music licensed; no Content ID-claimed track in a Short over 60 s", "ok": true, "blocking": true, "detail": "0 music assets"}, {"id": "S1", "label": "Duration within the Shorts limit (180 s)", "ok": true, "blocking": true, "detail": "34 s (92 words)"}, {"id": "S2", "label": "Format and hook exist in the channel config", "ok": true, "blocking": true, "detail": "format=''F3'' hook=''H1''"}, {"id": "S3", "label": "Title 1-100 chars, description <= 5000, tags <= 500 chars", "ok": true, "blocking": true, "detail": "title 34, description 112, tags 45"}, {"id": "S4", "label": "Published content in English", "ok": true, "blocking": true, "detail": "0 non-ASCII letters"}, {"id": "S5", "label": "Paid product placement declared (true/false)", "ok": true, "blocking": true, "detail": "paid_product_placement: False"}, {"id": "S6", "label": "Fiction labelled as fiction; nonfiction not marked fiction", "ok": true, "blocking": true, "detail": "channel nonfiction, fiction: False"}, {"id": "S7", "label": "Rendered video file present", "ok": true, "blocking": true, "detail": "renders/ch07-maps/greenland-vs-africa-the-real-size.mp4"}]','2026-12-15 23:19:48');
INSERT INTO "qa_runs" VALUES(3,1,1,'[{"id": "1", "label": "Unique thesis or reveal", "ok": true, "blocking": true, "detail": "Every time you flex, you are showing off a Latin mouse, and Greek made the very "}, {"id": "2", "label": "Original script (not read from a site, Reddit or the news)", "ok": true, "blocking": true, "detail": ""}, {"id": "3", "label": "Every asset registered with a licence", "ok": true, "blocking": true, "detail": "3 assets"}, {"id": "4", "label": "Similarity to the channel''s last 30 scripts below 0.25", "ok": true, "blocking": true, "detail": "max 0.00"}, {"id": "5", "label": "Realistic synthetic media declared (true/false)", "ok": true, "blocking": true, "detail": "synthetic_media: False"}, {"id": "6", "label": "No AI persona giving health, finance, legal or political advice", "ok": true, "blocking": true, "detail": "sensitive_advice: False"}, {"id": "7", "label": "No gore or profanity", "ok": true, "blocking": true, "detail": ""}, {"id": "8", "label": "Factual sources listed", "ok": true, "blocking": true, "detail": "1 source URLs"}, {"id": "9", "label": "Music licensed; no Content ID-claimed track in a Short over 60 s", "ok": true, "blocking": true, "detail": "0 music assets"}, {"id": "S1", "label": "Duration within the Shorts limit (180 s)", "ok": true, "blocking": true, "detail": "54 s (render, 103 words)"}, {"id": "S2", "label": "Format and hook exist in the channel config", "ok": true, "blocking": true, "detail": "format=''F1'' hook=''H1''"}, {"id": "S3", "label": "Title 1-100 chars, description <= 5000, tags <= 500 chars", "ok": true, "blocking": true, "detail": "title 27, description 55, tags 45"}, {"id": "S4", "label": "Published content in English", "ok": true, "blocking": true, "detail": "0 non-ASCII letters"}, {"id": "S5", "label": "Paid product placement declared (true/false)", "ok": true, "blocking": true, "detail": "paid_product_placement: False"}, {"id": "S6", "label": "Fiction labelled as fiction; nonfiction not marked fiction", "ok": true, "blocking": true, "detail": "channel nonfiction, fiction: False"}, {"id": "S7", "label": "Rendered video file present", "ok": true, "blocking": true, "detail": "renders/ch08-words/muscle-means-little-mouse.mp4"}, {"id": "S8", "label": "Narration source recorded (AI voice model or recorded file)", "ok": true, "blocking": true, "detail": "OpenRouter elevenlabs/eleven-v3, stock voice ''lily''"}, {"id": "W1", "label": "Length close to the format range (30-45s)", "ok": false, "blocking": false, "detail": "54 s"}]','2026-12-15 23:24:47');
INSERT INTO "qa_runs" VALUES(4,2,1,'[{"id": "1", "label": "Unique thesis or reveal", "ok": true, "blocking": true, "detail": "On the map you grew up with Greenland looks like Africa''s twin, but Africa is ab"}, {"id": "2", "label": "Original script (not read from a site, Reddit or the news)", "ok": true, "blocking": true, "detail": ""}, {"id": "3", "label": "Every asset registered with a licence", "ok": true, "blocking": true, "detail": "4 assets"}, {"id": "4", "label": "Similarity to the channel''s last 30 scripts below 0.25", "ok": true, "blocking": true, "detail": "max 0.00"}, {"id": "5", "label": "Realistic synthetic media declared (true/false)", "ok": true, "blocking": true, "detail": "synthetic_media: False"}, {"id": "6", "label": "No AI persona giving health, finance, legal or political advice", "ok": true, "blocking": true, "detail": "sensitive_advice: False"}, {"id": "7", "label": "No gore or profanity", "ok": true, "blocking": true, "detail": ""}, {"id": "8", "label": "Factual sources listed", "ok": true, "blocking": true, "detail": "3 source URLs"}, {"id": "9", "label": "Music licensed; no Content ID-claimed track in a Short over 60 s", "ok": true, "blocking": true, "detail": "0 music assets"}, {"id": "S1", "label": "Duration within the Shorts limit (180 s)", "ok": true, "blocking": true, "detail": "42 s (render, 92 words)"}, {"id": "S2", "label": "Format and hook exist in the channel config", "ok": true, "blocking": true, "detail": "format=''F3'' hook=''H1''"}, {"id": "S3", "label": "Title 1-100 chars, description <= 5000, tags <= 500 chars", "ok": true, "blocking": true, "detail": "title 34, description 112, tags 45"}, {"id": "S4", "label": "Published content in English", "ok": true, "blocking": true, "detail": "0 non-ASCII letters"}, {"id": "S5", "label": "Paid product placement declared (true/false)", "ok": true, "blocking": true, "detail": "paid_product_placement: False"}, {"id": "S6", "label": "Fiction labelled as fiction; nonfiction not marked fiction", "ok": true, "blocking": true, "detail": "channel nonfiction, fiction: False"}, {"id": "S7", "label": "Rendered video file present", "ok": true, "blocking": true, "detail": "renders/ch07-maps/greenland-vs-africa-the-real-size.mp4"}, {"id": "S8", "label": "Narration source recorded (AI voice model or recorded file)", "ok": true, "blocking": true, "detail": "OpenRouter elevenlabs/eleven-v3, stock voice ''eric''"}]','2026-12-15 23:24:47');
INSERT INTO "qa_runs" VALUES(5,3,1,'[{"id": "1", "label": "Unique thesis or reveal", "ok": true, "blocking": true, "detail": "Before Mario, Nintendo''s business was hand-printed flower cards, and it stayed a"}, {"id": "2", "label": "Original script (not read from a site, Reddit or the news)", "ok": true, "blocking": true, "detail": ""}, {"id": "3", "label": "Every asset registered with a licence", "ok": true, "blocking": true, "detail": "3 assets"}, {"id": "4", "label": "Similarity to the channel''s last 30 scripts below 0.25", "ok": true, "blocking": true, "detail": "max 0.00"}, {"id": "5", "label": "Realistic synthetic media declared (true/false)", "ok": true, "blocking": true, "detail": "synthetic_media: False"}, {"id": "6", "label": "No AI persona giving health, finance, legal or political advice", "ok": true, "blocking": true, "detail": "sensitive_advice: False"}, {"id": "7", "label": "No gore or profanity", "ok": true, "blocking": true, "detail": ""}, {"id": "8", "label": "Factual sources listed", "ok": true, "blocking": true, "detail": "4 source URLs"}, {"id": "9", "label": "Music licensed; no Content ID-claimed track in a Short over 60 s", "ok": true, "blocking": true, "detail": "0 music assets"}, {"id": "S1", "label": "Duration within the Shorts limit (180 s)", "ok": true, "blocking": true, "detail": "40 s (estimate, 107 words)"}, {"id": "S2", "label": "Format and hook exist in the channel config", "ok": true, "blocking": true, "detail": "format=''F3'' hook=''H1''"}, {"id": "S3", "label": "Title 1-100 chars, description <= 5000, tags <= 500 chars", "ok": true, "blocking": true, "detail": "title 42, description 77, tags 49"}, {"id": "S4", "label": "Published content in English", "ok": true, "blocking": true, "detail": "0 non-ASCII letters"}, {"id": "S5", "label": "Paid product placement declared (true/false)", "ok": true, "blocking": true, "detail": "paid_product_placement: False"}, {"id": "S6", "label": "Fiction labelled as fiction; nonfiction not marked fiction", "ok": true, "blocking": true, "detail": "channel nonfiction, fiction: False"}]','2026-12-15 23:26:53');
INSERT INTO "qa_runs" VALUES(6,4,1,'[{"id": "1", "label": "Unique thesis or reveal", "ok": true, "blocking": true, "detail": "Petrov''s reason was a logic test: a real first strike would be hundreds of missi"}, {"id": "2", "label": "Original script (not read from a site, Reddit or the news)", "ok": true, "blocking": true, "detail": ""}, {"id": "3", "label": "Every asset registered with a licence", "ok": true, "blocking": true, "detail": "4 assets"}, {"id": "4", "label": "Similarity to the channel''s last 30 scripts below 0.25", "ok": true, "blocking": true, "detail": "max 0.00"}, {"id": "5", "label": "Realistic synthetic media declared (true/false)", "ok": true, "blocking": true, "detail": "synthetic_media: False"}, {"id": "6", "label": "No AI persona giving health, finance, legal or political advice", "ok": true, "blocking": true, "detail": "sensitive_advice: False"}, {"id": "7", "label": "No gore or profanity", "ok": true, "blocking": true, "detail": ""}, {"id": "8", "label": "Factual sources listed", "ok": true, "blocking": true, "detail": "2 source URLs"}, {"id": "9", "label": "Music licensed; no Content ID-claimed track in a Short over 60 s", "ok": true, "blocking": true, "detail": "0 music assets"}, {"id": "S1", "label": "Duration within the Shorts limit (180 s)", "ok": true, "blocking": true, "detail": "53 s (estimate, 136 words)"}, {"id": "S2", "label": "Format and hook exist in the channel config", "ok": true, "blocking": true, "detail": "format=''F2'' hook=''H1''"}, {"id": "S3", "label": "Title 1-100 chars, description <= 5000, tags <= 500 chars", "ok": true, "blocking": true, "detail": "title 38, description 122, tags 45"}, {"id": "S4", "label": "Published content in English", "ok": true, "blocking": true, "detail": "0 non-ASCII letters"}, {"id": "S5", "label": "Paid product placement declared (true/false)", "ok": true, "blocking": true, "detail": "paid_product_placement: False"}, {"id": "S6", "label": "Fiction labelled as fiction; nonfiction not marked fiction", "ok": true, "blocking": true, "detail": "channel nonfiction, fiction: False"}]','2026-12-15 23:26:53');
INSERT INTO "qa_runs" VALUES(7,5,1,'[{"id": "1", "label": "Unique thesis or reveal", "ok": true, "blocking": true, "detail": "The voice on the lobby phone is the narrator himself, calling from a later night"}, {"id": "2", "label": "Original script (not read from a site, Reddit or the news)", "ok": true, "blocking": true, "detail": ""}, {"id": "3", "label": "Every asset registered with a licence", "ok": true, "blocking": true, "detail": "3 assets"}, {"id": "4", "label": "Similarity to the channel''s last 30 scripts below 0.25", "ok": true, "blocking": true, "detail": "max 0.00"}, {"id": "5", "label": "Realistic synthetic media declared (true/false)", "ok": true, "blocking": true, "detail": "synthetic_media: False"}, {"id": "6", "label": "No AI persona giving health, finance, legal or political advice", "ok": true, "blocking": true, "detail": "sensitive_advice: False"}, {"id": "7", "label": "No gore or profanity", "ok": true, "blocking": true, "detail": ""}, {"id": "8", "label": "Factual sources listed", "ok": true, "blocking": true, "detail": "fiction channel: not required"}, {"id": "9", "label": "Music licensed; no Content ID-claimed track in a Short over 60 s", "ok": true, "blocking": true, "detail": "0 music assets"}, {"id": "S1", "label": "Duration within the Shorts limit (180 s)", "ok": true, "blocking": true, "detail": "61 s (estimate, 135 words)"}, {"id": "S2", "label": "Format and hook exist in the channel config", "ok": true, "blocking": true, "detail": "format=''F1'' hook=''H1''"}, {"id": "S3", "label": "Title 1-100 chars, description <= 5000, tags <= 500 chars", "ok": true, "blocking": true, "detail": "title 38, description 53, tags 52"}, {"id": "S4", "label": "Published content in English", "ok": true, "blocking": true, "detail": "0 non-ASCII letters"}, {"id": "S5", "label": "Paid product placement declared (true/false)", "ok": true, "blocking": true, "detail": "paid_product_placement: False"}, {"id": "S6", "label": "Fiction labelled as fiction; nonfiction not marked fiction", "ok": true, "blocking": true, "detail": "channel fiction, fiction: True"}]','2026-12-15 23:26:53');
INSERT INTO "qa_runs" VALUES(8,3,1,'[{"id": "1", "label": "Unique thesis or reveal", "ok": true, "blocking": true, "detail": "Before Mario, Nintendo''s business was hand-printed flower cards, and it stayed a"}, {"id": "2", "label": "Original script (not read from a site, Reddit or the news)", "ok": true, "blocking": true, "detail": ""}, {"id": "3", "label": "Every asset registered with a licence", "ok": true, "blocking": true, "detail": "3 assets"}, {"id": "4", "label": "Similarity to the channel''s last 30 scripts below 0.25", "ok": true, "blocking": true, "detail": "max 0.00"}, {"id": "5", "label": "Realistic synthetic media declared (true/false)", "ok": true, "blocking": true, "detail": "synthetic_media: False"}, {"id": "6", "label": "No AI persona giving health, finance, legal or political advice", "ok": true, "blocking": true, "detail": "sensitive_advice: False"}, {"id": "7", "label": "No gore or profanity", "ok": true, "blocking": true, "detail": ""}, {"id": "8", "label": "Factual sources listed", "ok": true, "blocking": true, "detail": "4 source URLs"}, {"id": "9", "label": "Music licensed; no Content ID-claimed track in a Short over 60 s", "ok": true, "blocking": true, "detail": "0 music assets"}, {"id": "S1", "label": "Duration within the Shorts limit (180 s)", "ok": true, "blocking": true, "detail": "40 s (estimate, 107 words)"}, {"id": "S2", "label": "Format and hook exist in the channel config", "ok": true, "blocking": true, "detail": "format=''F3'' hook=''H1''"}, {"id": "S3", "label": "Title 1-100 chars, description <= 5000, tags <= 500 chars", "ok": true, "blocking": true, "detail": "title 42, description 77, tags 49"}, {"id": "S4", "label": "Published content in English", "ok": true, "blocking": true, "detail": "0 non-ASCII letters"}, {"id": "S5", "label": "Paid product placement declared (true/false)", "ok": true, "blocking": true, "detail": "paid_product_placement: False"}, {"id": "S6", "label": "Fiction labelled as fiction; nonfiction not marked fiction", "ok": true, "blocking": true, "detail": "channel nonfiction, fiction: False"}]','2026-12-15 23:26:53');
INSERT INTO "qa_runs" VALUES(9,4,1,'[{"id": "1", "label": "Unique thesis or reveal", "ok": true, "blocking": true, "detail": "Petrov''s reason was a logic test: a real first strike would be hundreds of missi"}, {"id": "2", "label": "Original script (not read from a site, Reddit or the news)", "ok": true, "blocking": true, "detail": ""}, {"id": "3", "label": "Every asset registered with a licence", "ok": true, "blocking": true, "detail": "4 assets"}, {"id": "4", "label": "Similarity to the channel''s last 30 scripts below 0.25", "ok": true, "blocking": true, "detail": "max 0.00"}, {"id": "5", "label": "Realistic synthetic media declared (true/false)", "ok": true, "blocking": true, "detail": "synthetic_media: False"}, {"id": "6", "label": "No AI persona giving health, finance, legal or political advice", "ok": true, "blocking": true, "detail": "sensitive_advice: False"}, {"id": "7", "label": "No gore or profanity", "ok": true, "blocking": true, "detail": ""}, {"id": "8", "label": "Factual sources listed", "ok": true, "blocking": true, "detail": "2 source URLs"}, {"id": "9", "label": "Music licensed; no Content ID-claimed track in a Short over 60 s", "ok": true, "blocking": true, "detail": "0 music assets"}, {"id": "S1", "label": "Duration within the Shorts limit (180 s)", "ok": true, "blocking": true, "detail": "53 s (estimate, 136 words)"}, {"id": "S2", "label": "Format and hook exist in the channel config", "ok": true, "blocking": true, "detail": "format=''F2'' hook=''H1''"}, {"id": "S3", "label": "Title 1-100 chars, description <= 5000, tags <= 500 chars", "ok": true, "blocking": true, "detail": "title 38, description 122, tags 45"}, {"id": "S4", "label": "Published content in English", "ok": true, "blocking": true, "detail": "0 non-ASCII letters"}, {"id": "S5", "label": "Paid product placement declared (true/false)", "ok": true, "blocking": true, "detail": "paid_product_placement: False"}, {"id": "S6", "label": "Fiction labelled as fiction; nonfiction not marked fiction", "ok": true, "blocking": true, "detail": "channel nonfiction, fiction: False"}]','2026-12-15 23:26:53');
INSERT INTO "qa_runs" VALUES(10,5,1,'[{"id": "1", "label": "Unique thesis or reveal", "ok": true, "blocking": true, "detail": "The voice on the lobby phone is the narrator himself, calling from a later night"}, {"id": "2", "label": "Original script (not read from a site, Reddit or the news)", "ok": true, "blocking": true, "detail": ""}, {"id": "3", "label": "Every asset registered with a licence", "ok": true, "blocking": true, "detail": "3 assets"}, {"id": "4", "label": "Similarity to the channel''s last 30 scripts below 0.25", "ok": true, "blocking": true, "detail": "max 0.00"}, {"id": "5", "label": "Realistic synthetic media declared (true/false)", "ok": true, "blocking": true, "detail": "synthetic_media: False"}, {"id": "6", "label": "No AI persona giving health, finance, legal or political advice", "ok": true, "blocking": true, "detail": "sensitive_advice: False"}, {"id": "7", "label": "No gore or profanity", "ok": true, "blocking": true, "detail": ""}, {"id": "8", "label": "Factual sources listed", "ok": true, "blocking": true, "detail": "fiction channel: not required"}, {"id": "9", "label": "Music licensed; no Content ID-claimed track in a Short over 60 s", "ok": true, "blocking": true, "detail": "0 music assets"}, {"id": "S1", "label": "Duration within the Shorts limit (180 s)", "ok": true, "blocking": true, "detail": "61 s (estimate, 135 words)"}, {"id": "S2", "label": "Format and hook exist in the channel config", "ok": true, "blocking": true, "detail": "format=''F1'' hook=''H1''"}, {"id": "S3", "label": "Title 1-100 chars, description <= 5000, tags <= 500 chars", "ok": true, "blocking": true, "detail": "title 38, description 53, tags 52"}, {"id": "S4", "label": "Published content in English", "ok": true, "blocking": true, "detail": "0 non-ASCII letters"}, {"id": "S5", "label": "Paid product placement declared (true/false)", "ok": true, "blocking": true, "detail": "paid_product_placement: False"}, {"id": "S6", "label": "Fiction labelled as fiction; nonfiction not marked fiction", "ok": true, "blocking": true, "detail": "channel fiction, fiction: True"}]','2026-12-15 23:26:53');
CREATE TABLE uploads (
    id         INTEGER PRIMARY KEY,
    video_id   INTEGER NOT NULL REFERENCES videos(id),
    mode       TEXT NOT NULL CHECK (mode IN ('dry_run','live')),
    request    TEXT NOT NULL,               -- JSON body sent (or that would be sent)
    response   TEXT,
    ok         INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE video_assets (
    video_id INTEGER NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    asset_id INTEGER NOT NULL REFERENCES assets(id),
    PRIMARY KEY (video_id, asset_id)
);
INSERT INTO "video_assets" VALUES(1,18);
INSERT INTO "video_assets" VALUES(2,19);
CREATE TABLE videos (
    id             INTEGER PRIMARY KEY,
    channel_id     TEXT NOT NULL REFERENCES channels(id),
    idea_id        INTEGER REFERENCES ideas(id),
    script_path    TEXT NOT NULL UNIQUE,
    render_path    TEXT,
    thumbnail_path TEXT,
    title          TEXT NOT NULL,
    format         TEXT,
    hook           TEXT,
    series_name    TEXT,
    series_episode INTEGER,
    duration_s     REAL,
    status         TEXT NOT NULL DEFAULT 'scripted' CHECK (status IN
                   ('scripted','produced','qa_failed','qa_passed','approved','scheduled','published','rejected')),
    qa_signed_by   TEXT,
    qa_signed_at   TEXT,
    approved_sha   TEXT,                    -- sha256 of script + render at sign-off; upload refuses if changed
    publish_at     TEXT,                    -- UTC ISO-8601
    youtube_id     TEXT,
    created_at     TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO "videos" VALUES(1,'ch08-words',71,'channels/ch08-words/scripts/muscle-means-little-mouse.md','renders/ch08-words/muscle-means-little-mouse.mp4',NULL,'Muscle Means ''Little Mouse''','F1','H1',NULL,NULL,38.6,'qa_passed',NULL,NULL,NULL,NULL,NULL,'2026-12-15 23:19:46','2026-12-15 23:24:47');
INSERT INTO "videos" VALUES(2,'ch07-maps',62,'channels/ch07-maps/scripts/greenland-vs-africa-the-real-size.md','renders/ch07-maps/greenland-vs-africa-the-real-size.mp4',NULL,'Greenland vs Africa: The Real Size','F3','H1',NULL,NULL,33.5,'qa_passed',NULL,NULL,NULL,NULL,NULL,'2026-12-15 23:19:46','2026-12-15 23:24:47');
INSERT INTO "videos" VALUES(3,'ch03-business',24,'channels/ch03-business/scripts/nintendo-started-as-a-playing-card-company.md',NULL,NULL,'Nintendo Started as a Playing Card Company','F3','H1',NULL,NULL,40.1,'scripted',NULL,NULL,NULL,NULL,NULL,'2026-12-15 23:26:53','2026-12-15 23:26:53');
INSERT INTO "videos" VALUES(4,'ch05-history',41,'channels/ch05-history/scripts/the-man-who-didnt-start-a-nuclear-war.md',NULL,NULL,'The Man Who Didn''t Start a Nuclear War','F2','H1',NULL,NULL,52.6,'scripted',NULL,NULL,NULL,NULL,NULL,'2026-12-15 23:26:53','2026-12-15 23:26:53');
INSERT INTO "videos" VALUES(5,'ch09-horror',81,'channels/ch09-horror/scripts/marrow-lake-01-rule-one.md',NULL,NULL,'Rule One: Never Answer the Lobby Phone','F1','H1','Marrow Lake Motel',1,61.1,'scripted',NULL,NULL,NULL,NULL,NULL,'2026-12-15 23:26:53','2026-12-15 23:26:53');
CREATE INDEX idx_videos_channel_status ON videos(channel_id, status);
CREATE INDEX idx_metrics_channel_day ON metrics_daily(channel_id, day);
COMMIT;
