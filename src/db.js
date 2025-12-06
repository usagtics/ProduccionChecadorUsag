import mongoose from "mongoose"

export const connectDB = async () => {
   try{

    await mongoose.connect("mongodb://10.0.0.4:27017/checadorDB");
    console.log(">>> DB is connected")

   }catch (error){
    console.log(error);

   }
};