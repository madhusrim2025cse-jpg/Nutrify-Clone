const foodModel = require('../Schemas/foodSchema');


const Foods = async(req,res)=>{
    try{
        let data=await foodModel.find()
        res.send(data)
    }
    catch(err){
        console.log(err)
        res.status(500).send({"message":"Server failed to Load"})
    }
}

const Search = 
async (req,res)=>{
    let userFood = req.params.name;
    try{
        let data = await foodModel.find({name:{$regex:userFood,$options:'i'}})
        if(!data)
        {
            res.status(404).send({"message":"Food item not Found"})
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
}

let AddNewFood =  async(req,res)=>{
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
}

module.exports = {Foods,Search,AddNewFood};

