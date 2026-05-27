const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Player = require('../models/Player');
const Coach = require('../models/Coach');
const Match = require('../models/Match');
const Finance = require('../models/Finance');
const Attendance = require('../models/Attendance');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ MongoDB Connected');
};

const seed = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Promise.all([
      User.deleteMany(), Player.deleteMany(), Coach.deleteMany(),
      Match.deleteMany(), Finance.deleteMany(), Attendance.deleteMany()
    ]);
    console.log('🗑️  Cleared existing data');

    // Create Users
    const users = await User.create([
      { name: 'Admin User', email: 'admin@gmail.com', password: 'admin123', role: 'admin', phone: '+250789000001' },
      { name: 'Coach Martinez', email: 'coach@gmail.com', password: 'coach123', role: 'coach', phone: '+250789000002' },
      { name: 'John Player', email: 'player@gmail.com', password: 'player123', role: 'player', phone: '+250789000003' },
      { name: 'Sarah Accountant', email: 'accountant@gmail.com', password: 'accountant123', role: 'accountant', phone: '+250789000004' },
      { name: 'Coach Thompson', email: 'coach2@gmail.com', password: 'coach123', role: 'coach', phone: '+250789000005' },
      { name: 'Marcus Sterling', email: 'player2@gmail.com', password: 'player123', role: 'player', phone: '+250789000006' },
      { name: 'Diego Fernandez', email: 'player3@gmail.com', password: 'player123', role: 'player', phone: '+250789000007' },
      { name: 'Kwame Asante', email: 'player4@gmail.com', password: 'player123', role: 'player', phone: '+250789000008' },
      { name: 'Luca Romano', email: 'player5@gmail.com', password: 'player123', role: 'player', phone: '+250789000009' },
      { name: 'James Okafor', email: 'player6@gmail.com', password: 'player123', role: 'player', phone: '+250789000010' },
    ]);
    console.log(`✅ Created ${users.length} users`);

    const [admin, coach1, player1, accountant, coach2, player2, player3, player4, player5, player6] = users;

    // Create Coaches
    const coaches = await Coach.create([
      {
        user: coach1._id, specialization: 'Head Coach', experience: 12,
        nationality: 'Spanish', dateOfBirth: new Date('1975-03-15'),
        contractEnd: new Date('2025-12-31'), salary: 8000,
        qualifications: ['UEFA Pro License', 'UEFA A License', 'Sports Science Degree'],
      },
      {
        user: coach2._id, specialization: 'Assistant Coach', experience: 7,
        nationality: 'English', dateOfBirth: new Date('1980-07-22'),
        contractEnd: new Date('2025-12-31'), salary: 4500,
        qualifications: ['UEFA B License', 'Fitness Coaching Certificate'],
      },
    ]);
    console.log(`✅ Created ${coaches.length} coaches`);

    // Create Players
    const players = await Player.create([
      {
        user: player1._id, jerseyNumber: 10, position: 'Midfielder',
        dateOfBirth: new Date('1998-04-12'), nationality: 'Rwandan',
        height: 178, weight: 74, salary: 2500, coach: coach1._id,
        contractEnd: new Date('2025-06-30'), status: 'active',
        stats: { matches: 18, goals: 12, assists: 8, yellowCards: 2, redCards: 0, minutesPlayed: 1620 },
      },
      {
        user: player2._id, jerseyNumber: 7, position: 'Forward',
        dateOfBirth: new Date('1999-08-25'), nationality: 'Ghanaian',
        height: 182, weight: 79, salary: 3000, coach: coach1._id,
        contractEnd: new Date('2025-06-30'), status: 'active',
        stats: { matches: 20, goals: 15, assists: 5, yellowCards: 3, redCards: 1, minutesPlayed: 1800 },
      },
      {
        user: player3._id, jerseyNumber: 1, position: 'Goalkeeper',
        dateOfBirth: new Date('1996-01-30'), nationality: 'Spanish',
        height: 190, weight: 85, salary: 2800, coach: coach2._id,
        contractEnd: new Date('2026-06-30'), status: 'active',
        stats: { matches: 22, goals: 0, assists: 1, yellowCards: 1, redCards: 0, minutesPlayed: 1980 },
      },
      {
        user: player4._id, jerseyNumber: 5, position: 'Defender',
        dateOfBirth: new Date('2000-11-14'), nationality: 'Kenyan',
        height: 185, weight: 82, salary: 2200, coach: coach2._id,
        contractEnd: new Date('2025-06-30'), status: 'injured',
        stats: { matches: 14, goals: 2, assists: 3, yellowCards: 4, redCards: 0, minutesPlayed: 1260 },
      },
      {
        user: player5._id, jerseyNumber: 9, position: 'Forward',
        dateOfBirth: new Date('1997-06-20'), nationality: 'Italian',
        height: 180, weight: 77, salary: 2700, coach: coach1._id,
        contractEnd: new Date('2026-06-30'), status: 'active',
        stats: { matches: 19, goals: 11, assists: 7, yellowCards: 1, redCards: 0, minutesPlayed: 1710 },
      },
      {
        user: player6._id, jerseyNumber: 4, position: 'Defender',
        dateOfBirth: new Date('2001-03-08'), nationality: 'Nigerian',
        height: 187, weight: 83, salary: 2100, coach: coach2._id,
        contractEnd: new Date('2025-12-31'), status: 'active',
        stats: { matches: 16, goals: 1, assists: 2, yellowCards: 3, redCards: 0, minutesPlayed: 1440 },
      },
    ]);
    console.log(`✅ Created ${players.length} players`);

    // Create Matches
    const matches = await Match.create([
      {
        opponent: 'Rayon Sports FC', venue: 'Amahoro Stadium', matchType: 'League',
        date: new Date('2024-01-15'), status: 'completed', homeAway: 'home',
        result: { homeScore: 3, awayScore: 1 },
        scorers: [
          { player: players[0]._id, minute: 23, type: 'goal' },
          { player: players[1]._id, minute: 45, type: 'goal' },
          { player: players[4]._id, minute: 78, type: 'goal' },
        ],
        lineup: [players[0]._id, players[1]._id, players[2]._id, players[3]._id, players[4]._id, players[5]._id],
      },
      {
        opponent: 'APR FC', venue: 'Kigali Stadium', matchType: 'League',
        date: new Date('2024-02-05'), status: 'completed', homeAway: 'away',
        result: { homeScore: 1, awayScore: 2 },
        scorers: [{ player: players[1]._id, minute: 34, type: 'goal' }, { player: players[4]._id, minute: 67, type: 'penalty' }],
        lineup: [players[0]._id, players[1]._id, players[2]._id, players[4]._id, players[5]._id],
      },
      {
        opponent: 'Mukura Victory', venue: 'Amahoro Stadium', matchType: 'Cup',
        date: new Date('2024-02-20'), status: 'completed', homeAway: 'home',
        result: { homeScore: 2, awayScore: 2 },
        scorers: [{ player: players[0]._id, minute: 55, type: 'goal' }, { player: players[1]._id, minute: 88, type: 'goal' }],
        lineup: [players[0]._id, players[1]._id, players[2]._id, players[3]._id, players[4]._id],
      },
      {
        opponent: 'Police FC', venue: 'Amahoro Stadium', matchType: 'League',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), status: 'scheduled', homeAway: 'home',
        result: { homeScore: 0, awayScore: 0 },
      },
      {
        opponent: 'Kiyovu Sports', venue: 'Kiyovu Ground', matchType: 'League',
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), status: 'scheduled', homeAway: 'away',
        result: { homeScore: 0, awayScore: 0 },
      },
    ]);
    console.log(`✅ Created ${matches.length} matches`);

    // Create Finance Records
    await Finance.create([
      { type: 'income', category: 'ticket_revenue', amount: 15000, description: 'Home match vs Rayon Sports - ticket sales', date: new Date('2024-01-15'), recordedBy: accountant._id },
      { type: 'income', category: 'sponsorship', amount: 50000, description: 'Annual sponsorship - MTN Rwanda', date: new Date('2024-01-01'), recordedBy: accountant._id },
      { type: 'expense', category: 'salary', amount: 18800, description: 'Monthly salaries - January 2024', date: new Date('2024-01-31'), recordedBy: accountant._id },
      { type: 'expense', category: 'equipment', amount: 5000, description: 'Training equipment purchase', date: new Date('2024-01-10'), recordedBy: accountant._id },
      { type: 'income', category: 'ticket_revenue', amount: 8000, description: 'Away match ticket allocation', date: new Date('2024-02-05'), recordedBy: accountant._id },
      { type: 'expense', category: 'travel', amount: 3500, description: 'Travel for away match - APR FC', date: new Date('2024-02-03'), recordedBy: accountant._id },
      { type: 'expense', category: 'medical', amount: 1200, description: 'Medical supplies and physio sessions', date: new Date('2024-02-12'), recordedBy: accountant._id },
      { type: 'expense', category: 'salary', amount: 18800, description: 'Monthly salaries - February 2024', date: new Date('2024-02-28'), recordedBy: accountant._id },
      { type: 'income', category: 'sponsorship', amount: 12000, description: 'Kit sponsorship deal', date: new Date('2024-02-15'), recordedBy: accountant._id },
      { type: 'expense', category: 'facility', amount: 2800, description: 'Stadium maintenance', date: new Date('2024-03-01'), recordedBy: accountant._id },
    ]);
    console.log('✅ Created finance records');

    // Create Attendance records
    const attendanceRecords = [];
    const now = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const statuses = ['present', 'present', 'present', 'late', 'absent'];
      for (const player of players) {
        attendanceRecords.push({
          player: player._id,
          date,
          type: 'training',
          status: statuses[Math.floor(Math.random() * statuses.length)],
          recordedBy: coach1._id,
        });
      }
    }
    await Attendance.insertMany(attendanceRecords);
    console.log(`✅ Created ${attendanceRecords.length} attendance records`);

    console.log('\n🎉 SEED COMPLETE!\n');
    console.log('='.repeat(50));
    console.log('📋 DEMO LOGIN CREDENTIALS:');
    console.log('='.repeat(50));
    console.log('ADMIN     → admin@gmail.com       / admin123');
    console.log('COACH     → coach@gmail.com       / coach123');
    console.log('PLAYER    → player@gmail.com      / player123');
    console.log('ACCOUNTANT→ accountant@gmail.com  / accountant123');
    console.log('='.repeat(50));

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seed();
