import { NextRequest } from 'next/server';
import { createClient, LiveTranscriptionEvents } from '@deepgram/sdk';

// Configure CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function POST(req: NextRequest) {
  // Create a new TransformStream for streaming responses
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();

  try {
    // Get API key from environment variables
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) {
      throw new Error('DEEPGRAM_API_KEY is not defined in environment variables');
    }

    // Initialize Deepgram client
    const deepgram = createClient(apiKey);

    // Configure live transcription options
    const dgConnection = deepgram.listen.live({
      model: 'nova-2',
      language: 'en-US',
      smart_format: true,
      punctuate: true,
      interim_results: true,
      endpointing: 300,
      vad_events: true,
      encoding: 'linear16',
      sample_rate: 48000,
      channels: 1,
    });

    // Set up event handlers for the Deepgram connection
    dgConnection.on(LiveTranscriptionEvents.Open, () => {
      console.log('Deepgram connection opened');
    });

    dgConnection.on(LiveTranscriptionEvents.Transcript, (data) => {
      try {
        const transcript = data.channel?.alternatives?.[0]?.transcript || '';
        const isFinal = data.is_final || false;
        
        if (transcript) {
          writer.write(
            encoder.encode(`data: ${JSON.stringify({
              type: 'result',
              transcript,
              isFinal,
            })}\n\n`)
          );
        }
      } catch (error) {
        console.error('Error processing transcript:', error);
      }
    });

    dgConnection.on(LiveTranscriptionEvents.SpeechStarted, () => {
      writer.write(
        encoder.encode(`data: ${JSON.stringify({ type: 'vad', status: 'started' })}\n\n`)
      );
    });

    dgConnection.on(LiveTranscriptionEvents.UtteranceEnd, () => {
      writer.write(
        encoder.encode(`data: ${JSON.stringify({ type: 'utterance', status: 'end' })}\n\n`)
      );
    });

    dgConnection.on(LiveTranscriptionEvents.Error, (error) => {
      console.error('Deepgram error:', error);
      writer.write(
        encoder.encode(`data: ${JSON.stringify({ type: 'error', error: String(error) })}\n\n`)
      );
    });

    dgConnection.on(LiveTranscriptionEvents.Close, () => {
      console.log('Deepgram connection closed');
      writer.write(
        encoder.encode(`data: ${JSON.stringify({ type: 'end', message: 'Stream ended' })}\n\n`)
      );
      writer.close();
    });

    // Process the audio stream from the client
    const audioStream = req.body;
    if (!audioStream) {
      throw new Error('No audio stream provided');
    }

    // Create a reader to read chunks from the request body
    const reader = audioStream.getReader();

    // Function to read and process audio chunks
    async function processAudio() {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            console.log('Client stream ended');
            // Finish the Deepgram connection
            dgConnection.finish();
            break;
          }
          
          // Send audio data to Deepgram
          if (dgConnection.getReadyState() === 1) {
            dgConnection.send(value);
          }
        }
      } catch (error) {
        console.error('Error processing audio:', error);
        dgConnection.finish();
      }
    }

    // Start processing audio in the background
    processAudio().catch((error) => {
      console.error('Audio processing error:', error);
    });

    // Return a streaming response
    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        ...corsHeaders,
      },
    });
  } catch (error) {
    // Close the writer if there's an error
    const encoder = new TextEncoder();
    writer.write(
      encoder.encode(`data: ${JSON.stringify({
        type: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
      })}\n\n`)
    );
    writer.close();

    // Return the stream anyway so the client gets the error message
    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        ...corsHeaders,
      },
    });
  }
} 