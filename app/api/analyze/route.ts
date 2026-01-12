import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { callId, transcript } = await request.json()

    // Skip if no API key yet
    if (!process.env.ANTHROPIC_API_KEY) {
      console.log('No Anthropic API key, skipping analysis')
      return NextResponse.json({ success: true, skipped: true })
    }

    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY
    })

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{
        role: 'user',
        content: `Analyze this sales call transcript and provide insights in JSON format:

Transcript: ${transcript}

Return ONLY valid JSON with this structure:
{
  "closeLikelihood": <number 1-10>,
  "objections": ["objection1", "objection2"],
  "competitorsMentioned": ["competitor1"],
  "nextSteps": ["step1", "step2"],
  "coachingNotes": "brief coaching suggestions",
  "sentiment": "positive/neutral/negative"
}`
      }]
    })

    const content = message.content[0]
    const analysisText = content.type === 'text' ? content.text : ''
    const analysis = JSON.parse(analysisText)

    // Save analysis
    await supabase
      .from('analysis')
      .insert({
        call_id: callId,
        close_likelihood: analysis.closeLikelihood,
        objections: analysis.objections,
        competitors_mentioned: analysis.competitorsMentioned,
        next_steps: analysis.nextSteps,
        coaching_notes: analysis.coachingNotes,
        sentiment: analysis.sentiment
      })

    await supabase
      .from('calls')
      .update({ status: 'completed' })
      .eq('id', callId)

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
  }
}