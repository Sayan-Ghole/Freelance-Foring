
import dns from 'node:dns';

// Fix MongoDB Atlas DNS resolution
dns.setServers(['8.8.8.8', '8.8.4.4']);

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import connectDB from './config/db.js';
import api from './routes/api.js';

const app = express();

app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.use('/api', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 250
}));

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        app: 'Foring'
    });
});

app.use('/api', api);

app.use((err, req, res, next) => {
    console.error(err);

    res.status(err.status || 500).json({
        message: err.code === 11000
            ? 'A record with this value already exists'
            : err.message || 'Server error'
    });
});

const port = process.env.PORT || 5000;

connectDB()
    .then(() => {
        app.listen(port, () => {
            console.log(`Foring API running on ${port}`);
        });
    })
    .catch(error => {
        console.error('Failed to start:', error.message);
        process.exit(1);
    });
