
import React, { useState } from 'react'

const EditCommentInput = ({
    comment,
    onSave,
    onCancel,
    loading
}) => {

    const [text, setText] = useState(comment.text)

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!text.trim()) return

        await onSave(text.trim())
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >

            <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Edit your comment..."
                className="flex-1 min-w-0 bg-[#27272a] border border-[#52525b] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#a1a1aa] outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />

            <div className="flex items-center gap-3">

                <button
                    type="submit"
                    disabled={loading || !text.trim()}
                    className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 disabled:opacity-40 transition"
                >
                    {loading ? 'Saving...' : 'Save'}
                </button>

                <button
                    type="button"
                    onClick={onCancel}
                    className="px-5 py-2.5 rounded-lg bg-[#27272a] border border-[#3f3f46] text-[#e4e4e7] text-sm font-semibold hover:bg-[#3f3f46] transition"
                >
                    Cancel
                </button>

            </div>

        </form>
    )
}

export default EditCommentInput