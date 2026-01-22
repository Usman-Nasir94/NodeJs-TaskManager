import express from "express";
import { createTask, getMyTasks, updateTask, deleteTask } from "../controllers/task.controller.js";
import authMiddleware  from "../middlewares/auth.middleware.js";

const taskRouter = express.Router();

taskRouter.post("/create", authMiddleware, createTask);
taskRouter.get("/my", authMiddleware, getMyTasks);
taskRouter.put("/update/:id", authMiddleware, updateTask);
taskRouter.delete("/delete/:id", authMiddleware, deleteTask);

export default taskRouter;