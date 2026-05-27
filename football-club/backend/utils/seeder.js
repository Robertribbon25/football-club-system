const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: '../.env' });
dotenv.config();

const User = require('../models/User');
const Player = require('../models/Player');
const Coach = require('../models/Coach');
const Match = require('../models/Match');
const Finance = require('../models/Finance');
const Attendance = require('../models/Attendance');
const Performance = require('../models/Performance');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB Connected for seeding...');
};

const seedData = async () => {
  await connectDB();
  
  // Clear all collections
  await User.deleteMany();
  await Player.deleteMany();
  await Coach.deleteMany();
  await Match.deleteMany();
  await Finance.deleteMany();
  await Attendance.deleteMany();
  await Performance.deleteMany();
  
  console.log('🗑️  Cleared all collections');

  // Create Users
  const users = await User.create([
    { name: 'Admin User', email: 'admin@gmail.com', password: 'admin123', role: 'admin', phone: '+1234567890', isActive: true },
    { name: 'John Smith', email: 'coach@gmail.com', password: 'coach123', role: 'coach', phone: '+1234567891', isActive: true },
    { name: 'Marcus Johnson', email: 'player@gmail.com', password: 'player123', role: 'player', phone: '+1234567892', isActive: true },
    { name: 'Sarah Williams', email: 'accountant@gmail.com', password: 'accountant123', role: 'accountant', phone: '+1234567893', isActive: true },
    { name: 'Carlos Rivera', email: 'carlos@gmail.com', password: 'player123', role: 'player', phone: '+1234567894', isActive: true },
    { name: 'Liam Thompson', email: 'liam@gmail.com', password: 'player123', role: 'player', phone: '+1234567895', isActive: true },
    { name: 'Diego Fernandez', email: 'diego@gmail.com', password: 'player123', role: 'player', phone: '+1234567896', isActive: true },
    { name: 'James Wilson', email: 'james@gmail.com', password: 'player123', role: 'player', phone: '+1234567897', isActive: true },
    { name: 'Kevin Hart', email: 'kevin@gmail.com', password: 'player123', role: 'player', phone: '+1234567898', isActive: true },
    { name: 'Alex Turner', email: 'alex@gmail.com', password: 'player123', role: 'player', phone: '+1234567899', isActive: true },
    { name: 'Mike Davis', email: 'mike@gmail.com', password: 'coach123', role: 'coach', phone: '+1234567800', isActive: true },
  ]);

  console.log(`✅ Created ${users.length} users`);

  const adminUser = users[0];
  const coachUser = users[1];
  const playerUser = users[2];

  // Create Player profiles
  const playerProfiles = await Player.create([
    { user: users[2]._id, jerseyNumber: 10, position: 'Forward', nationality: 'American', height: 180, weight: 75, salary: 5000, status: 'Active', stats: { goals: 12, assists: 8, matchesPlayed: 20, yellowCards: 2, minutesPlayed: 1780 }, contractStart: new Date('2023-01-01'), contractEnd: new Date('2025-12-31'), bio: 'Talented forward with great finishing ability' },
    { user: users[4]._id, jerseyNumber: 7, position: 'Winger', nationality: 'Spanish', height: 175, weight: 70, salary: 4500, status: 'Active', stats: { goals: 8, assists: 14, matchesPlayed: 22, yellowCards: 1, minutesPlayed: 1890 }, contractStart: new Date('2023-01-01'), contractEnd: new Date('2025-12-31') },
    { user: users[5]._id, jerseyNumber: 1, position: 'Goalkeeper', nationality: 'British', height: 190, weight: 85, salary: 4000, status: 'Active', stats: { cleanSheets: 8, matchesPlayed: 22, minutesPlayed: 1980 }, contractStart: new Date('2022-06-01'), contractEnd: new Date('2025-05-31') },
    { user: users[6]._id, jerseyNumber: 5, position: 'Defender', nationality: 'Spanish', height: 185, weight: 80, salary: 3800, status: 'Active', stats: { goals: 2, assists: 3, matchesPlayed: 21, yellowCards: 4, minutesPlayed: 1850 }, contractStart: new Date('2022-01-01'), contractEnd: new Date('2025-12-31') },
    { user: users[7]._id, jerseyNumber: 8, position: 'Midfielder', nationality: 'British', height: 178, weight: 73, salary: 4200, status: 'Injured', stats: { goals: 5, assists: 10, matchesPlayed: 15, yellowCards: 3, minutesPlayed: 1290 }, contractStart: new Date('2023-06-01'), contractEnd: new Date('2026-05-31') },
    { user: users[8]._id, jerseyNumber: 9, position: 'Forward', nationality: 'American', height: 182, weight: 78, salary: 4800, status: 'Active', stats: { goals: 10, assists: 4, matchesPlayed: 20, yellowCards: 1, minutesPlayed: 1720 }, contractStart: new Date('2023-01-01'), contractEnd: new Date('2025-12-31') },
    { user: users[9]._id, jerseyNumber: 4, position: 'Defender', nationality: 'British', height: 186, weight: 82, salary: 3600, status: 'Active', stats: { goals: 1, assists: 2, matchesPlayed: 22, yellowCards: 2, minutesPlayed: 1950 }, contractStart: new Date('2022-06-01'), contractEnd: new Date('2025-05-31') },
  ]);

  // Create Coach profiles
  await Coach.create([
    { user: users[1]._id, specialty: 'Head Coach', nationality: 'British', experience: 15, qualifications: ['UEFA Pro License', 'FA Level 4'], salary: 8000, contractStart: new Date('2022-01-01'), contractEnd: new Date('2026-12-31'), bio: 'Experienced head coach with 15 years in professional football' },
    { user: users[10]._id, specialty: 'Fitness Coach', nationality: 'German', experience: 8, qualifications: ['UEFA B License', 'Sports Science Degree'], salary: 5000, contractStart: new Date('2022-06-01'), contractEnd: new Date('2025-12-31') },
  ]);

  console.log('✅ Created player and coach profiles');

  // Create Matches
  const matches = await Match.create([
    { homeTeam: 'FC United', awayTeam: 'City FC', date: new Date('2024-11-05'), venue: 'United Stadium', competition: 'League', status: 'Completed', homeScore: 3, awayScore: 1, isHome: true, attendance: 25000, referee: 'Michael Oliver', scorers: [{ playerName: 'Marcus Johnson', minute: 23, type: 'Goal' }, { playerName: 'Carlos Rivera', minute: 45, type: 'Goal' }, { playerName: 'Kevin Hart', minute: 78, type: 'Goal' }] },
    { homeTeam: 'Rovers FC', awayTeam: 'FC United', date: new Date('2024-11-12'), venue: 'Rovers Ground', competition: 'League', status: 'Completed', homeScore: 1, awayScore: 2, isHome: false, attendance: 18000, referee: 'Anthony Taylor', scorers: [{ playerName: 'Marcus Johnson', minute: 34, type: 'Goal' }, { playerName: 'Kevin Hart', minute: 67, type: 'Goal' }] },
    { homeTeam: 'FC United', awayTeam: 'Athletic Club', date: new Date('2024-11-20'), venue: 'United Stadium', competition: 'Cup', status: 'Completed', homeScore: 2, awayScore: 2, isHome: true, attendance: 22000, referee: 'Paul Tierney' },
    { homeTeam: 'FC United', awayTeam: 'Metro United', date: new Date('2024-12-01'), venue: 'United Stadium', competition: 'League', status: 'Scheduled', isHome: true },
    { homeTeam: 'East FC', awayTeam: 'FC United', date: new Date('2024-12-08'), venue: 'East Ground', competition: 'League', status: 'Scheduled', isHome: false },
    { homeTeam: 'FC United', awayTeam: 'Champions XI', date: new Date('2024-12-15'), venue: 'United Stadium', competition: 'Champions League', status: 'Scheduled', isHome: true },
  ]);

  console.log(`✅ Created ${matches.length} matches`);

  // Create Finance records
  await Finance.create([
    { type: 'Income', category: 'Ticket Sales', amount: 125000, description: 'Home match ticket sales - City FC', date: new Date('2024-11-05'), status: 'Completed', recordedBy: adminUser._id },
    { type: 'Income', category: 'Sponsorship', amount: 50000, description: 'Monthly kit sponsorship - SportsBrand', date: new Date('2024-11-01'), status: 'Completed', recordedBy: adminUser._id },
    { type: 'Income', category: 'Merchandise', amount: 15000, description: 'Online merchandise sales - November', date: new Date('2024-11-30'), status: 'Completed', recordedBy: adminUser._id },
    { type: 'Expense', category: 'Salary', amount: 45000, description: 'Player and staff salaries - November', date: new Date('2024-11-30'), status: 'Completed', recordedBy: adminUser._id },
    { type: 'Expense', category: 'Equipment', amount: 8500, description: 'Training equipment and kit purchase', date: new Date('2024-11-15'), status: 'Completed', recordedBy: adminUser._id },
    { type: 'Expense', category: 'Travel', amount: 12000, description: 'Away match travel - Rovers FC', date: new Date('2024-11-12'), status: 'Completed', recordedBy: adminUser._id },
    { type: 'Expense', category: 'Medical', amount: 3500, description: 'Player medical and physio expenses', date: new Date('2024-11-20'), status: 'Completed', recordedBy: adminUser._id },
    { type: 'Income', category: 'Prize Money', amount: 25000, description: 'League position bonus payment', date: new Date('2024-10-31'), status: 'Completed', recordedBy: adminUser._id },
    { type: 'Expense', category: 'Facility', amount: 20000, description: 'Stadium maintenance and utilities', date: new Date('2024-11-01'), status: 'Completed', recordedBy: adminUser._id },
    { type: 'Income', category: 'Ticket Sales', amount: 85000, description: 'Cup match ticket sales - Athletic Club', date: new Date('2024-11-20'), status: 'Completed', recordedBy: adminUser._id },
  ]);

  console.log('✅ Created finance records');

  // Create Attendance
  const attendanceRecords = [];
  const sessions = [
    { type: 'Training', date: new Date('2024-11-04'), title: 'Pre-match Training' },
    { type: 'Match', date: new Date('2024-11-05'), title: 'League Match vs City FC', match: matches[0]._id },
    { type: 'Training', date: new Date('2024-11-07'), title: 'Recovery Session' },
    { type: 'Training', date: new Date('2024-11-11'), title: 'Tactics Training' },
    { type: 'Match', date: new Date('2024-11-12'), title: 'League Match at Rovers FC', match: matches[1]._id },
    { type: 'Meeting', date: new Date('2024-11-14'), title: 'Team Meeting' },
  ];

  const statuses = ['Present', 'Present', 'Present', 'Absent', 'Late', 'Present'];
  for (const player of playerProfiles) {
    for (let i = 0; i < sessions.length; i++) {
      attendanceRecords.push({ player: player.user, session: sessions[i], status: statuses[Math.floor(Math.random() * statuses.length)], recordedBy: coachUser._id });
    }
  }
  await Attendance.insertMany(attendanceRecords);
  console.log(`✅ Created ${attendanceRecords.length} attendance records`);

  // Create Performance records
  await Performance.create([
    { player: users[2]._id, match: matches[0]._id, date: new Date('2024-11-05'), type: 'Match', rating: 9, metrics: { goals: 1, assists: 1, shots: 5, shotsOnTarget: 3, passes: 42, passAccuracy: 88, tackles: 2, minutesPlayed: 90 }, notes: 'Excellent performance, clinical finishing', recordedBy: coachUser._id },
    { player: users[4]._id, match: matches[0]._id, date: new Date('2024-11-05'), type: 'Match', rating: 8, metrics: { goals: 0, assists: 2, shots: 3, shotsOnTarget: 1, passes: 55, passAccuracy: 91, tackles: 1, minutesPlayed: 90 }, recordedBy: coachUser._id },
    { player: users[2]._id, match: matches[1]._id, date: new Date('2024-11-12'), type: 'Match', rating: 8, metrics: { goals: 1, assists: 0, shots: 4, shotsOnTarget: 2, passes: 38, passAccuracy: 84, tackles: 3, minutesPlayed: 90 }, recordedBy: coachUser._id },
    { player: users[8]._id, match: matches[0]._id, date: new Date('2024-11-05'), type: 'Match', rating: 8, metrics: { goals: 1, assists: 0, shots: 6, shotsOnTarget: 3, passes: 35, passAccuracy: 80, minutesPlayed: 85 }, recordedBy: coachUser._id },
    { player: users[2]._id, date: new Date('2024-11-07'), type: 'Training', rating: 7, session: 'Recovery Session', metrics: { passes: 60, passAccuracy: 90, distanceCovered: 8, sprintSpeed: 28 }, recordedBy: coachUser._id },
  ]);

  console.log('✅ Created performance records');
  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Demo Login Credentials:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('ADMIN     → admin@gmail.com / admin123');
  console.log('COACH     → coach@gmail.com / coach123');
  console.log('PLAYER    → player@gmail.com / player123');
  console.log('ACCOUNTANT→ accountant@gmail.com / accountant123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  process.exit(0);
};

seedData().catch(err => { console.error(err); process.exit(1); });
