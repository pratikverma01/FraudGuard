const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Transaction = require('./models/Transaction');
require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Transaction.deleteMany({});

    // Create demo users
    const adminUser = new User({
      username: 'admin',
      email: 'admin@demo.com',
      password: await bcrypt.hash('admin123', 12),
      role: 'admin'
    });

    const regularUser = new User({
      username: 'user',
      email: 'user@demo.com',
      password: await bcrypt.hash('user123', 12),
      role: 'user'
    });

    await adminUser.save();
    await regularUser.save();

    // Create sample transactions
    const sampleTransactions = [
      {
        transaction_id: 'TX001001',
        account_key: 'ACC001',
        user_id: regularUser._id,
        transaction_date: new Date('2024-01-15'),
        originator_name: 'John Smith',
        originator_country: 'US',
        beneficiary_name: 'Ahmed Hassan',
        beneficiary_account_number: '1234567890',
        beneficiary_country: 'AF', // High-risk country
        transaction_amount: 50000,
        currency_code: 'USD',
        payment_instruction: 'Urgent cash transfer for investment',
        payment_type: 'WIRE',
        amount_usd: 50000,
        conversion_rate: 1,
        rule_score: 13,
        is_suspicious: true,
        final_decision: 'Flagged',
        triggered_rules: ['High-risk beneficiary country', 'Suspicious keywords in payment instruction']
      },
      {
        transaction_id: 'TX001002',
        account_key: 'ACC002',
        user_id: regularUser._id,
        transaction_date: new Date('2024-01-16'),
        originator_name: 'Sarah Johnson',
        originator_country: 'GB',
        beneficiary_name: 'Pierre Dubois',
        beneficiary_account_number: '9876543210',
        beneficiary_country: 'FR',
        transaction_amount: 1500000,
        currency_code: 'USD',
        payment_instruction: 'Business acquisition payment',
        payment_type: 'SWIFT',
        amount_usd: 1500000,
        conversion_rate: 1,
        rule_score: 3,
        is_suspicious: true,
        final_decision: 'Suspicious',
        triggered_rules: ['Amount > 1M USD']
      },
      {
        transaction_id: 'TX001003',
        account_key: 'ACC003',
        user_id: adminUser._id,
        transaction_date: new Date('2024-01-17'),
        originator_name: 'Michael Brown',
        originator_country: 'US',
        beneficiary_name: 'Lisa Wang',
        beneficiary_account_number: '5555666677',
        beneficiary_country: 'CN',
        transaction_amount: 9500,
        currency_code: 'USD',
        payment_instruction: 'Regular business payment',
        payment_type: 'ACH',
        amount_usd: 9500,
        conversion_rate: 1,
        rule_score: 5,
        is_suspicious: true,
        final_decision: 'Suspicious',
        triggered_rules: ['Potential structuring (9K-10K range)']
      },
      {
        transaction_id: 'TX001004',
        account_key: 'ACC004',
        user_id: regularUser._id,
        transaction_date: new Date('2024-01-18'),
        originator_name: 'Emma Wilson',
        originator_country: 'CA',
        beneficiary_name: 'Hans Mueller',
        beneficiary_account_number: '1111222233',
        beneficiary_country: 'DE',
        transaction_amount: 25000,
        currency_code: 'EUR',
        payment_instruction: 'Equipment purchase',
        payment_type: 'WIRE',
        amount_usd: 27000,
        conversion_rate: 0.93,
        rule_score: 0,
        is_suspicious: false,
        final_decision: 'Normal',
        triggered_rules: []
      },
      {
        transaction_id: 'TX001005',
        account_key: 'ACC005',
        user_id: adminUser._id,
        transaction_date: new Date('2024-01-19'),
        originator_name: 'David Lee',
        originator_country: 'US',
        beneficiary_name: 'Anonymous Recipient',
        beneficiary_account_number: '9999888877',
        beneficiary_country: 'KP', // High-risk country
        transaction_amount: 10000,
        currency_code: 'USD',
        payment_instruction: 'Confidential transfer',
        payment_type: 'CASH',
        amount_usd: 10000,
        conversion_rate: 1,
        rule_score: 18,
        is_suspicious: true,
        final_decision: 'Flagged',
        triggered_rules: ['High-risk beneficiary country', 'Suspicious keywords in payment instruction', 'Rounded/repetitive amounts']
      }
    ];

    for (const txData of sampleTransactions) {
      const transaction = new Transaction(txData);
      await transaction.save();
    }

    console.log('Sample data created successfully!');
    console.log('Demo credentials:');
    console.log('Admin: admin@demo.com / admin123');
    console.log('User: user@demo.com / user123');

  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await mongoose.disconnect();
  }
};

seedData();