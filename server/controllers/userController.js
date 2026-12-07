import userModel from "../models/userModels.js";

// function to get user data
export const getUserData = async (req,res) =>{
    try{
        const userId = req.userId;   // const {userId} = req.body; -> these is the wrong way
        const user = await userModel.findById(userId);
        if(!user){
            return res.json({
                success: false,
                message: "User not found"
            })
        }
        res.json({
            success: true,
            userData: {
                name: user.name,
                isAcountVerified: user.isAcountVerified,
            }
        });
    }
    catch(error){
        return res.json({
            success: false,
            message: error.message
        })
    }
} 