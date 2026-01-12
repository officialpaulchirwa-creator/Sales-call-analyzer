import { NextRequest, NextResponse } from 'next/server'
import { AssemblyAI } from 'assemblyai'
import { supabase } from '@/lib/supabase'

const client = new AssemblyAI({
  apiKey: process.env.ASSEMBLYAI_API_KEY!
})

export async function POST(request: NextRequest) {
  try {
    const { callId, audioBase64 } = await request.json()

    // Transcribe the audio
    const transcript = await client.transcripts.transcribe({
      audio: `data:audio/wav;base64,${audioBase64}`
    })

    if (transcript.status === 'error') {
      throw new Error('Transcription failed')
    }

    // Save transcript to database
    await supabase
      .from('calls')
      .update({ 
        transcript: transcript.text,
        status: 'transcribed'
      })
      .eq('id', callId)

    // Trigger analysis (we'll create this next)
    await fetch(`${request.nextUrl.origin}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        callId,
        transcript: transcript.text
      })
    })

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Transcription error:', error)
    return NextResponse.json({ error: 'Transcription failed' }, { status: 500 })
  }
}