const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { tournaments: [], registrations: [] };
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/tournaments', (req, res) => {
  const data = readData();
  res.json(data.tournaments);
});

app.post('/api/tournaments', (req, res) => {
  const data = readData();
  const nextId = data.tournaments.length
    ? Math.max(...data.tournaments.map((t) => t.id)) + 1
    : 1;

  const newMatch = {
    id: nextId,
    game: req.body.game,
    mode: req.body.mode,
    title: req.body.title,
    map: req.body.map,
    entryFee: Number(req.body.entryFee) || 0,
    prizePool: Number(req.body.prizePool) || 0,
    perKill: Number(req.body.perKill) || 10,
    slotsFilled: 0,
    maxSlots: req.body.game === 'BGMI' ? 100 : 48,
    roomId: req.body.roomId || '',
    roomPass: req.body.roomPass || ''
  };

  data.tournaments.push(newMatch);
  writeData(data);
  res.status(201).json({ message: 'Match created!', match: newMatch });
});

app.post('/api/join', (req, res) => {
  const { tournamentId, teamName, captainUid } = req.body;
  const data = readData();
  const match = data.tournaments.find((t) => String(t.id) === String(tournamentId));

  if (!match) {
    return res.status(404).json({ message: 'Match not found' });
  }
  if (match.slotsFilled >= match.maxSlots) {
    return res.status(400).json({ message: 'Match is already full' });
  }

  match.slotsFilled += 1;
  data.registrations.push({
    tournamentId: match.id,
    teamName,
    captainUid,
    joinedAt: new Date().toISOString()
  });

  writeData(data);
  res.json({
    message: 'Successfully joined!',
    roomId: match.roomId,
    roomPass: match.roomPass
  });
});
  writeData(data);
  res.json({
    message: 'Successfully joined!',
    roomId: match.roomId,
    roomPass: match.roomPass
  });
});

// ---> PASTE PART 1 HERE <---
app.post('/api/tournaments', (req, res) => {
  // ... your existing tournament code ...
});
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'change-me-123';

app.post('/api/tournaments', (req, res) => {
  const key = req.headers['x-admin-key'] || req.body.adminKey;
  if (key !== ADMIN_PASSCODE) {
    return res.status(401).json({ message: 'Invalid admin passcode' });
  }

  const data = readData();
  const nextId = data.tournaments.length
    ? Math.max(...data.tournaments.map((t) => t.id)) + 1
    : 1;

  const newMatch = {
    id: nextId,
    game: req.body.game,
    mode: req.body.mode,
    title: req.body.title,
    map: req.body.map,
    entryFee: Number(req.body.entryFee) || 0,
    prizePool: Number(req.body.prizePool) || 0,
    perKill: Number(req.body.perKill) || 10,
    slotsFilled: 0,
    maxSlots: req.body.game === 'BGMI' ? 100 : 48,
    roomId: req.body.roomId || '',
    roomPass: req.body.roomPass || ''
  };

  data.tournaments.push(newMatch);
  writeData(data);
  res.status(201).json({ message: 'Match created!', match: newMatch });
});

// ---> REPLACE THE OLD /api/join BLOCK WITH PART 1 HERE <---
app.post('/api/join', (req, res) => {
  // ... new Part 1 code ...
});
// ---> END OF PART 1 <---

app.post('/api/login', (req, res) => {
  // ... your existing login code ...
});

  const data = readData();
  if (!Array.isArray(data.users)) data.users = [];

  let user = data.users.find((u) => u.contact === contact);
  if (!user) {
    user = {
      id: data.users.length + 1,
      ign: ign.trim(),
      contact: contact.trim(),
      gameId: gameId.trim(),
      walletBalance: 100
    };
    data.users.push(user);
    writeData(data);
  }

  res.json({ message: 'Logged in', user });
});

app.get('/api/registrations', (req, res) => {
  const data = readData();
  res.json(data.registrations || []);
});
// ---> END OF PART 1 <---

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
