import { create } from 'zustand'

export const useTaskStore = create((set) => ({
    tasks: [],
    loading: false,
    setTasks: (tasks) => set({tasks}),
    addTask: (task) => set((state) => ({tasks: [...state.tasks, task]})), // add task to tasks array
    updateTask: (updatedTask) => set((state) => ({tasks: state.tasks.map ((task) => task._id === updatedTask._id ? updatedTask : task)})),
    removeTask: (taskId) => set((state) => ({tasks: state.tasks.filter((task) => task._id !== taskId)})),
    setLoading: (loading) => set({loading})
}))