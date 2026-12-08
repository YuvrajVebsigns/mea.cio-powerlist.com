import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_BASE = (
  process.env.API_PROXY_BASE_URL?.trim() ||
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  'https://api.core-mediagroup.com'
).replace(/\/+$/, '');

function buildUpstreamUrl(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const upstreamUrl = new URL(BACKEND_API_BASE);
  const apiVersionPath = '/api/v1';
  const backendPath = upstreamUrl.pathname.replace(/\/+$/, '');
  const requestPath = requestUrl.pathname;
  const pathAfterApiVersion =
    requestPath === apiVersionPath
      ? ''
      : requestPath.startsWith(`${apiVersionPath}/`)
        ? requestPath.slice(apiVersionPath.length)
        : requestPath;
  const upstreamPath = backendPath.endsWith(apiVersionPath)
    ? backendPath
    : `${backendPath}${apiVersionPath}`;

  upstreamUrl.pathname = `${upstreamPath}${pathAfterApiVersion}`;
  upstreamUrl.search = requestUrl.search;

  return upstreamUrl.toString();
}

async function proxyRequest(request: NextRequest) {
  const upstreamUrl = buildUpstreamUrl(request);
  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.delete('connection');
  headers.delete('content-length');

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: 'follow',
    cache: 'no-store',
  };

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = await request.arrayBuffer();
  }

  const response = await fetch(upstreamUrl, init);

  return new NextResponse(response.body, {
    status: response.status,
    headers: response.headers,
  });
}

export async function GET(request: NextRequest) {
  return proxyRequest(request);
}

export async function POST(request: NextRequest) {
  return proxyRequest(request);
}

export async function PUT(request: NextRequest) {
  return proxyRequest(request);
}

export async function PATCH(request: NextRequest) {
  return proxyRequest(request);
}

export async function DELETE(request: NextRequest) {
  return proxyRequest(request);
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204 });
}
