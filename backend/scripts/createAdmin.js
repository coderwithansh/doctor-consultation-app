const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../model/Admin');
const connectDB = require('../config/db');
const path = require('path');
require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});
async function createAdmin() {
    try {
        await connectDB();
        console.log('Connected to MongoDB');

        const existingAdmin = await Admin.findOne({ 
            email: 'admin1@doctorconsultation.com' });
        if (existingAdmin) {
            console.log('Admin already exists');
            process.exit(1);
        }
        const hashedPassword = await bcrypt.hash('admin@123', 12);
        const admin = new Admin({
            name: 'System Administrator',
            email: 'admin1@doctorconsultation.com',
            password: hashedPassword,
            role: 'superAdmin',
            isActive: true,
            permissions: {
                userManagement: true,
                doctorManagement: true,
                patientManagement: true,
                analytics: true,
            },
        });
        await admin.save();
        console.log('Admin created successfully');
        console.log("Email : ",admin.email);
        console.log("Password : ",admin.password);
    } catch (error) {
        console.error('Error creating admin:', error);
    }finally{
        await mongoose.disconnect();
        process.exit(1);
    }
}

createAdmin();