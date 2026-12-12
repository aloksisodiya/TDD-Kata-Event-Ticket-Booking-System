import 'dotenv/config';
import mongoose from 'mongoose'
import bcrypt from 'bcrypt'
import User from '../models/user.model.js'

const createAdmin = async () => {
    try{
        await mongoose.connect(process.env.MONGO_URI);

        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if(!email || !password){
            throw new Error("Admin credentials missing in environment")
        }

        const existingAdmin = await User.findOne({email});

        if(existingAdmin){
            console.log('Admin account already exists');
            return;
        }

        const hashedPassword = await bcrypt.hash(password,12);

        await User.create({
            name: "System admin",
            email,
            password:hashedPassword,
            role:'admin'
        });

        console.log("Admin account created successfully");
    } catch(error){
        console.error("Admin creation failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();