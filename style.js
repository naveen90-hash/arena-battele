let walletBalance = 100;
let currentFilter = 'ALL';

// Sample Tournament Data (Later, this will come from your Backend/Database)
const tournaments = [
  {
    id: 1,
    game: 'Free Fire',
    title: 'Bermuda Clash Squad',
    type: 'Squad',
    map: 'Bermuda',
    entryFee: 20,
    prizePool: 500,
    perKill: 10,
    slotsFilled: 32,
    maxSlots: 48,
    time: 'Today, 8:00 PM',
    roomId: '88492011',
    roomPass: 'FF2026',
    joined: false
  },
  {
    id: 2,
    game: 'BGMI',
    title: 'Erangel Pro Scrims',
    type: 'Squad',
    map: 'Erangel',
    entryFee: 30,
    prizePool: 1200,
    perKill: 20,
    slotsFilled: 64,
    maxSlots: 100,
    time: 'Today, 9:00 PM',
    roomId: '44910234',
    roomPass: 'BGMI99',
    joined: false
  },
  {
    id: 3,
    game: 'Free Fire',
    title: 'Free Solo Rush',
    type: 'Solo',
    map: 'Purgatory',
    entryFee: 0,
    prizePool: 100,
    perKill: 5,
    slotsFilled: 40,
    maxSlots: 48,
    time: 'Tomorrow, 5:00 PM',
    roomId: '77123009',
    roomPass: 'FREEWIN',
    joined: false
  }
];

function renderTournaments() {
  const grid = document.getElementById('tournament-grid');
  grid.innerHTML = '';

  const filtered = currentFilter === 'ALL'
    ? tournaments
    : tournaments.filter(t => t.game === currentFilter);

  filtered.forEach(t => {
    const badgeClass = t.game === 'Free Fire' ? 'ff' : 'bgmi';
    const buttonHTML = t.joined
      ? `<button class="btn-success" onclick="showRoomDetails(${t.id})">View Room ID & Pass</button>`
      : `<button class="btn-primary" onclick="joinTournament(${t.id})">Join (${t.entryFee === 0 ? 'Free' : '₹' + t.entryFee})</button>`;

    grid.innerHTML += `
      <div class="card">
        <span class="badge ${badgeClass}">${t.game} • ${t.type}</span>
        <h3>${t.title}</h3>
        <div class="card-info">
          <div><strong>Map:</strong> ${t.map}</div>
          <div><strong>Prize:</strong> ₹${t.prizePool}</div>
          <div><strong>Per Kill:</strong> ₹${t.perKill}</div>
          <div><strong>Time:</strong> ${t.time}</div>
        </div>
        <div class="slots">Slots: ${t.slotsFilled} / ${t.maxSlots} Joined</div>
        ${buttonHTML}
      </div>
    `;
  });
}

function filterGame(game, btn) {
  currentFilter = game;
  document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
  btn.classList.add('active');
  renderTournaments();
}

function joinTournament(id) {
  const t = tournaments.find(item => item.id === id);
  if (!t || t.joined) return;

  if (walletBalance < t.entryFee) {
    alert('Insufficient wallet balance!');
    return;
  }

  walletBalance -= t.entryFee;
  t.slotsFilled += 1;
  t.joined = true;

  document.getElementById('wallet-balance').innerText = `₹${walletBalance}`;
  renderTournaments();
  alert(`Successfully joined ${t.title}! Click "View Room ID & Pass" to see room details.`);
}

function showRoomDetails(id) {
  const t = tournaments.find(item => item.id === id);
  document.getElementById('room-title').innerText = t.title;
  document.getElementById('room-id-text').innerText = t.roomId;
  document.getElementById('room-pass-text').innerText = t.roomPass;
  document.getElementById('room-modal').classList.remove('hidden');
}

function closeRoomModal() {
  document.getElementById('room-modal').classList.add('hidden');
}

function openProfileModal() {
  document.getElementById('profile-modal').classList.remove('hidden');
}

function closeProfileModal() {
  document.getElementById('profile-modal').classList.add('hidden');
}
function getRazorpay() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
}

function saveProfile() {
  const ign = document.getElementById('ign-input').value;
  if (!ign) {
    alert('Please enter your In-Game Name (IGN)');
    return;
  }
  localStorage.setItem('playerIGN', ign);
  alert(`Saved profile for ${ign}!`);
  closeProfileModal();
}


// Initial render
renderTournaments();
