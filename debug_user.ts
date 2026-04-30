import mongoose from 'mongoose';
import { UserModel } from './backend/models/User';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/edumanage';

async function checkUser() {
  try {
    await mongoose.connect(MONGO_URI);
    const user = await UserModel.findOne({ email: 'khushi@gmail.com' });
    console.log('--- USER DATA ---');
    console.log('Email:', user?.email);
    console.log('Role:', user?.role);
    console.log('InstituteId:', user?.instituteId);
    console.log('-----------------');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkUser();
