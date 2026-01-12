'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type CallWithAnalysis = {
  id: string
  deal_name: string
  deal_stage: string
  created_at: string
  close_likelihood: number | null
  sentiment: string | null
}

export default function PipelineView() {
  const [deals, setDeals] = useState<CallWithAnalysis[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDeals()
  }, [])

  const fetchDeals = async () => {
    const { data, error } = await supabase
      .from('calls')
      .select(`
        id,
        deal_name,
        deal_stage,
        created_at,
        analysis (
          close_likelihood,
          sentiment
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching deals:', error)
    } else {
      // Transform the data
      const transformed = data?.map(call => ({
        id: call.id,
        deal_name: call.deal_name,
        deal_stage: call.deal_stage,
        created_at: call.created_at,
        close_likelihood: (call.analysis as any)?.[0]?.close_likelihood || null,
        sentiment: (call.analysis as any)?.[0]?.sentiment || null
      })) || []

      // Sort by close likelihood
      transformed.sort((a, b) => {
        if (a.close_likelihood === null) return 1
        if (b.close_likelihood === null) return -1
        return b.close_likelihood - a.close_likelihood
      })

      setDeals(transformed)
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">Deal Pipeline</h2>
        <p className="text-gray-600">Loading...</p>
      </div>
    )
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Deal Pipeline</h2>
      <p className="text-sm text-gray-600 mb-4">Ranked by close likelihood</p>
      
      {deals.length === 0 ? (
        <p className="text-gray-600">No deals yet. Upload calls to see your pipeline!</p>
      ) : (
        <div className="space-y-3">
          {deals.map((deal) => (
            <div 
              key={deal.id}
              className="border p-4 rounded-lg hover:bg-gray-50 cursor-pointer"
              onClick={() => window.location.href = `/calls/${deal.id}`}
            >
              <div className="flex justify-between items-center">
                <div className="flex-1">
                  <h3 className="font-semibold">{deal.deal_name || 'Untitled'}</h3>
                  <p className="text-sm text-gray-600">Stage: {deal.deal_stage}</p>
                </div>
                
                {deal.close_likelihood !== null ? (
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">
                        {deal.close_likelihood}/10
                      </div>
                      <div className="text-xs text-gray-500">
                        {deal.sentiment}
                      </div>
                    </div>
                    <div className="w-24 bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-blue-600 h-3 rounded-full"
                        style={{ width: `${(deal.close_likelihood / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <span className="text-sm text-gray-500">No analysis yet</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}