
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

//getting Route Config
const userRoutes = require('./routes/userRoutes');
const trackRoutes = require('./routes/trackRoutes');
const foodRoutes = require('./routes/foodRoutes');

//Creating Server
const app = express()

//Applying middleware and Security To all Routes
app.use(express.json());
app.use(helmet());
app.use(cors());

// Home Route
app.get('/', (req, res) => {
    res.send("Nutrify Clone Backend is Running Successfully");
});

//Routes
app.use("/api/users",userRoutes);
app.use("/api/tracks",trackRoutes);
app.use("/api/foods",foodRoutes)

module.exports=app;





// const express = require('express');
// const helmet = require('helmet');
// const cors = require('cors');

// //getting Route Config
// const userRoutes = require('./routes/userRoutes');
// const trackRoutes = require('./routes/trackRoutes');
// const foodRoutes = require('./routes/foodRoutes');


// //Creating Server
// const app = express()
// //Applying middleware and Security To all Routes
// app.use(express.json());
// app.use(helmet());
// app.use(cors());

// //Routes

// app.use("/api/users",userRoutes);
// app.use("/api/tracks",trackRoutes);
// app.use("/api/foods",foodRoutes)

// module.exports=app;

