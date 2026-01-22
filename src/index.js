import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './DB/index.js';
import userRouter from './routers/userRouter.js';
import taskRouter from './routers/taskRouter.js';

dotenv.config();

connectDB()
    .then(() => {
        console.log("MongoDB connected");

        app.use("/api/user", userRouter);
        app.use("/api/task", taskRouter);

        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("DB connection failed:", err.message);
        process.exit(1);
    });
