import { create } from 'zustand'

export const useProjectStore = create((set) => {
    return {
        projects: [],
        loading: false,
        setProjects: (projects) => set({ projects }),
        addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
        removeProject: (projectId) => set((state) => ({
        projects: state.projects.filter((project) => project._id !== projectId)
        })),
        updateProject: (updatedProject) => set((state) => ({
            projects: state.projects.map((project) =>
            project._id === updatedProject._id ? updatedProject : project
            )
        })),
        setLoading: (loading) => set({loading})
    }
})