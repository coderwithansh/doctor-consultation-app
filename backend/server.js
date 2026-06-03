const express = require('express');
const connectDB = require('./config/db');
const helmet = require('helmet');
const morgan = require('morgan');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();
require('./config/passport');
const passportLib = require('passport');

const responce = require('./middleware/responce');

const app = express();

app.use(helmet()); //helmet for security headers 
app.use(morgan('dev')); //morgan for logging

app.use(cors({
    origin: (process.env.ALLOWED_ORIGINS || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean),

    credentials: true
}));//cors for cross-origin requests

app.use(bodyParser.json()); //body-parser for parsing request bodies
app.use(bodyParser.urlencoded({ extended: true }));

app.use(responce);

// initialize passport middleware
app.use(passportLib.initialize());
// routes
app.use('/api/auth',require("./routes/auth"))
app.use('/api/doctor',require("./routes/doctor"))
app.use('/api/patient',require("./routes/patient"))
app.use('/api/appointment', require('./routes/appointment'))
app.use('/api/payment', require('./routes/payment'))
app.use('/api/admin', require('./routes/admin'))

app.get('/health', (req, res) => {
    res.ok({time : new Date().toISOString()},'Ok');
});



const PORT = process.env.PORT || 3001;
connectDB().then(()=>{
app.listen(PORT , "0.0.0.0", 
    () => console.log(`Server running on port ${PORT}`)
)
});
