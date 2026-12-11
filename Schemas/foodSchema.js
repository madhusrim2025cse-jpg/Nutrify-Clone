const mongoose = require('mongoose');
let foodSchema= mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name is Required"],
        minLength:[3,"Atleast 3 character needed in name"]
    },
    category:{
        type:String,
        required:[true,"category is Required"],
        enum:["Fruits","Indian Dishes","Grains"]
    },
    image:{
        type:String,
        required:[true,"Image is required"]
    },
    servingsSize:{
        type:Number,
        required:[true,"Serving size is Required"],
        default:"100"
    },
    servingUnit:{
        type:String,
        required:[true,"Serving Unit is required"]
    },
    calories:{
        type:Number,
        required:[true,"calories is Required"]
    },
    protein:{
        type:Number,
        required:[true,"protein is Required"]
    },
    carbs:{
        type:Number,
        required:[true,"carbs is Required"]
    },
    fats:{
        type:Number,
        required:[true,"fats is Required"]
    },
    fiber:{
        type:Number,
        required:[true,"fiber is Required"]
    },
    sugar:{
        type:Number,
        required:[true,"sugar is Required"]
    },
    saturatedFat:{
        type:Number,
        required:[true,"saturatedFat is Required"]
    },
    cholesterol:{
        type:Number,
        required:[true,"cholesterol is Required"]
    },
    sodium:{
        type:Number,
        required:[true,"sodium is Required"]
    },
    potassium:{
        type:Number,
        required:[true,"potassium is Required"]
    },
    vitaminC:{
        type:Number,
        required:[true,"vitaminC is Required"]
    },
    calcium:{
        type:Number,
        required:[true,"calcium is Required"]
    },
    iron:{
        type:Number,
        required:[true,"iron is Required"]
    },
    foodType:{
        type:String,
        required:[true,"foodType is Required"],
        enum:["Vegetarian","Non-Vegetarian"]
    }
},{timeStamps :true})

let foodModel = mongoose.model("foods",foodSchema);
module.exports=foodModel;








// const mongoose=require('mongoose');
// let foodSchema = mongoose.Schema({
//     name:{
//         type:String,
//         required:[true,"Food Name is Required"],
//         minLength:[3,"Food Name should contain Minimum 3 characters"]
//     },
//     category:{
//         type:String,
//         required:[true,"category is Required"],
//         enum:["Fruits","Indian Dishes","Grains"]
//     },
//     image:{
//         type:String,
//         required:[true,"Image is Required"],

//     },
//     servingsSize:{
//         type:Number,
//         required:[true,"Serving data is Required"],
//         default:"100"
//     },
//     servingUnit:{
//         type:String,
//         required:[true,"Serving Unit is Required"]
//     },

// })


// let foodModel=mongoose.model("foods",foodSchema);

// module.exports=foodModel;