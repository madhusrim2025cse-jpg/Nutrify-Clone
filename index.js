const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('./Schemas/userSchema');
const foodModel = require('./Schemas/foodSchema');
const trackModel = require('./Schemas/trackSchema');
require('dotenv').config();
const helmet = require('helmet');
const limiter = require('express-rate-limit');
const cors = require('cors');

// Creating a server

const app = express();
app.use(express.json())

app.use(helmet())
app.use(cors())

const rateLimit = limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"Please Try after 5 minutes"
})

app.use("/login",rateLimit)
app.use("/register",rateLimit)

// console.log(userModel)

// Middleware

function middleware(req,res,next)
{
    let auth = req.headers.authorization;
    if(!auth)
    {
        res.status(401).send({"message":"Unauthorized User"})
    }
    else{
        let token = auth.split(" ")[1];
        if(!token)
        {
            res.status(401).send({"message":"Unauthorized User"})
        }
        else{
            jwt.verify(token,process.env.secret_key,(err,success)=>{
                if(success)
                {
                    req.user=success;
                    console.log(success)
                    next()
                }
                else{
                    res.status(401).send({"message":"Invalid Token"})
                }
            })
        }
    }
}

//Auth Middleware

function AuthMiddleware(req,res,next){
    if(req.user.role != "admin"){
        res.status(401).send("Only Admins are allowed")
    }
    else{
        next()
    }
}



//Register Endpoint
app.post('/register',async(req,res)=>{
    let userCred = req.body;

    // userModel.create(userCred)
    // .then(()=>res.send("User Created"))
    // .catch((err)=>console.log(err))

    try{
        // res.send(userCred.password)

        // let data = await userModel.create(userCred)
        // res.status(201).send({"message":"User Created Successfully"})

        bcrypt.hash(userCred.password,10,async (err,hpass)=>{
           if(hpass)
           {
            userCred.password=hpass;
            let data = await userModel.create(userCred)
            res.status(201).send({"message":"User Created Successfully"})
           }
        })
    }
    catch (err)
    {
        console.log(err)
    }
})


// // Login Endpoint

// app.post("/login",async (req,res)=>{
//     let userCred=req.body;
//     try{
//         let data = await userModel.findOne({email:userCred.email})
//         if(!data)
//         {
//             res.send({"message":"User not Found"})
//         }
//         else{
//             bcrypt.compare(userCred.password,data.password,(err,success)=>{
//                 if(success)
//                 {
//                     jwt.sign(userCred.email,"SuriyaJothik@1",(err,token)=>{
//                         if(token){
//                             res.send({"message":"User Login Success","Token": token});
//                         }
//                         else{
//                             res.send({"message":"Token not Generated"})
//                         }
//                     })
//                 }
//                 else{
//                     res.send({"message":"Incorrect password"})
//                 }
//             })
//         }
//     }
//     catch{
//         console.log(err)
//     }
// })


app.post("/login",async(req,res)=>{
    let userCred=req.body;
    try{
       let data = await userModel.findOne({email:userCred.email});
       if(!data)
       {
        res.send({"message":"User not found"});
       }
       else{
        bcrypt.compare(userCred.password,data.password,(err,success)=>{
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
    catch{
        console.log(err)
    }
})

app.get("/foods",middleware,async(req,res)=>{
    try{
        let data=await foodModel.find()
        res.send(data)
    }
    catch{
        console.log(err)
    }
})


//Searching a specific food item

app.get("/foods/:name",middleware,async (req,res)=>{
    let userFood = req.params.name;
    try{
        let data = await foodModel.find({name:{$regex:userFood,$options:'i'}})
        if(!data)
        {
            res.send(404).send({"message":"Food item not Found"})
        }
        else{
            res.status(200).send(data)
        }
    }
    catch(err)
    {
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }
})


//User Adding Food data into Track

app.post("/addfoodTrack",middleware,async (req,res)=>{
    let userData = req.body;
    try{
        let data = await trackModel.create(userData);
        res.status(201).send({"message":"Food Item Added to Your track"});
    }
    catch(err)
    {
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }
})


//Tracking my food i have eaten

app.get("/mytrack/:id",middleware,async(req,res)=>{
    let userId = req.params.id;
    try{
        let data = await trackModel.find({userId:userId})
        res.status(200).send(data)
    }
    catch(err)
    {
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }

})

//Getting Track data on a specific date

app.get("/mytrack/:id/:date",middleware,async(req,res)=>{
    let id=req.params.id;
    let userDate = new Date(req.params.date);
    let stringDate =userDate.getDate()+"/"+(userDate.getMonth()+1)+"/"+userDate.getFullYear()
    // res.send(stringDate)
    // res.send(userDate)
    try{
        let data = await trackModel.find({userId:id,date:stringDate}).populate('userId').populate('foodId')
        res.status(200).send(data)
    }
    catch(err)
    {
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }

})


//Users Endpoint

app.get("/users",middleware,AuthMiddleware,async (req,res)=>{
    try{
        let data =await userModel.find()
        res.status(200).send(data)
    }
    catch(err)
    {
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }

})
app.post("/addnewDishes",middleware,AuthMiddleware, async(req,res)=>{
    // res.send("New Dish is Added")

    let userData = req.body;
    try{
        let data = await foodModel.create(userData)
        res.status(201).send({"message":"New Dish is Added"})
    }
    catch(err){
        res.status(500).send({"message":"Server Failed to Load"})
        console.log(err);
     
    }
})





//Connecting to Database

mongoose.connect(process.env.MONGO_URI)
.then(()=>console.log(" Connected to Database"))
.catch((err)=>console.log(err))



app.listen(process.env.port,()=>{
    console.log("Server is running on port 3000");
})