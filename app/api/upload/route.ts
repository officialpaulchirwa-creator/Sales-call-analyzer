import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const dealName = formData.get('dealName') as string
    const dealStage = formData.get('dealStage') as string
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // For MVP, we'll store file info and process it
    // In production, you'd upload to Supabase Storage
    const { data: callData, error: callError } = await supabase
      .from('calls')
      .insert({
        file_name: file.name,
        deal_name: dealName,
        deal_stage: dealStage,
        status: 'processing',
        user_id: '00000000-0000-0000-0000-000000000000' // Temporary - we'll add auth later
      })
      .select()
      .single()

    if (callError) {
      return NextResponse.json({ error: callError.message }, { status: 500 })
    }

    // Convert file to base64 for transcription
    const arrayBuffer = await file.arrayBuffer()
    const base64Audio = Buffer.from(arrayBuffer).toString('base64')

    // Trigger transcription (we'll create this next)
    const transcribeResponse = await fetch(`${request.nextUrl.origin}/api/transcribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        callId: callData.id,
        audioBase64: base64Audio
      })
    })

    return NextResponse.json({ 
      success: true, 
      callId: callData.id 
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}