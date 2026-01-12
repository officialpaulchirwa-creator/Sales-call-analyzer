'use client'

import { useState } from 'react'

export default function CallUploader() {
  const [file, setFile] = useState<File | null>(null)
  const [dealName, setDealName] = useState('')
  const [dealStage, setDealStage] = useState('discovery')
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!file) {
      setMessage('Please select a file')
      return
    }

    setUploading(true)
    setMessage('Uploading and processing...')

    const formData = new FormData()
    formData.append('file', file)
    formData.append('dealName', dealName)
    formData.append('dealStage', dealStage)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (data.success) {
        setMessage('✅ Call uploaded! Processing transcription...')
        setFile(null)
        setDealName('')
        // Refresh the page after 3 seconds to show new call
        setTimeout(() => window.location.reload(), 3000)
      } else {
        setMessage('❌ Upload failed: ' + data.error)
      }
    } catch (error) {
      setMessage('❌ Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md max-w-md">
      <h2 className="text-2xl font-bold mb-4">Upload Sales Call</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Deal Name
          </label>
          <input
            type="text"
            value={dealName}
            onChange={(e) => setDealName(e.target.value)}
            placeholder="Acme Corp - Q1 Deal"
            className="w-full px-3 py-2 border rounded-md"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Deal Stage
          </label>
          <select
            value={dealStage}
            onChange={(e) => setDealStage(e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
          >
            <option value="discovery">Discovery</option>
            <option value="demo">Demo</option>
            <option value="proposal">Proposal</option>
            <option value="negotiation">Negotiation</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Audio File (MP3, WAV, M4A)
          </label>
          <input
            type="file"
            accept="audio/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full"
            required
          />
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          {uploading ? 'Processing...' : 'Upload Call'}
        </button>

        {message && (
          <p className="text-sm mt-2 text-center">{message}</p>
        )}
      </form>
    </div>
  )
}