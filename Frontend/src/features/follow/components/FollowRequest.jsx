
import React, { useContext, useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'

import { FollowContext } from '../context/follow.context.jsx'
import { useNavigate } from 'react-router-dom'

const FollowRequests = () => {

    const {
        getFollowRequests,
        acceptFollowRequest,
        rejectFollowRequest,
        loading
    } = useContext(FollowContext)

    const [requests, setRequests] = useState([])
    const [fetchLoading, setFetchLoading] = useState(true)

    const navigate = useNavigate()

    // Fetch Requests
    const fetchRequests = async () => {
        try {
            setFetchLoading(true)

            const data = await getFollowRequests()
            setRequests(data || [])
            
        } catch (error) {
            console.error('Failed to fetch requests:', error)
        } finally {
            setFetchLoading(false)
        }
    }

    useEffect(() => {
        fetchRequests()
    }, [])

    // Accept Request
    const handleAccept = async (requestId) => {
        try {
            await acceptFollowRequest(requestId)

            setRequests(prev =>
                prev.filter(item => item.requestId !== requestId)
            )

            navigate(-1)

        } catch (error) {
            console.error('Failed to accept request:', error)
        }
    }

    // Reject Request
    const handleReject = async (requestId) => {
        try {
            await rejectFollowRequest(requestId)

            setRequests(prev =>
                prev.filter(item => item.requestId !== requestId)
            )

            navigate(-1)

        } catch (error) {
            console.error('Failed to reject request:', error)
        }
    }

    if (fetchLoading) {
        return (
            <p className="text-sm bg-[#141417] text-[#e5e5e8] text-center py-5">
                Loading requests...
            </p>
        )
    }

    return (
        <div className="space-y-3 ">

            {requests.length === 0 ? (

                <p className="text-sm min-h-screen bg-[#141417] text-[#a8a8b0] text-center py-5">
                    No follow requests.
                </p>

            ) : (

                requests.map(item => (
<div className='min-h-screen bg-[#141417]'>
    
                    <div
                        key={item.requestId}
                        className="flex items-center  justify-between gap-3 p-3 rounded-xl bg-[#141417] border border-[#27272a] hover:bg-[#1c1c21] transition"
                    >

                        <div className="flex items-center gap-3 min-w-0">

                            <img
                                src={item.user?.profileImage}
                                alt={item.user?.username}
                                className="w-10 h-10 rounded-full object-cover border border-[#3f3f46]"
                            />

                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-white">
                                    {item.user?.username}
                                </p>

                                <p className="text-xs text-[#71717a]">
                                    {item.user?.fullname}
                                </p>
                            </div>

                        </div>

                        <div className="flex items-center gap-2 shrink-0">

                            <button
                                onClick={() => handleAccept(item.requestId)}
                                disabled={loading}
                                className="bg-[#8200db] text-white p-2 rounded-lg hover:bg-[#1d4ed8] transition disabled:opacity-50"
                                title="Accept"
                            >
                                <Check size={17} />
                            </button>

                            <button
                                onClick={() => handleReject(item.requestId)}
                                disabled={loading}
                                className="bg-[#27272a] border border-[#3f3f46] text-[#e4e4e7] p-2 rounded-lg hover:bg-[#3f3f46] transition disabled:opacity-50"
                                title="Reject"
                            >
                                <X size={17} />
                            </button>

                        </div>

                    </div>
    </div>

                ))

            )}

        </div>
    )
}

export default FollowRequests
