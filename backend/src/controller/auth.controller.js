import {registerUser,loginUser} from '../services/auth.service.js';

export const register = async (req, res, next) => {
    try{
        const result = await registerUser(req.body);

        return res.status(201).json({
            success:true,
            message:"user registered successfully",
            ...result
        });
    } catch(error){
        next(error);
    }
};

export const login = async (req,res,next) => {
    try{
        const result = await loginUser(req.body);

        return res.status(200).json({
            success: true,
            message:'Login Successfully',
            ...result
        });
    } catch(error){
        next(error);
    }
};

export const getCurrentUser = (req, res) => {
    return res.status(200).json({
        success: true,
        user: req.user
    });
};