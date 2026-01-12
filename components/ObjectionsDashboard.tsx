'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type ObjectionCount = {
  objection: string
  count: number
}

export default function ObjectionsDashboard() {
  const [objections, setObjections] = useState<ObjectionCount[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchObjections()
  }, [])

  const fetchObjections = async () => {
    const { data, error } = await supabase
      .from('analysis')
      .select('objections')

    if (error) {
      console.error('Error fetching objections:', error)
    } else {
      // Count all objections
      const objectionMap = new Map<string, number>()
      
      data?.forEach(analysis => {
        if (analysis.objections) {
          analysis.objections.forEach((obj: string) => {
            objectionMap.set(obj, (objectionMap.get(obj) || 0) + 1)
          })
        }
      })

      // Convert to array and sort
      const objectionArray = Array.from(objectionMap.entries())
        .map(([objection, count]) => ({ objection, count }))
        .sort((a, b) => b.count - a.count)

      setObjections(objectionArray)
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">Top Objections</h2>
        <p className="text-gray-600">Loading...</p>
      </div>
    )
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Top Objections</h2>
      <p className="text-sm text-gray-600 mb-4">Most common concerns across all calls</p>
      
      {objections.length === 0 ? (
        <p className="text-gray-600">No objections tracked yet. Add your Claude API key to enable analysis!</p>
      ) : (
        <div className="space-y-2">
          {objections.slice(0, 10).map((item, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="flex-1">
                <p className="text-gray-700">{item.objection}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-600">
                  {item.count}x
                </span>
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full"
                    style={{ width: `${(item.count / objections[0].count) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}