import express from "express";
import { 
  createTask, 
  getAlltask, 
  getTaskById, 
  updateTask, 
  delTask,
  toggleTaskStatus
} from "../controllers/taskController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

// All task routes require authentication
router.use(authenticate);

// Create task
router.post("/create", createTask);

// Get all tasks
router.get("/getTask", getAlltask);

// Get task by ID
router.get("/getTask/:taskId", getTaskById);

// Update task
router.put("/updateTask/:taskId", updateTask);

// Toggle task completion status
router.patch("/toggleStatus/:taskId", toggleTaskStatus);

// Delete task
router.delete("/deleteTask/:taskId", delTask);

export default router;