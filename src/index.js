const app = require('./app');
const config = require('./config');
const port = config.PORT;
const mongoose = require('mongoose');

let server;

mongoose.connect(config.DB_URI)
.then(()=>{
    console.log('Connected to MongoDB');
    server = app.listen(port,()=>{
        console.log(`Server is running on port ${port}`);
    });
})
.catch((err) => {
        console.error('✗ MongoDB connection error:', err);
        process.exit(1);
    });

// Graceful shutdown
process.on('SIGTERM', async()=>{
    if(server){
        server.close(() => {
            mongoose.connection.close(() => {
                console.log('MongoDB connection closed');
                process.exit(0);
            });
        });
    }
    else{
        process.exit(0);
    }
})
