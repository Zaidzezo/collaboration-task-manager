import { create } from 'zustand'

export const useCommentStore = create((set) => {
    return {
        comments: [],
        setComments: (comments) => set({comments}),
        addComment: (comment) => set((state) => ({comments: [...state.comments, comment]})),
        clearComment: () => set({comments: []}),
        removeComment: (commentId) => set((state) => ({
        comments: state.comments.filter((comment) => comment._id !== commentId)
        })),
    }
})