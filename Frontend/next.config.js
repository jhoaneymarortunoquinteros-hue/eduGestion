module.exports = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ["reflex-vagrantly-pettiness.ngrok-free.dev"],
  async rewrites() {
    // En producción (Vercel) NEXT_PUBLIC_API_URL apunta al backend en la nube.
    // En local sigue usándose http://localhost:5001
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
};
