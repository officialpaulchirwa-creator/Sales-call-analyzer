'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type Call = {
  id: string
  created_at: string
  file_name: string
  deal_name: string
  deal_stage: string
  status: string
}

export default function CallsList() {
  const [calls, setCalls] = useState<Call[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCalls()
  }, [])

  const fetchCalls = async () => {
    const { data, error } = await supabase
      .from('calls')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching calls:', error)
    } else {
      setCalls(data || [])
    }
    setLoading(false)
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'processing': return 'bg-yellow-100 text-yellow-800'
      case 'transcribed': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">Recent Calls</h2>
        <p className="text-gray-600">Loading...</p>
      </div>
    )
  }

  if (calls.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">Recent Calls</h2>
        <p className="text-gray-600">Upload a call to see it here!</p>
      </div>
    )
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Recent Calls</h2>
      
      <div className="space-y-4">
        {calls.map((call) => (
          <div 
            key={call.id} 
            className="border p-4 rounded-lg hover:bg-gray-50 cursor-pointer"
            onClick={() => window.location.href = `/calls/${call.id}`}
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-semibold text-lg">{call.deal_name || 'Untitled'}</h3>
                <p className="text-sm text-gray-600">{call.file_name}</p>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(call.status)}`}>
                {call.status}
              </span>
            </div>
            
            <div className="flex gap-4 text-sm text-gray-600">
              <span>Stage: {call.deal_stage}</span>
              <span>{new Date(call.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}