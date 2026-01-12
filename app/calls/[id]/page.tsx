import { supabase } from '@/lib/supabase'
import Link from 'next/link'

type Props = {
  params: Promise<{ id: string }>
}

export default async function CallDetailPage({ params }: Props) {
  const { id } = await params

  // Fetch call data
  const { data: call } = await supabase
    .from('calls')
    .select('*')
    .eq('id', id)
    .single()

  // Fetch analysis data
  const { data: analysis } = await supabase
    .from('analysis')
    .select('*')
    .eq('call_id', id)
    .single()

  if (!call) {
    return (
      <main className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-4xl mx-auto">
          <p>Call not found</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="text-blue-600 hover:underline mb-4 inline-block">
          ← Back to Dashboard
        </Link>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold mb-2">{call.deal_name || 'Untitled Call'}</h1>
          <div className="flex gap-4 text-gray-600 mb-4">
            <span>Stage: {call.deal_stage}</span>
            <span>•</span>
            <span>{new Date(call.created_at).toLocaleDateString()}</span>
            <span>•</span>
            <span className="capitalize">Status: {call.status}</span>
          </div>
          <p className="text-sm text-gray-500">{call.file_name}</p>
        </div>

        {/* AI Analysis Section */}
        {analysis ? (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4">AI Analysis</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-lg mb-2">Close Likelihood</h3>
                <div className="flex items-center gap-3">
                  <div className="text-4xl font-bold text-blue-600">
                    {analysis.close_likelihood}/10
                  </div>
                  <div className="flex-1 bg-gray-200 rounded-full h-4">
                    <div 
                      className="bg-blue-600 h-4 rounded-full transition-all"
                      style={{ width: `${(analysis.close_likelihood / 10) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-2">Sentiment</h3>
                <span className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
                  analysis.sentiment === 'positive' ? 'bg-green-100 text-green-800' :
                  analysis.sentiment === 'negative' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {analysis.sentiment}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {analysis.objections && analysis.objections.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">Objections Raised</h3>
                  <ul className="list-disc list-inside space-y-1">
                    {analysis.objections.map((obj: string, i: number) => (
                      <li key={i} className="text-gray-700">{obj}</li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.competitors_mentioned && analysis.competitors_mentioned.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">Competitors Mentioned</h3>
                  <div className="flex gap-2 flex-wrap">
                    {analysis.competitors_mentioned.map((comp: string, i: number) => (
                      <span key={i} className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm">
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {analysis.next_steps && analysis.next_steps.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">Next Steps</h3>
                  <ul className="list-disc list-inside space-y-1">
                    {analysis.next_steps.map((step: string, i: number) => (
                      <li key={i} className="text-gray-700">{step}</li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.coaching_notes && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">Coaching Notes</h3>
                  <p className="text-gray-700 bg-yellow-50 p-4 rounded-lg">
                    {analysis.coaching_notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : call.status === 'completed' ? (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4">AI Analysis</h2>
            <p className="text-gray-600">No analysis available (Claude API key not configured)</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4">AI Analysis</h2>
            <p className="text-gray-600">Processing... Refresh in a few moments.</p>
          </div>
        )}

        {/* Transcript Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold mb-4">Transcript</h2>
          {call.transcript ? (
            <div className="prose max-w-none">
              <p className="whitespace-pre-wrap text-gray-700">{call.transcript}</p>
            </div>
          ) : (
            <p className="text-gray-600">
              {call.status === 'processing' || call.status === 'uploading' 
                ? 'Transcription in progress... This may take a few minutes.'
                : 'No transcript available yet.'}
            </p>
          )}
        </div>
      </div>
    </main>
  )
}