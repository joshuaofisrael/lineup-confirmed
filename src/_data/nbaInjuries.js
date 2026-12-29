// Official NBA injury report for one Eastern date.
// Statuses and reasons are copied from the league PDF. Never guess.
const SOURCE = {
  name: "NBA official injury report, Dec. 29, 2026, 1:30 p.m. ET",
  url: "https://ak-static.cms.nba.com/referee/injury/Injury-Report_2026-12-29_01_30PM.pdf",
};

const report = {
  date: "2026-12-29",
  label: "Tuesday, December 29, 2026",
  reportTime: "1:30 p.m. ET",
  updated: "2026-12-29T18:30:00Z",
  source: SOURCE,
  indexUrl: "https://www.nba.com/players/injury-report",
  games: [
    {
      matchup: "Chicago Bulls at Atlanta Hawks",
      time: "7 p.m. ET",
      away: {
        team: "Bulls",
        players: [
          { name: "Tobe Awaka", status: "Out", reason: "G League - Two-Way" },
          { name: "Nic Claxton", status: "Probable", reason: "Left Midfoot Sprain" },
          { name: "Zach Collins", status: "Questionable", reason: "Illness" },
          { name: "Jaylin Sellers", status: "Out", reason: "G League - Two-Way" },
          { name: "Jalen Smith", status: "Out", reason: "Left Calf Strain" },
          { name: "Dailyn Swain", status: "Out", reason: "G League - On Assignment" },
        ],
      },
      home: {
        team: "Hawks",
        players: [
          { name: "Rafael Castro", status: "Doubtful", reason: "G League - Two-Way" },
          { name: "Mouhamed Gueye", status: "Out", reason: "Left Foot Fracture" },
          { name: "Jalen Johnson", status: "Out", reason: "Left Ankle Sprain" },
          { name: "Corey Kispert", status: "Questionable", reason: "Personal Reasons" },
          { name: "CJ McCollum", status: "Probable", reason: "Left Calf Strain" },
          { name: "Asa Newell", status: "Out", reason: "Left Great Toe Surgery" },
          { name: "Henri Veesaar", status: "Out", reason: "Right ACL Repair / Surgery" },
          { name: "Aaron Wiggins", status: "Out", reason: "Left Achilles Tendinitis / Tendinopathy" },
        ],
      },
    },
    {
      matchup: "LA Clippers at Indiana Pacers",
      time: "7 p.m. ET",
      away: {
        team: "Clippers",
        players: [
          { name: "Bradley Beal", status: "Out", reason: "Right Knee Injury Management" },
          { name: "Darius Garland", status: "Doubtful", reason: "Left Ankle Sprain" },
          { name: "Isaiah Jackson", status: "Probable", reason: "Illness" },
          { name: "Nick Martinelli", status: "Out", reason: "G League - Two-Way" },
          { name: "Baba Miller", status: "Probable", reason: "Right Foot Inflammation / Soreness" },
          { name: "Jordan Miller", status: "Out", reason: "Left Rotator Cuff Surgery" },
        ],
      },
      home: {
        team: "Pacers",
        players: [
          { name: "Tyrese Haliburton", status: "Out", reason: "Left Hamstring Strain" },
          { name: "Quenton Jackson", status: "Out", reason: "Left 5th Metatarsal Fracture (Jones Fracture)" },
          { name: "Ben Sheppard", status: "Out", reason: "Left Meniscus Surgery" },
          { name: "Pascal Siakam", status: "Questionable", reason: "Personal Reasons" },
          { name: "Jarace Walker", status: "Questionable", reason: "Illness" },
        ],
      },
    },
    {
      matchup: "Orlando Magic at Charlotte Hornets",
      time: "7 p.m. ET",
      away: {
        team: "Magic",
        players: [
          { name: "Paolo Banchero", status: "Out", reason: "Right High Ankle Sprain" },
          { name: "Goga Bitadze", status: "Out", reason: "Left Ruptured pectoral tendon" },
          { name: "Jonathan Isaac", status: "Out", reason: "Left Knee Injury Management" },
          { name: "Izaiyah Nelson", status: "Out", reason: "Left Ankle injury recovery" },
          { name: "Noah Penda", status: "Out", reason: "Right Partially torn hamstring" },
          { name: "Jase Richardson", status: "Available", reason: "Concussion Protocol" },
          { name: "Franz Wagner", status: "Out", reason: "Left Ankle Sprain" },
        ],
      },
      home: {
        team: "Hornets",
        players: [
          { name: "Moussa Diabate", status: "Probable", reason: "Concussion-like symptoms" },
          { name: "Kon Knueppel", status: "Out", reason: "Left Hamstring Strain" },
          { name: "Naz Reid", status: "Probable", reason: "Right Patellar Tendinopathy" },
          { name: "Coby White", status: "Out", reason: "Left Groin Strain" },
        ],
      },
    },
    {
      matchup: "Miami Heat at Dallas Mavericks",
      time: "8 p.m. ET",
      away: {
        team: "Heat",
        players: [
          { name: "Tre Donaldson", status: "Out", reason: "G League - Two-Way" },
          { name: "Vladislav Goldin", status: "Out", reason: "G League - Two-Way" },
        ],
      },
      home: {
        team: "Mavericks",
        players: [
          { name: "Jett Howard", status: "Out", reason: "Right Knee Sprain" },
          { name: "Kyrie Irving", status: "Out", reason: "Left Knee Injury Management" },
          { name: "Tobi Lawal", status: "Out", reason: "Right Ankle Impingement" },
          { name: "Dereck Lively II", status: "Out", reason: "Right Foot Surgery" },
          { name: "Caleb Martin", status: "Available", reason: "Right Thumb Splint" },
          { name: "P.J. Washington", status: "Out", reason: "Left Fourth Finger Sprain" },
        ],
      },
    },
    {
      matchup: "Milwaukee Bucks at Oklahoma City Thunder",
      time: "8 p.m. ET",
      away: {
        team: "Bucks",
        players: [
          { name: "Jaime Jaquez Jr.", status: "Out", reason: "Left Ankle Synovitis" },
          { name: "Kam Jones", status: "Out", reason: "G League - Two-Way" },
          { name: "Kyle Kuzma", status: "Out", reason: "Right External Oblique Muscle Strain" },
          { name: "Ryan Rollins", status: "Out", reason: "Lumbar Spine Spasm" },
          { name: "Myles Turner", status: "Out", reason: "Right MCL Sprain" },
        ],
      },
      home: {
        team: "Thunder",
        players: [
          { name: "Chet Holmgren", status: "Out", reason: "Right Knee/ Injury Recovery" },
          { name: "Ajay Mitchell", status: "Out", reason: "Left Knee/ Torn ACL-MCL" },
          { name: "Thomas Sorber", status: "Out", reason: "Right Knee Surgery" },
          { name: "Cason Wallace", status: "Out", reason: "Left Shoulder Surgery" },
          { name: "Jalen Williams", status: "Out", reason: "Left Ankle Surgery" },
          { name: "Jaylin Williams", status: "Out", reason: "Illness" },
        ],
      },
    },
    {
      matchup: "San Antonio Spurs at Memphis Grizzlies",
      time: "8 p.m. ET",
      away: {
        team: "Spurs",
        players: [
          { name: "De'Aaron Fox", status: "Out", reason: "Right Hamstring Strain" },
          { name: "Keldon Johnson", status: "Out", reason: "Right Hamstring Strain" },
          { name: "Jordan McLaughlin", status: "Questionable", reason: "Illness" },
          { name: "Jayden Quaintance", status: "Out", reason: "Right Knee Surgery" },
          { name: "Victor Wembanyama", status: "Questionable", reason: "Left Ankle Sprain" },
        ],
      },
      home: {
        team: "Grizzlies",
        players: [
          { name: "GG Jackson", status: "Out", reason: "Left 5th Metatarsal Fracture" },
          { name: "Ty Jerome", status: "Out", reason: "Right Hamstring Strain" },
          { name: "Karim Lopez", status: "Out", reason: "Right Hamstring Strain" },
          { name: "Kris Murray", status: "Questionable", reason: "Low Back Soreness" },
          { name: "Quinten Post", status: "Out", reason: "Left Ankle Sprain" },
          { name: "Richie Saunders", status: "Out", reason: "Right Knee Surgery" },
        ],
      },
    },
    {
      matchup: "Brooklyn Nets at Portland Trail Blazers",
      time: "10 p.m. ET",
      away: {
        team: "Nets",
        players: [
          { name: "Chaney Johnson", status: "Out", reason: "G League - Two-Way" },
          { name: "Drake Powell", status: "Out", reason: "G League - On Assignment" },
          { name: "Ben Saraf", status: "Out", reason: "G League - On Assignment" },
          { name: "Nolan Traore", status: "Out", reason: "Right Hamstring Strain" },
        ],
      },
      home: {
        team: "Trail Blazers",
        players: [
          { name: "Donovan Clingan", status: "Questionable", reason: "Right Ankle Sprain" },
          { name: "Vit Krejci", status: "Out", reason: "Left Ankle Fracture" },
          { name: "Damian Lillard", status: "Questionable", reason: "Right Calf Injury Management" },
          { name: "Shaedon Sharpe", status: "Out", reason: "Right Meniscus Surgery" },
          { name: "John Tonje", status: "Questionable", reason: "G League - Two-Way" },
          { name: "Hansen Yang", status: "Questionable", reason: "G League - On Assignment" },
          { name: "Chris Youngblood", status: "Out", reason: "G League - Two-Way" },
        ],
      },
    },
    {
      matchup: "Philadelphia 76ers at Sacramento Kings",
      time: "10 p.m. ET",
      away: {
        team: "76ers",
        players: [
          { name: "Jaylen Brown", status: "Questionable", reason: "Left Hamstring Injury Management" },
          { name: "Joel Embiid", status: "Questionable", reason: "Left Ankle Sprain/Bone Bruise Injury Management" },
          { name: "Ariel Hukporti", status: "Out", reason: "Right Achilles Tendon Rupture / Tear" },
          { name: "LeBron James", status: "Questionable", reason: "Low Back/Sciatica Management" },
        ],
      },
      home: {
        team: "Kings",
        players: [
          { name: "Leaky Black", status: "Out", reason: "Left Plantar Fasciitis" },
          { name: "Jonathan Mogbo", status: "Out", reason: "G League - Two-Way" },
          { name: "Keegan Murray", status: "Out", reason: "Left Ankle Injury Management" },
          { name: "Sean Pedulla", status: "Out", reason: "G League - Two-Way" },
          { name: "Ben Simmons", status: "Out", reason: "Right Achilles Tendon Repair / Surgery" },
        ],
      },
    },
    {
      matchup: "Houston Rockets at Los Angeles Lakers",
      time: "10:30 p.m. ET",
      away: {
        team: "Rockets",
        players: [
          { name: "Quadir Copeland", status: "Out", reason: "G League - Two-Way" },
          { name: "Julian Phillips", status: "Out", reason: "G League - Two-Way" },
          { name: "Bruce Thornton", status: "Out", reason: "G League - On Assignment" },
        ],
      },
      home: {
        team: "Lakers",
        players: [
          { name: "Cameron Carr", status: "Out", reason: "Right Hip Contusion" },
          { name: "Luka Doncic", status: "Questionable", reason: "Right Quadriceps Contusion" },
          { name: "Quentin Grimes", status: "Available", reason: "Right Finger Splint" },
          { name: "Adou Thiero", status: "Available", reason: "Face Mask" },
        ],
      },
    },
  ],
};

export default report;
