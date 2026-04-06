const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

// Rich, realistic seed data — 2024 full year + early 2026
const SEED_DATA = [
  // Jan 2026
  { date:'2026-01-03T09:00:00Z', amount:85000, category:'Revenue', status:'Paid', user_id:'Salary Credit', user_profile:'https://i.pravatar.cc/150?img=1', note:'Monthly salary' },
  { date:'2026-01-05T11:00:00Z', amount:2100,  category:'Expense', status:'Paid', user_id:'Big Basket',    user_profile:'https://i.pravatar.cc/150?img=2', note:'Grocery run' },
  { date:'2026-01-08T14:00:00Z', amount:1200,  category:'Expense', status:'Paid', user_id:'Swiggy',        user_profile:'https://i.pravatar.cc/150?img=3', note:'Food delivery' },
  { date:'2026-01-10T10:00:00Z', amount:15000, category:'Revenue', status:'Paid', user_id:'Freelance - UI', user_profile:'https://i.pravatar.cc/150?img=4', note:'Design project' },
  { date:'2026-01-12T16:00:00Z', amount:8500,  category:'Expense', status:'Paid', user_id:'Myntra',        user_profile:'https://i.pravatar.cc/150?img=5', note:'Winter collection' },
  { date:'2026-01-15T09:30:00Z', amount:5000,  category:'Expense', status:'Paid', user_id:'Zerodha',       user_profile:'https://i.pravatar.cc/150?img=6', note:'SIP investment' },
  { date:'2026-01-18T13:00:00Z', amount:450,   category:'Expense', status:'Paid', user_id:'BSNL',          user_profile:'https://i.pravatar.cc/150?img=7', note:'Internet bill' },
  { date:'2026-01-20T17:00:00Z', amount:3200,  category:'Revenue', status:'Pending', user_id:'Client - Logo', user_profile:'https://i.pravatar.cc/150?img=8', note:'Logo design' },
  { date:'2026-01-22T11:30:00Z', amount:1800,  category:'Expense', status:'Paid', user_id:'BookMyShow',    user_profile:'https://i.pravatar.cc/150?img=9', note:'Movie & dinner' },
  { date:'2026-01-25T08:00:00Z', amount:2200,  category:'Expense', status:'Pending', user_id:'MakeMyTrip', user_profile:'https://i.pravatar.cc/150?img=10', note:'Weekend trip' },
  { date:'2026-01-28T15:00:00Z', amount:950,   category:'Expense', status:'Paid', user_id:'Uber',          user_profile:'https://i.pravatar.cc/150?img=11', note:'Office commute' },

  // Feb 2026
  { date:'2026-02-03T09:00:00Z', amount:85000, category:'Revenue', status:'Paid', user_id:'Salary Credit', user_profile:'https://i.pravatar.cc/150?img=1', note:'Monthly salary' },
  { date:'2026-02-05T12:00:00Z', amount:1950,  category:'Expense', status:'Paid', user_id:'Nature\'s Basket', user_profile:'https://i.pravatar.cc/150?img=2', note:'Groceries' },
  { date:'2026-02-07T18:00:00Z', amount:6800,  category:'Expense', status:'Paid', user_id:'Flipkart',      user_profile:'https://i.pravatar.cc/150?img=3', note:'Electronics' },
  { date:'2026-02-10T10:00:00Z', amount:12000, category:'Revenue', status:'Paid', user_id:'Freelance - Web', user_profile:'https://i.pravatar.cc/150?img=4', note:'Website build' },
  { date:'2026-02-12T14:00:00Z', amount:5000,  category:'Expense', status:'Paid', user_id:'Zerodha',       user_profile:'https://i.pravatar.cc/150?img=6', note:'SIP investment' },
  { date:'2026-02-14T20:00:00Z', amount:3500,  category:'Expense', status:'Paid', user_id:'Zomato',        user_profile:'https://i.pravatar.cc/150?img=5', note:'Valentine dinner' },
  { date:'2026-02-16T09:00:00Z', amount:2650,  category:'Expense', status:'Paid', user_id:'Apollo Pharmacy', user_profile:'https://i.pravatar.cc/150?img=7', note:'Health checkup' },
  { date:'2026-02-18T11:00:00Z', amount:399,   category:'Expense', status:'Paid', user_id:'Jio',           user_profile:'https://i.pravatar.cc/150?img=8', note:'Mobile recharge' },
  { date:'2026-02-20T15:00:00Z', amount:8500,  category:'Expense', status:'Paid', user_id:'Goa Trip',      user_profile:'https://i.pravatar.cc/150?img=9', note:'Weekend getaway' },
  { date:'2026-02-22T10:30:00Z', amount:2400,  category:'Expense', status:'Pending', user_id:'Udemy',      user_profile:'https://i.pravatar.cc/150?img=10', note:'Online course' },
  { date:'2026-02-25T14:00:00Z', amount:1420,  category:'Expense', status:'Paid', user_id:'Rapido',        user_profile:'https://i.pravatar.cc/150?img=11', note:'Commute' },
  { date:'2026-02-28T09:00:00Z', amount:5500,  category:'Revenue', status:'Paid', user_id:'Dividend',      user_profile:'https://i.pravatar.cc/150?img=12', note:'Quarterly dividend' },

  // Mar 2026
  { date:'2026-03-03T09:00:00Z', amount:85000, category:'Revenue', status:'Paid', user_id:'Salary Credit', user_profile:'https://i.pravatar.cc/150?img=1', note:'Monthly salary' },
  { date:'2026-03-05T11:30:00Z', amount:2100,  category:'Expense', status:'Paid', user_id:'Big Basket',    user_profile:'https://i.pravatar.cc/150?img=2', note:'Groceries' },
  { date:'2026-03-07T16:00:00Z', amount:1850,  category:'Expense', status:'Paid', user_id:'Zomato',        user_profile:'https://i.pravatar.cc/150?img=3', note:'Restaurant dinner' },
  { date:'2026-03-10T09:00:00Z', amount:22000, category:'Revenue', status:'Paid', user_id:'Consulting Fee', user_profile:'https://i.pravatar.cc/150?img=4', note:'Product strategy' },
  { date:'2026-03-12T13:00:00Z', amount:5600,  category:'Expense', status:'Paid', user_id:'Flipkart',      user_profile:'https://i.pravatar.cc/150?img=5', note:'Laptop accessories' },
  { date:'2026-03-14T10:00:00Z', amount:5000,  category:'Expense', status:'Paid', user_id:'Zerodha',       user_profile:'https://i.pravatar.cc/150?img=6', note:'SIP investment' },
  { date:'2026-03-16T14:30:00Z', amount:800,   category:'Expense', status:'Paid', user_id:'PVR Cinemas',   user_profile:'https://i.pravatar.cc/150?img=7', note:'Movie tickets' },
  { date:'2026-03-18T09:30:00Z', amount:3200,  category:'Revenue', status:'Paid', user_id:'Dividend Income', user_profile:'https://i.pravatar.cc/150?img=8', note:'Stock dividend' },
  { date:'2026-03-20T11:00:00Z', amount:8500,  category:'Expense', status:'Paid', user_id:'Goa Weekend',   user_profile:'https://i.pravatar.cc/150?img=9', note:'Travel & stay' },
  { date:'2026-03-22T14:00:00Z', amount:399,   category:'Expense', status:'Paid', user_id:'BSNL',          user_profile:'https://i.pravatar.cc/150?img=10', note:'Mobile recharge' },
  { date:'2026-03-24T10:00:00Z', amount:2498,  category:'Expense', status:'Paid', user_id:'Coursera',      user_profile:'https://i.pravatar.cc/150?img=11', note:'ML course' },
  { date:'2026-03-26T16:00:00Z', amount:399,   category:'Expense', status:'Paid', user_id:'Airtel',        user_profile:'https://i.pravatar.cc/150?img=12', note:'Broadband' },
  { date:'2026-03-28T12:00:00Z', amount:5600,  category:'Expense', status:'Paid', user_id:'Myntra',        user_profile:'https://i.pravatar.cc/150?img=3', note:'Holi shopping' },
  { date:'2026-03-30T18:00:00Z', amount:1850,  category:'Expense', status:'Paid', user_id:'Taj Restaurant', user_profile:'https://i.pravatar.cc/150?img=5', note:'Family dinner' },
  { date:'2026-03-25T09:00:00Z', amount:3200,  category:'Revenue', status:'Paid', user_id:'Dividend Income', user_profile:'https://i.pravatar.cc/150?img=8', note:'Investment returns' },
  { date:'2026-03-21T11:00:00Z', amount:2100,  category:'Expense', status:'Paid', user_id:'Grocery Store', user_profile:'https://i.pravatar.cc/150?img=2', note:'Weekly groceries' },
  { date:'2026-03-19T14:00:00Z', amount:3420,  category:'Expense', status:'Paid', user_id:'Rapido',        user_profile:'https://i.pravatar.cc/150?img=11', note:'Monthly transport' },
  { date:'2026-03-15T10:00:00Z', amount:2650,  category:'Expense', status:'Paid', user_id:'Fortis Hospital', user_profile:'https://i.pravatar.cc/150?img=7', note:'Annual checkup' },
  { date:'2026-03-11T16:00:00Z', amount:3268,  category:'Expense', status:'Paid', user_id:'PVR Cinemas',   user_profile:'https://i.pravatar.cc/150?img=9', note:'Entertainment' },
];

const connectDB = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/finance_dashboard';
    await mongoose.connect(MONGODB_URI);
    console.log('📦 Connected to MongoDB');

    const count = await Transaction.countDocuments();
    if (count === 0) {
      console.log('🌱 Seeding transaction data...');
      await Transaction.insertMany(SEED_DATA);
      console.log(`✅ Seeded ${SEED_DATA.length} transactions`);
    } else {
      console.log(`ℹ️  ${count} transactions already exist. Skipping seed.`);
    }
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

module.exports = connectDB;
