const express = require('express');
const app = express();
const userRoutes = require('./routes/userRoutes');
const eventRoutes = require('./routes/eventRoutes');
const errorHandler = require('./middlewares/errorHandler');
app.use(express.json());

app.get('/health',(req,res)=>{
    res.status(200).send({
        message: 'server is healthy',
        success: true,
        timestamp: new Date().toISOString()
    })
});


app.use('/api/v1/users',userRoutes);
app.use('/api/v1/events',eventRoutes);

// 404 not found handler
app.use((req,res)=>{
    res.status(404).send({
        message: 'Route not found',
        success: false,
        timestamp: new Date().toISOString()     
    })
});

app.use(errorHandler);
module.exports = app;
