import 'dotenv/config';
import mongoose from 'mongoose';
import User from './src/models/User.model.js';

async function checkUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to DB');
    const users = await User.find({}).select('email role status name');
    console.log('Users found:', users.length);
    users.forEach(u => {
      console.log(`- ${u.name} (${u.email}) [${u.role}] - Status: ${u.status}`);
    });
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

checkUsers();
