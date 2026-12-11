const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../Schemas/userSchema');

const Register = (req,res)=>{
    let userCred = req.body;

    if(!userCred || !userCred.password){
        return res.status(400).send({"message":"Password is Required"});
    }

    try{
        bcrypt.hash(userCred.password,10,async (err,hpass)=>{
           if(err || !hpass){
               return res.status(500).send({"message":"Failed to hash password"});
           }
           try{
               userCred.password=hpass;
               let data = await userModel.create(userCred)
               res.status(201).send({"message":"User Created Successfully"})
           }
           catch(dbErr){
               if(dbErr.code === 11000){
                   return res.status(409).send({"message":"Email Already Registered"});
               }
               if(dbErr.name === "ValidationError"){
                   const firstMsg = Object.values(dbErr.errors)[0]?.message || dbErr.message;
                   return res.status(400).send({"message":firstMsg});
               }
               console.log(dbErr);
               res.status(500).send({"message":"Server failed to Load"});
           }
        })
    }
    catch (err)
    {
        console.log(err)
        res.status(500).send({"message":"Server failed to Load"})
    }
}

const Login = 
async(req,res)=>{
    let userCred=req.body;
    try{
       let data = await userModel.findOne({email:userCred.email});
       if(!data)
       {
        res.send({"message":"User not found"});
       }
       else{
        bcrypt.compare(userCred.password,data.password,(err,success)=>{
            if(err){
                return res.status(500).send({"message":"Authentication failed"});
            }
            if(success)
            {
                jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_key,(err,token)=>{
                    if(token)
                    {
                        res.send({"message":"User Logged in Successfully","Token":token});
                    }
                    else{
                        res.send({"message":"Token not Generated"})
                    }
                })
            }
            else{
                res.send({"message":"Incorrect password"})
            }
        })
       }
    }
    catch(err){
        console.log(err)
        res.status(500).send({"message":"Server failed to Load"})
    }
}

module.exports = {Login,Register};

