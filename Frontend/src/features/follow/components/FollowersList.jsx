
import React, { useContext, useEffect, useState } from 'react'
import { FollowContext } from '../context/follow.context.jsx'
import { useNavigate } from 'react-router-dom'

const FollowersList = ({ username, setListType }) => {

    const { getFollowers } = useContext(FollowContext)

    const [followers, setFollowers] = useState([])
    const [loading, setLoading] = useState(true)

    const navigate = useNavigate()

    useEffect(() => {

        const fetchFollowers = async () => {
            try {
                setLoading(true)

                const data = await getFollowers(username)
                setFollowers(data || [])

            } catch (error) {
                console.error('Failed to fetch followers:', error)
            } finally {
                setLoading(false)
            }
        }

        if (username) fetchFollowers()

    }, [username])

    if (loading) {
        return (
            <p className="text-sm text-[#a1a1aa] text-center py-5">
                Loading followers...
            </p>
        )
    }

    return (
        <div className="space-y-3">

            {followers.length === 0 ? (

                <p className="text-sm text-[#71717a] text-center py-5">
                    No followers yet.
                </p>

            ) : (

                followers.map(user => (

                    <div
                        key={user._id}
                        onClick={() => {
                            navigate(`/profile/${user?._id}`)
                            setListType(null)
                        }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-[#141417] border border-[#27272a] hover:bg-[#1c1c21] transition cursor-pointer"
                    >

                        <img
                            src={user.profileImage}
                            alt={user.username}
                            className="w-10 h-10 rounded-full object-cover border border-[#3f3f46]"
                        />

                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-white">
                                {user.username}
                            </p>

                            <p className="text-xs text-[#71717a]">
                                {user.fullname}
                            </p>
                        </div>

                    </div>

                ))

            )}

        </div>
    )
}

export default FollowersList
