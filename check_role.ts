import mongoose from 'mongoose';
import { UserModel } from './backend/models/User';

const MONGO_URI = 'mongodb://localhost:27017/edumanage'; // Assuming default or common local DB name

async function checkUser() {
  await mongoose.connect(MONGO_URI);
  const user = await UserModel.findOne({ email: 'khushi@gmail.com' });
  console.log('USER ROLE:', user?.role);
  process.exit();
}

checkUser();
