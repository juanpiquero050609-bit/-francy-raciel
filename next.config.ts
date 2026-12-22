import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Configuración para dominio personalizado
  // Cuando despliegues en Netlify/Vercel, descomenta la base URL adecuada
  // images: {
  //   domains: ['images.unsplash.com'],
  // },
};

export default nextConfig;
