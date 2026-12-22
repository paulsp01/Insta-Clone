
import React, { useState } from 'react'
import { Send } from 'lucide-react'

const CommentInput = ({ onSubmit, loading }) => {

    const [text, setText] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!text.trim()) return

        await onSubmit(text.trim())
        setText('')
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="flex items-center gap-3 mt-3 pt-3 border-t border-[#3f3f46]"
        >

            <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 min-w-0 bg-[#27272a] border border-[#3f3f46] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[#a1a1aa] outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />

            <button
                type="submit"
                disabled={loading || !text.trim()}
                className="flex items-center justify-center p-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
                <Send size={18} />
            </button>

        </form>
    )
}

export default CommentInput