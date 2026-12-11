const app = require('./app');
const connectDb = require('./config/db')
require('dotenv').config();

const startServer = ()=>{
    const PORT = process.env.PORT || process.env.port || 3000;
    connectDb();
    app.listen(PORT,()=>{
        console.log(`Server is Running on Port ${PORT}`)
    })
}

startServer()
