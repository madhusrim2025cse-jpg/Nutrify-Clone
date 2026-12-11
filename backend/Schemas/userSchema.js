const mongoose=require('mongoose');

//Creating a Schema
let userSchema=mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name is Required"],
        minLength:[3,"Name should contain Minimum 3 characters"]
    },
    age:{
       type:Number,
       required:[true,"Age is Required"],
       min:[16,"Age should be atleast 16"]
    },
    email:{
        type:String,
        unique:[true,"Email Already Registered"],
        required:[true,"Email is Required"],
    },
    password:{
        type:String,
        required:[true,"Password is Required"],
        minLength:[8,"Min 8 char Are Required"],
    },
    height:{
        type:Number,
        required:[true,"Height is Required"],

    },
    weight:{
        type:Number,
        required:[true,"Weight is Required"]
    },
    role:{
        type:String,
        required:[true,"Role is Required"],
        enum:["user","admin"]
    }
},{timeStamps:true})

let userModel=mongoose.model("Users",userSchema);

module.exports=userModel;