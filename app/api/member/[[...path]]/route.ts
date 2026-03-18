import { NextRequest, NextResponse } from "next/server"

// Use local Laravel backend when set (e.g. http://localhost:8000) so Razorpay routes work; else production
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "https://matrimonial.aaravega.in"

async function proxyRequest(request: NextRequest, pathSegments: string[]) {
  const path = pathSegments.filter(Boolean).join("/")
  const url = new URL(path ? `/api/member/${path}` : "/api/member", API_BASE)
  url.search = request.nextUrl.search

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    Accept: "application/json",
  }
  const auth = request.headers.get("authorization")
  if (auth) headers["Authorization"] = auth

  let body: string | undefined
  try {
    body = await request.text()
  } catch {
    // no body
  }

  let res: Response
  try {
    res = await fetch(url.toString(), {
      method: request.method,
      headers,
      body: body && request.method !== "GET" ? body : undefined,
    })
  } catch (err) {
    return NextResponse.json(
      { result: false, message: "Cannot reach API server. Is the backend running? (e.g. php artisan serve)" },
      { status: 502 }
    )
  }
  const text = await res.text()
  let data: unknown = {}
  if (text && text.trim()) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { result: false, message: "Invalid response from server." }
    }
  }
  return NextResponse.json(data, { status: res.status })
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params
  return proxyRequest(request, path)
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params
  return proxyRequest(request, path)
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params
  return proxyRequest(request, path)
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params
  return proxyRequest(request, path)
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params
  return proxyRequest(request, path)
}
