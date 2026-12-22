
import React, { useContext, useEffect, useState } from 'react'
import { FollowContext } from '../context/follow.context.jsx'

const FollowButton = ({ username, isOwnProfile }) => {

    const {
        followUser,
        unfollowUser,
        checkFollowStatus,
        loading
    } = useContext(FollowContext)

    const [status, setStatus] = useState('not_following')

    useEffect(() => {

        if (!username || isOwnProfile) return

        const fetchStatus = async () => {
            try {
                const result = await checkFollowStatus(username)
                setStatus(result)
            } catch (error) {
                console.error(error)
            }
        }

        fetchStatus()

    }, [username, isOwnProfile, checkFollowStatus])

    const handleFollow = async () => {
        try {
            const result = await followUser(username)
            const newStatus = result.follow?.status

            if (newStatus) {
                setStatus(newStatus)
            }

        } catch (error) {
            console.error('Follow failed:', error)
        }
    }

    const handleUnfollow = async () => {
        try {
            await unfollowUser(username)
            setStatus('not_following')

        } catch (error) {
            console.error('Unfollow failed:', error)
        }
    }

    if (isOwnProfile) return null

    return (
        <button
            disabled={loading}
            onClick={
                status === 'accepted' || status === 'pending'
                    ? handleUnfollow
                    : handleFollow
            }
            className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                status === 'accepted'
                    ? 'bg-[#27272a] border border-[#3f3f46] text-[#e4e4e7] hover:bg-[#3f3f46]'
                    : status === 'pending'
                        ? 'bg-[#27272a] border border-[#3f3f46] text-[#a1a1aa] hover:bg-[#3f3f46]'
                        : 'bg-gradient-to-r from-[#8200db] to-[#ad46ff] text-white hover:from-[#ad46ff] hover:to-[#4338ca]'
            }`}
        >
            {status === 'accepted'
                ? 'Following'
                : status === 'pending'
                    ? 'Requested'
                    : 'Follow'}
        </button>
    )
}

export default FollowButton
