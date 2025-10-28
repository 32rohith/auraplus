# Deepgram Integration

## Overview
This application uses Deepgram AI for both Speech-to-Text (STT) and Text-to-Speech (TTS) functionality.

## Prerequisites
You need a Deepgram API key. Get one from: https://deepgram.com/

## Environment Variables
Add the following to your `.env.local` file:

```
DEEPGRAM_API_KEY=your_deepgram_api_key_here
```

## API Endpoints

### 1. Speech-to-Text (STT) - Non-Streaming
**Endpoint:** `/api/stt`
**Method:** POST
**Content-Type:** audio/webm (or any audio format)

This endpoint accepts an audio blob and returns the transcription.

**Request:**
- Body: Audio blob (binary data)

**Response:**
```json
{
  "success": true,
  "transcript": "transcribed text"
}
```

**Features:**
- Uses Deepgram Nova-2 model
- Automatic smart formatting
- Punctuation
- Optimized for conversational speech

### 2. Speech-to-Text (STT) - Streaming
**Endpoint:** `/api/stt-stream`
**Method:** POST
**Content-Type:** audio/webm;codecs=opus

This endpoint accepts a streaming audio connection and returns real-time transcription results.

**Features:**
- Real-time streaming transcription
- Interim results for immediate feedback
- Voice Activity Detection (VAD)
- Utterance end detection
- Uses Deepgram Nova-2 model

**Response Format (Server-Sent Events):**
```
data: {"type": "result", "transcript": "hello", "isFinal": false}
data: {"type": "result", "transcript": "hello world", "isFinal": true}
data: {"type": "vad", "status": "started"}
data: {"type": "utterance", "status": "end"}
data: {"type": "end", "message": "Stream ended"}
```

### 3. Text-to-Speech (TTS)
**Endpoint:** `/api/tts`
**Method:** POST
**Content-Type:** application/json

This endpoint converts text to speech using Deepgram's Aura voices.

**Request:**
```json
{
  "text": "Text to convert to speech",
  "voice": {
    "name": "aura-asteria-en"
  }
}
```

**Response:**
- Content-Type: audio/wav
- Body: Audio data in WAV format

**Available Voices:**
- `aura-asteria-en` - Female, warm and conversational
- `aura-luna-en` - Female, expressive
- `aura-stella-en` - Female, energetic
- `aura-athena-en` - Female, confident
- `aura-hera-en` - Female, professional
- `aura-orion-en` - Male, deep
- `aura-arcas-en` - Male, casual
- `aura-perseus-en` - Male, energetic
- `aura-angus-en` - Male, professional
- `aura-orpheus-en` - Male, theatrical

## Frontend Integration

The frontend (`src/app/page.tsx`) automatically uses these Deepgram endpoints for:

1. **Recording Audio:** Uses MediaRecorder API to capture microphone input
2. **STT Processing:** Sends recorded audio to `/api/stt` for transcription
3. **AI Response:** Processes transcription with Gemini API
4. **TTS Playback:** Converts AI response to speech using `/api/tts`

## Error Handling

All endpoints include:
- API key validation
- Input validation
- Proper error responses
- CORS headers for cross-origin requests
- Fallback mechanisms (browser TTS as fallback for TTS endpoint)

## Performance Considerations

1. **STT:** Audio is recorded for up to 15 seconds or until silence is detected
2. **TTS:** Audio is returned in WAV format for broad compatibility
3. **Streaming STT:** Provides real-time feedback with interim results

## Testing

To test the integration:
1. Ensure `DEEPGRAM_API_KEY` is set in your environment
2. Start the development server: `npm run dev`
3. Navigate to the application
4. Start a therapy session
5. Speak into your microphone
6. Observe real-time transcription and AI responses

## Troubleshooting

### No transcription:
- Check that `DEEPGRAM_API_KEY` is correctly set
- Verify microphone permissions are granted
- Check browser console for errors

### Poor audio quality:
- Ensure your microphone is working properly
- Check that noise suppression is enabled
- Verify audio codec support in your browser

### TTS not working:
- Check that the Deepgram API key has TTS permissions
- Verify the voice model name is correct
- Browser will fall back to native TTS if Deepgram fails

## Migration from Google Cloud

This application was migrated from Google Cloud Speech/TTS to Deepgram:

**Benefits:**
- Faster real-time transcription
- Better accuracy with conversational speech
- More natural-sounding voices
- Simpler API integration
- More cost-effective

**Changes:**
- STT endpoint now uses Deepgram SDK
- TTS endpoint returns WAV instead of MP3
- Voice names changed to Deepgram Aura voices
- Added streaming STT support

