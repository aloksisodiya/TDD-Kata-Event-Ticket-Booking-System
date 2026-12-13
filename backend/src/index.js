import express from 'express'
import dotenv from 'dotenv'
import routes from "./routes/routes.js"
import connectDB from './config/db.js'
import errorMiddleware from './middleware/error.middleware.js'
import cors from 'cors';

dotenv.config();

if (!process.env.JWT_SECRET?.trim()) {
    throw new Error('JWT_SECRET must be set to start the application');
}

const app = express();
const router = express.Router();

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }))
app.use(express.json());
app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
}, routes);

app.get('/', (req,res) => {
    res.send("Backend is running!");
});

app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();

