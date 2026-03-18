import { NextRequest, NextResponse } from "next/server"

const DEFAULT_API_BASE = "https://matrimonial.aaravega.in"

function getApiBase(): string {
  const base = process.env.NEXT_PUBLIC_API_BASE || process.env.API_BASE || ""
  const trimmed = base.trim()
  return trimmed.length > 0 ? trimmed.replace(/\/$/, "") : DEFAULT_API_BASE
}

async function proxyRequest(request: NextRequest, pathSegments: string[]) {
  const path = pathSegments.filter(Boolean).join("/")
  if (!path) return NextResponse.json({ error: "Path required" }, { status: 400 })

  const API_BASE = getApiBase()
  // Laravel broadcast auth is at /broadcasting/auth; other APIs under /api
  const targetPath = path === "broadcasting/auth" ? path : `api/${path}`
  const url = new URL(`/${targetPath}`, API_BASE)
  url.search = request.nextUrl.search

  const contentType = request.headers.get("content-type") || ""
  const isMultipart = contentType.includes("multipart/form-data")

  const headers: HeadersInit = {
    Accept: "application/json",
  }
  if (!isMultipart) {
    headers["Content-Type"] = "application/json"
  } else {
    headers["Content-Type"] = contentType
  }
  const auth = request.headers.get("authorization")
  if (auth) headers["Authorization"] = auth

  let body: string | ArrayBuffer | undefined
  try {
    if (isMultipart) {
      body = await request.arrayBuffer()
    } else {
      body = await request.text()
    }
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
    const message = err instanceof Error ? err.message : "Network error"
    return NextResponse.json(
      {
        result: false,
        status: false,
        message: "Cannot reach the server. Please check your connection and try again.",
        error: message,
      },
      { status: 502 }
    )
  }

  let data: unknown
  try {
    const text = await res.text()
    data = text.length > 0 ? JSON.parse(text) : {}
  } catch {
    data = { result: false, message: "Invalid response from server" }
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
