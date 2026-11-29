const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');

dotenv.config();

/**
 * Seed script to populate MongoDB Atlas with initial student/admin accounts,
 * 12 realistic campus item records, and sample claims.
 * Usage: npm run seed
 */
const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing records before seeding fresh demo data
    await Claim.deleteMany();
    await Item.deleteMany();
    await User.deleteMany();

    const adminUser = await User.create({
      name: 'Campus Admin',
      email: 'admin@saiuniversity.edu.in',
      password: 'Password@123',
      role: 'admin'
    });

    const studentOne = await User.create({
      name: 'Aarav Sharma',
      email: 'aarav.sharma@saiuniversity.edu.in',
      password: 'Password@123',
      role: 'student'
    });

    const studentTwo = await User.create({
      name: 'Priya Nair',
      email: 'priya.nair@saiuniversity.edu.in',
      password: 'Password@123',
      role: 'student'
    });

    const sampleItems = [
      {
        itemName: 'Casio fx-991EX Scientific Calculator',
        category: 'Electronics',
        description: 'Black scientific calculator with a small name sticker on the back cover. Lost right after the morning Mathematics exam.',
        type: 'Lost',
        location: 'Main Academic Block',
        date: new Date('2026-11-20'),
        contactInfo: 'aarav.sharma@saiuniversity.edu.in',
        status: 'Lost',
        reportedBy: studentOne._id
      },
      {
        itemName: 'Navy Blue Insulated Water Bottle',
        category: 'Other',
        description: 'Stainless steel Milton bottle (750ml) left near the second-floor reading tables.',
        type: 'Found',
        location: 'Central Library',
        date: new Date('2026-11-21'),
        contactInfo: 'priya.nair@saiuniversity.edu.in',
        status: 'Found',
        reportedBy: studentTwo._id
      },
      {
        itemName: 'Student University ID Card',
        category: 'ID Card & Wallet',
        description: 'University ID card on a navy lanyard found near the cafeteria billing counter.',
        type: 'Found',
        location: 'Cafeteria',
        date: new Date('2026-11-22'),
        contactInfo: 'Campus Security Desk / priya.nair@saiuniversity.edu.in',
        status: 'Found',
        reportedBy: studentTwo._id
      },
      {
        itemName: 'Lenovo USB-C Laptop Charger (65W)',
        category: 'Electronics',
        description: 'Black 65W Type-C power adapter left plugged into desk row 3.',
        type: 'Lost',
        location: 'Computer Lab',
        date: new Date('2026-11-22'),
        contactInfo: 'aarav.sharma@saiuniversity.edu.in',
        status: 'Lost',
        reportedBy: studentOne._id
      },
      {
        itemName: 'Discrete Mathematics Textbook (Rosen)',
        category: 'Books & Stationery',
        description: 'Hardcover textbook with blue sticky tabs inside chapters 4 and 5.',
        type: 'Lost',
        location: 'Central Library',
        date: new Date('2026-11-23'),
        contactInfo: 'priya.nair@saiuniversity.edu.in',
        status: 'Lost',
        reportedBy: studentTwo._id
      },
      {
        itemName: 'Silver Hostel Room Keychain',
        category: 'Keys',
        description: 'Two keys on a metallic ring with a blue circular tag found near the main gate.',
        type: 'Found',
        location: 'Hostel Block',
        date: new Date('2026-11-24'),
        contactInfo: 'aarav.sharma@saiuniversity.edu.in',
        status: 'Found',
        reportedBy: studentOne._id
      },
      {
        itemName: 'White Wireless Earbuds Case',
        category: 'Electronics',
        description: 'Charging case for wireless earbuds found under row G seats after the guest lecture.',
        type: 'Found',
        location: 'Auditorium',
        date: new Date('2026-11-24'),
        contactInfo: 'priya.nair@saiuniversity.edu.in',
        status: 'Found',
        reportedBy: studentTwo._id
      },
      {
        itemName: 'Black Leather Bifold Wallet',
        category: 'ID Card & Wallet',
        description: 'Slim black leather wallet containing metro pass and library slip.',
        type: 'Lost',
        location: 'Cafeteria',
        date: new Date('2026-11-25'),
        contactInfo: 'aarav.sharma@saiuniversity.edu.in',
        status: 'Recovered',
        reportedBy: studentOne._id
      },
      {
        itemName: 'Grey Canvas Laptop Sleeve (15-inch)',
        category: 'Bags & Accessories',
        description: 'Padded grey zip sleeve found on the bench outside Lab 204.',
        type: 'Found',
        location: 'Computer Lab',
        date: new Date('2026-11-26'),
        contactInfo: 'admin@saiuniversity.edu.in',
        status: 'Found',
        reportedBy: adminUser._id
      },
      {
        itemName: 'Badminton Racket Cover (Yonex)',
        category: 'Bags & Accessories',
        description: 'Black zip cover left near court 2 sideline.',
        type: 'Lost',
        location: 'Sports Complex',
        date: new Date('2026-11-26'),
        contactInfo: 'priya.nair@saiuniversity.edu.in',
        status: 'Lost',
        reportedBy: studentTwo._id
      },
      {
        itemName: 'Two-Wheeler Helmet (Matte Black)',
        category: 'Other',
        description: 'Vega matte black helmet left on a parked scooter mirror in zone B.',
        type: 'Found',
        location: 'Parking Area',
        date: new Date('2026-11-27'),
        contactInfo: 'aarav.sharma@saiuniversity.edu.in',
        status: 'Found',
        reportedBy: studentOne._id
      },
      {
        itemName: 'Spiral Notebook - Web Technology Notes',
        category: 'Books & Stationery',
        description: 'Blue A4 spiral notebook with Express.js and MongoDB diagrams inside.',
        type: 'Lost',
        location: 'Main Academic Block',
        date: new Date('2026-11-28'),
        contactInfo: 'priya.nair@saiuniversity.edu.in',
        status: 'Lost',
        reportedBy: studentTwo._id
      }
    ];

    const createdItems = await Item.insertMany(sampleItems);

    // Create sample claims (1 Pending, 1 Approved)
    await Claim.insertMany([
      {
        item: createdItems[1]._id, // Navy Blue Water Bottle (reported by studentTwo)
        claimant: studentOne._id,
        message: 'I believe this is my water bottle left after studying on Tuesday evening.',
        proofDetails: 'It has a small dent near the bottom rim and a white cap seal.',
        status: 'Pending'
      },
      {
        item: createdItems[7]._id, // Black Leather Wallet (Recovered)
        claimant: studentTwo._id,
        message: 'Found this wallet near the coffee counter and handed it back.',
        proofDetails: 'Verified library slip serial number with owner.',
        status: 'Approved'
      }
    ]);

    console.log(`Seeded ${createdItems.length} sample items, 3 users (1 admin, 2 students), and 2 claims.`);
    console.log('Demo Accounts (password: Password@123):');
    console.log('  Admin   : admin@saiuniversity.edu.in');
    console.log('  Student : aarav.sharma@saiuniversity.edu.in');
    console.log('  Student : priya.nair@saiuniversity.edu.in');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
