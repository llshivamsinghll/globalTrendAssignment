import { db } from '../db.js';
import { tasks } from '../schema.js';
import { eq, and } from 'drizzle-orm';

// Create Task
export const createTask = async (req, res) => {
  const { title, description } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: "Title and description are required" });
  }

  try {
    const newTask = await db.insert(tasks)
      .values({
        userId: req.user.userId, // Get userId from authenticated user
        title,
        description,
      })
      .returning();

    res.status(201).json({
      message: "Task created successfully",
      task: newTask[0]
    });
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get All Tasks (only user's tasks) with filters
export const getAlltask = async (req, res) => {
  try {
    const { search, status } = req.query;
    
    let query = db.select()
      .from(tasks)
      .where(eq(tasks.userId, req.user.userId));

    let allTasks = await query;

    // Apply search filter
    if (search && search.trim()) {
      const searchLower = search.toLowerCase();
      allTasks = allTasks.filter(task => 
        task.title.toLowerCase().includes(searchLower) ||
        task.description.toLowerCase().includes(searchLower)
      );
    }

    // Apply status filter
    if (status === 'completed') {
      allTasks = allTasks.filter(task => task.isCompleted === true);
    } else if (status === 'active') {
      allTasks = allTasks.filter(task => task.isCompleted === false);
    }

    res.status(200).json({ tasks: allTasks });
  } catch (err) {
    console.error('Get all tasks error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get Task by ID (only if it belongs to the user)
export const getTaskById = async (req, res) => {
  const id = parseInt(req.params.taskId);

  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid task ID" });
  }

  try {
    const task = await db.select()
      .from(tasks)
      .where(and(
        eq(tasks.taskId, id),
        eq(tasks.userId, req.user.userId)
      ))
      .limit(1);

    if (task.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.status(200).json({ task: task[0] });
  } catch (err) {
    console.error('Get task by ID error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Update Task (only if it belongs to the user)
export const updateTask = async (req, res) => {
  const id = parseInt(req.params.taskId);
  const { title, description } = req.body;

  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid task ID" });
  }

  if (!title && !description) {
    return res.status(400).json({ error: "At least one field (title or description) is required" });
  }

  try {
    const updateData = {
      updatedAt: new Date(),
    };
    
    if (title) updateData.title = title;
    if (description) updateData.description = description;

    const updatedTask = await db.update(tasks)
      .set(updateData)
      .where(and(
        eq(tasks.taskId, id),
        eq(tasks.userId, req.user.userId)
      ))
      .returning();

    if (updatedTask.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.status(200).json({
      message: "Task updated successfully",
      task: updatedTask[0]
    });
  } catch (err) {
    console.error('Update task error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Delete Task (only if it belongs to the user)
export const delTask = async (req, res) => {
  const id = parseInt(req.params.taskId);

  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid task ID" });
  }

  try {
    const deletedTask = await db.delete(tasks)
      .where(and(
        eq(tasks.taskId, id),
        eq(tasks.userId, req.user.userId)
      ))
      .returning();

    if (deletedTask.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.status(200).json({
      message: "Task deleted successfully",
      deletedTask: deletedTask[0]
    });
  } catch (err) {
    console.error('Delete task error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Toggle Task Completion Status
export const toggleTaskStatus = async (req, res) => {
  const id = parseInt(req.params.taskId);

  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid task ID" });
  }

  try {
    // First get the current task
    const currentTask = await db.select()
      .from(tasks)
      .where(and(
        eq(tasks.taskId, id),
        eq(tasks.userId, req.user.userId)
      ))
      .limit(1);

    if (currentTask.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    // Toggle the completion status
    const updatedTask = await db.update(tasks)
      .set({ 
        isCompleted: !currentTask[0].isCompleted,
        updatedAt: new Date()
      })
      .where(and(
        eq(tasks.taskId, id),
        eq(tasks.userId, req.user.userId)
      ))
      .returning();

    res.status(200).json({
      message: "Task status updated successfully",
      task: updatedTask[0]
    });
  } catch (err) {
    console.error('Toggle task status error:', err);
    res.status(500).json({ error: err.message });
  }
};