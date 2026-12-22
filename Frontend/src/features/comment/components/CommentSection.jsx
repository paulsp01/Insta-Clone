
import React, { useContext, useEffect, useState } from 'react'

import { CommentContext } from '../context/comment.context.jsx'
import CommentItem from './CommentItem.jsx'
import CommentInput from './CommentInput.jsx'
import EditCommentInput from './EditCommentInput.jsx'

const CommentSection = ({ postId, currentUser }) => {

    const {
        loading,
        getComments,
        createComment,
        editComment,
        deleteComment,
        replyToComment
    } = useContext(CommentContext)

    const [comments, setComments] = useState([])
    const [fetchLoading, setFetchLoading] = useState(true)
    const [editingComment, setEditingComment] = useState(null)
    const [replyingTo, setReplyingTo] = useState(null)

    // Fetch Comments
    const fetchComments = async () => {
        try {
            setFetchLoading(true)

            const data = await getComments(postId)

            setComments(data || [])

        } catch (error) {
            console.error('Failed to fetch comments:', error)
        } finally {
            setFetchLoading(false)
        }
    }

    useEffect(() => {
        fetchComments()
    }, [postId])

    // Create Comment
    const handleCreateComment = async (text) => {
        try {
            const newComment = await createComment(postId, text)

            setComments(prev => [...prev, newComment])

        } catch (error) {
            console.error('Failed to create comment:', error)
        }
    }

    // Reply to Comment
    const handleReply = async (commentId, text) => {
        try {
            const newReply = await replyToComment(commentId, text)

            setComments(prev =>
                prev.map(comment =>
                    comment._id === commentId
                        ? {
                            ...comment,
                            replies: [
                                ...(comment.replies || []),
                                newReply
                            ]
                        }
                        : comment
                )
            )

            setReplyingTo(null)

        } catch (error) {
            console.error('Failed to reply:', error)
        }
    }

    // Delete Comment
    const handleDeleteComment = async (commentId) => {
        try {
            await deleteComment(commentId)

            setComments(prev =>
                prev.filter(comment => comment._id !== commentId)
            )

        } catch (error) {
            console.error('Failed to delete comment:', error)
        }
    }

    // Edit Comment
    const handleEditComment = async (text) => {
        try {
            const updatedComment = await editComment(
                editingComment._id,
                text
            )

            setComments(prev =>
                prev.map(comment =>
                    comment._id === editingComment._id
                        ? updatedComment
                        : comment
                )
            )

            setEditingComment(null)

        } catch (error) {
            console.error('Failed to edit comment:', error)
        }
    }

    return (
        <div className="mt-3 pt-3 border-t border-[#27272a] bg-[#09090b] text-white">

            {/* Comments List */}
            <div className="max-h-80 overflow-y-auto space-y-3 pr-2 custom-scrollbar">

                {fetchLoading ? (

                    <p className="text-sm text-[#a1a1aa] text-center py-6">
                        Loading comments...
                    </p>

                ) : comments.length === 0 ? (

                    <p className="text-sm text-[#a1a1aa] text-center py-6">
                        No comments yet. Be the first to comment!
                    </p>

                ) : (

                    comments.map(comment => (
                        <CommentItem
                            key={comment._id}
                            comment={comment}
                            currentUser={currentUser}
                            onDelete={handleDeleteComment}
                            onEdit={setEditingComment}
                            onReply={handleReply}
                            replyingTo={replyingTo}
                            setReplyingTo={setReplyingTo}
                            loading={loading}
                        />
                    ))

                )}

            </div>

            {/* Edit Comment Input */}
            {editingComment && (

                <div className="mt-4 p-4 bg-[#141417] border border-[#3f3f46] rounded-xl">

                    <p className="text-sm font-semibold text-white mb-3">
                        Editing your comment
                    </p>

                    <EditCommentInput
                        key={editingComment._id}
                        comment={editingComment}
                        onSave={handleEditComment}
                        onCancel={() => setEditingComment(null)}
                        loading={loading}
                    />

                </div>
            )}

            {/* New Comment Input */}
            {!editingComment && (
                <CommentInput
                    onSubmit={handleCreateComment}
                    loading={loading}
                />
            )}

        </div>
    )
}

export default CommentSection