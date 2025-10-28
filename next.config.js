/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configure experimental features
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000'],
      bodySizeLimit: '2mb',
    },
    http2: true, // Enable HTTP/2 support
    serverComponentsExternalPackages: ['ws'], // Add ws to external packages
  },
  // Ensure API key is available to API routes
  env: {
    NEXT_PUBLIC_GOOGLE_AI_STUDIO_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_AI_STUDIO_API_KEY,
    DEEPGRAM_API_KEY: process.env.DEEPGRAM_API_KEY,
  },
  // Disable ESLint checking during build
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Customize server behavior if needed
  async headers() {
    return [
      {
        // Apply these headers to all routes
        source: '/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, must-revalidate',
          },
        ],
      },
      {
        // Add specific headers for STT streaming route
        source: '/api/stt-stream',
        headers: [
          {
            key: 'Connection',
            value: 'keep-alive',
          },
          {
            key: 'Transfer-Encoding',
            value: 'chunked',
          },
          {
            key: 'X-Accel-Buffering',
            value: 'no',
          },
        ],
      },
      {
        // Add specific headers for TTS streaming route
        source: '/api/tts',
        headers: [
          {
            key: 'Connection',
            value: 'keep-alive',
          },
          {
            key: 'X-Accel-Buffering',
            value: 'no',
          },
        ],
      },
    ]
  },
  // Add WebSocket configuration
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push({
        'bufferutil': 'bufferutil',
        'utf-8-validate': 'utf-8-validate',
      });
    }
    return config;
  },
};

module.exports = nextConfig;