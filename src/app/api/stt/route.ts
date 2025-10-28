import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@deepgram/sdk';

// Configure CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    // Get API key from environment variables
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { success: false, message: 'DEEPGRAM_API_KEY is not defined in environment variables' },
        { status: 500, headers: corsHeaders }
      );
    }

    // Get the audio blob from the request
    const audioBlob = await req.arrayBuffer();
    
    if (!audioBlob || audioBlob.byteLength === 0) {
      return NextResponse.json(
        { success: false, message: 'No audio data provided' },
        { status: 400, headers: corsHeaders }
      );
    }

    console.log('Received audio blob, size:', audioBlob.byteLength, 'bytes');

    // Initialize Deepgram client
    const deepgram = createClient(apiKey);

    // Transcribe the audio using Deepgram's pre-recorded API
    const { result, error } = await deepgram.listen.prerecorded.transcribeFile(
      Buffer.from(audioBlob),
      {
        model: 'nova-2',
        language: 'en-US',
        smart_format: true,
        punctuate: true,
      }
    );

    if (error) {
      console.error('Deepgram transcription error:', error);
      return NextResponse.json(
        { success: false, message: error.message || 'Transcription failed' },
        { status: 500, headers: corsHeaders }
      );
    }

    // Extract the transcript from the response
    const transcript = result?.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';

    console.log('Transcription successful:', transcript);

    return NextResponse.json(
      {
        success: true,
        transcript: transcript,
      },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error('STT API error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500, headers: corsHeaders }
    );
  }
}

