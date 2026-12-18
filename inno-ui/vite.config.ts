import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';

const sourceRoot = fileURLToPath(new URL('./src', import.meta.url));

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const isTest = mode === 'test';
  return {
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            const normalized = id.replaceAll('\\', '/');
            if (
              normalized.includes('/node_modules/zod/') ||
              normalized.endsWith('/validation.ts') ||
              normalized.endsWith('-schema.ts')
            ) {
              return 'zod';
            }
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(sourceRoot),
      },
    },
    test: {
      environment: 'jsdom',
      env: {
        VITE_AUTH_API_URL: 'http://auth.test',
        VITE_PROFILES_API_URL: 'http://profiles.test',
      },
    },
    server:
      command === 'serve' && !isTest
        ? {
            proxy: {
              '/auth': {
                target: readEnv(env, 'VITE_AUTH_API_URL'),
                changeOrigin: true,
                rewrite: (requestPath) => requestPath.replace(/^\/auth/, ''),
                configure: (proxy) => {
                  proxy.on('proxyReq', (proxyReq, request) => {
                    if (!request.url?.includes('/Auth/refresh-token')) {
                      return;
                    }
                    const refreshToken = readCookie(
                      request.headers.cookie,
                      'refreshToken',
                    );
                    if (refreshToken === null) {
                      return;
                    }
                    const body = JSON.stringify({ refreshToken });
                    proxyReq.setHeader('Content-Type', 'application/json');
                    proxyReq.setHeader(
                      'Content-Length',
                      Buffer.byteLength(body),
                    );
                    proxyReq.write(body);
                  });
                },
              },
              '/profiles': {
                target: readEnv(env, 'PROFILES_PROXY_TARGET'),
                changeOrigin: true,
                rewrite: (requestPath) =>
                  requestPath.replace(/^\/profiles/, ''),
              },
              '/appointment-api': {
                target:
                  env.APPOINTMENTS_PROXY_TARGET || 'http://localhost:5096',
                changeOrigin: true,
                rewrite: (requestPath) =>
                  requestPath.replace(/^\/appointment-api/, ''),
              },
              '/facility': {
                target: readEnv(env, 'FACILITY_PROXY_TARGET'),
                changeOrigin: true,
                rewrite: (requestPath) =>
                  requestPath.replace(/^\/facility/, ''),
              },
            },
          }
        : undefined,
  };
});

function readCookie(header: string | undefined, name: string): string | null {
  if (header === undefined) {
    return null;
  }
  for (const part of header.split(';')) {
    const [rawName, ...rawValue] = part.trim().split('=');
    if (rawName === name) {
      return decodeURIComponent(rawValue.join('='));
    }
  }
  return null;
}

function readEnv(env: Record<string, string>, name: string): string {
  const value = env[name];
  if (value === undefined || value.trim().length === 0) {
    throw new Error(`Missing ${name}. Set it in .env.`);
  }
  return value;
}
