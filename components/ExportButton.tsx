'use client'

import { supabase } from '@/lib/supabase'

export default function ExportButton() {
  const handleExport = async () => {
    // Fetch all calls with analysis
    const { data: calls } = await supabase
      .from('calls')
      .select(`
        *,
        analysis (*)
      `)
      .order('created_at', { ascending: false })

    if (!calls) {
      alert('No data to export')
      return
    }

    // Convert to CSV
    const headers = [
      'Deal Name',
      'Deal Stage',
      'Date',
      'File Name',
      'Status',
      'Close Likelihood',
      'Sentiment',
      'Objections',
      'Competitors',
      'Next Steps',
      'Coaching Notes'
    ]

    const rows = calls.map(call => {
      const analysis = (call.analysis as any)?.[0]
      return [
        call.deal_name || '',
        call.deal_stage || '',
        new Date(call.created_at).toLocaleDateString(),
        call.file_name || '',
        call.status || '',
        analysis?.close_likelihood || '',
        analysis?.sentiment || '',
        analysis?.objections?.join('; ') || '',
        analysis?.competitors_mentioned?.join('; ') || '',
        analysis?.next_steps?.join('; ') || '',
        analysis?.coaching_notes || ''
      ]
    })

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    // Download
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sales-calls-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <button
      onClick={handleExport}
      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
    >
      Export to CSV
    </button>
  )
}