const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create a payment order
app.post('/api/create-order', async (req, res) => {
  const { amount } = req.body; // in Rupees
  try {
    const order = await razorpay.orders.create({
      amount: Number(amount) * 100, // Razorpay uses paise
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`
    });
    res.json({ orderId: order.id, amount: order.amount, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    res.status(500).json({ message: 'Order creation failed' });
  }
});

// Verify payment & credit wallet
app.post('/api/verify-payment', (req, res) => {
  const { userId, amount, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const sign = razorpay_order_id + '|' + razorpay_payment_id;
  const expectedSign = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(sign)
    .digest('hex');

  if (expectedSign !== razorpay_signature) {
    return res.status(400).json({ message: 'Invalid payment signature' });
  }

  const data = readData();
  const user = (data.users || []).find((u) => String(u.id) === String(userId));
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.walletBalance += Number(amount);
  writeData(data);

  res.json({ message: 'Wallet topped up!', user });
});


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
const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create a payment order
app.post('/api/create-order', async (req, res) => {
  const { amount } = req.body; // in Rupees
  try {
    const order = await razorpay.orders.create({
      amount: Number(amount) * 100, // Razorpay uses paise
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`
    });
    res.json({ orderId: order.id, amount: order.amount, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    res.status(500).json({ message: 'Order creation failed' });
  }
});

// Verify payment & credit wallet
app.post('/api/verify-payment', (req, res) => {
  const { userId, amount, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const sign = razorpay_order_id + '|' + razorpay_payment_id;
  const expectedSign = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(sign)
    .digest('hex');

  if (expectedSign !== razorpay_signature) {
    return res.status(400).json({ message: 'Invalid payment signature' });
  }

  const data = readData();
  const user = (data.users || []).find((u) => String(u.id) === String(userId));
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.walletBalance += Number(amount);
  writeData(data);

  res.json({ message: 'Wallet topped up!', user });
});
npm 

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
