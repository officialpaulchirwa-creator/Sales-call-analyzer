import CallUploader from '@/components/CallUploader'
import CallsList from '@/components/CallsList'
import PipelineView from '@/components/PipelineView'
import ObjectionsDashboard from '@/components/ObjectionsDashboard'
import ExportButton from '@/components/ExportButton'

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold mb-2">Sales Call Analyzer</h1>
            <p className="text-gray-600">AI-powered insights for your sales calls</p>
          </div>
          <ExportButton />
        </div>
        
        {/* Top Row: Upload and Recent Calls */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <CallUploader />
          <CallsList />
        </div>

        {/* Bottom Row: Pipeline and Objections */}
        <div className="grid md:grid-cols-2 gap-8">
          <PipelineView />
          <ObjectionsDashboard />
        </div>
      </div>
    </main>
  )
}