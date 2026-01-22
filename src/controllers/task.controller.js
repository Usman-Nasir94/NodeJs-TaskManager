import Task from "../models/task.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createTask = asyncHandler(async (req, res) => {
    const { title, description } = req.body;
    const owner = req.user.id;

    console.log("Creating task for user:", owner);
    if (!title) {
        throw new ApiError(400, "Task title is required");
    }

    const task = await Task.create({
        title,
        description,
        owner
    });

    return res
        .status(201)
        .json(new ApiResponse(201, task, "Task created successfully"));
});

const getMyTasks = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const tasks = await Task.find({ owner: userId }).sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, tasks, "User tasks fetched successfully")
    );
});


const updateTask = asyncHandler(async (req, res) => {
    const taskId = req.params.id;
    const { title, description, status } = req.body;
    const userId = req.user.id;

    const updateFields = {};
    if (title !== undefined) updateFields.title = title;
    if (description !== undefined) updateFields.description = description;
    if (status !== undefined) updateFields.status = status;

    const task = await Task.findOneAndUpdate(
        { _id: taskId, owner: userId },
        updateFields,
        { new: true }
    );

    if (!task) {
        return res
            .status(404)
            .json(new ApiError(404, "Task not found or access denied"));
    }

    return res
        .status(200)
        .json(new ApiResponse(200, task, "Task Updated Successfully"));
});


const deleteTask = asyncHandler(async (req, res) => {
    const taskId = req.params.id;
    const userId = req.user.id;

    const task = await Task.findOneAndDelete(
        { _id: taskId, owner: userId });

    if (!task) {
        return res
            .status(404)
            .json(new ApiError(404, "Task not found or access denied"));
    }

    return res
        .status(200)
        .json(new ApiResponse(200, null, "Task Deleted Successfully"));
});

export { createTask, getMyTasks, updateTask, deleteTask };