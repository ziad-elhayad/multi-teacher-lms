import 'dotenv/config';
import mongoose from 'mongoose';
import User from './src/models/User.model.js';

async function resetAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to DB');
    
    const email = 'admin@example.com';
    const newPassword = 'change_me';
    
    let admin = await User.findOne({ email });
    if (!admin) {
        console.log('Admin not found, creating one...');
        admin = new User({
            name: 'System Admin',
            email,
            phone: '01000000000',
            password: newPassword,
            role: 'admin',
            status: 'active',
            isActive: true
        });
    } else {
        console.log('Admin found, updating password...');
        admin.password = newPassword;
        admin.role = 'admin';
        admin.status = 'active';
        admin.isActive = true;
    }
    
    await admin.save();
    console.log('------------------------------------------');
    console.log(`SUCCESS: Admin reset to:`);
    console.log(`Email: ${email}`);
    console.log(`Password: ${newPassword}`);
    console.log('------------------------------------------');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

resetAdmin();
