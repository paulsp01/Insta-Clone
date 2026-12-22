
import React from 'react'
import { Trash2, Pencil } from 'lucide-react'
import CommentInput from './CommentInput.jsx'

const CommentItem = ({
    comment,
    currentUser,
    onDelete,
    onEdit,
    onReply,
    replyingTo,
    setReplyingTo,
    loading
}) => {

    const isOwner =
        String(comment.user?._id) ===
        String(currentUser?._id || currentUser?.id)

    return (
        <div className="py-3 px-3 rounded-xl bg-[#141417] border border-[#27272a]">

            {/* Main Comment */}
            <div className="flex items-start justify-between gap-3">

                <div className="flex items-start gap-3 flex-1 min-w-0">

                    <img
                        src={comment.user?.profileImage}
                        alt="profile"
                        className="w-9 h-9 rounded-full object-cover border border-[#3f3f46] shrink-0"
                    />

                    <div className="flex-1 min-w-0">

                        {/* Username and Comment */}
                        <p className="text-sm leading-relaxed text-[#e4e4e7] break-words">

                            <span className="font-bold text-white mr-2">
                                {comment.user?.username}
                            </span>

                            {comment.text}

                        </p>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-4 mt-2">

                            <button
                                onClick={() =>
                                    setReplyingTo(
                                        replyingTo === comment._id
                                            ? null
                                            : comment._id
                                    )
                                }
                                className="text-xs font-semibold text-[#a1a1aa] hover:text-blue-400 transition"
                            >
                                {replyingTo === comment._id ? 'Cancel Reply' : 'Reply'}
                            </button>

                            {isOwner && (
                                <>
                                    <button
                                        onClick={() => onEdit(comment)}
                                        className="text-xs font-semibold text-[#a1a1aa] hover:text-blue-400 transition"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => onDelete(comment._id)}
                                        className="text-xs font-semibold text-red-400 hover:text-red-300 transition"
                                    >
                                        Delete
                                    </button>
                                </>
                            )}

                        </div>

                    </div>

                </div>

                {/* Edit / Delete Icons */}
                {isOwner && (
                    <div className="flex items-center gap-3 shrink-0">

                        <button
                            onClick={() => onEdit(comment)}
                            className="text-[#a1a1aa] hover:text-blue-400 transition"
                            title="Edit comment"
                        >
                            <Pencil size={15} />
                        </button>

                        <button
                            onClick={() => onDelete(comment._id)}
                            className="text-[#a1a1aa] hover:text-red-400 transition"
                            title="Delete comment"
                        >
                            <Trash2 size={15} />
                        </button>

                    </div>
                )}

            </div>

            {/* Reply Input */}
            {replyingTo === comment._id && (

                <div className="ml-10 mt-3">

                    <CommentInput
                        onSubmit={(text) =>
                            onReply(comment._id, text)
                        }
                        loading={loading}
                    />

                </div>
            )}

            {/* Replies */}
            {comment.replies?.length > 0 && (

                <div className="ml-10 mt-4 space-y-3 border-l-2 border-[#3f3f46] pl-3">

                    {comment.replies.map(reply => (

                        <div
                            key={reply._id}
                            className="flex items-start gap-2"
                        >

                            <img
                                src={reply.user?.profileImage}
                                alt="profile"
                                className="w-7 h-7 rounded-full object-cover border border-[#3f3f46] shrink-0"
                            />

                            <p className="text-sm leading-relaxed text-[#d4d4d8] break-words">

                                <span className="font-bold text-white mr-2">
                                    {reply.user?.username}
                                </span>

                                {reply.text}

                            </p>

                        </div>

                    ))}

                </div>
            )}

        </div>
    )
}

export default CommentItem