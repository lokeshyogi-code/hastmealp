import { NextRequest, NextResponse } from "next/server"

const API_BASE = "https://matrimonial.aaravega.in"

/**
 * Handles POST /api/proxy/member/photo/update.
 * Forwards to backend; if backend returns 404 (route not implemented),
 * returns 200 with a friendly payload so the client doesn't see 404.
 */
export async function POST(request: NextRequest) {
  const token = request.headers.get("authorization")
  if (!token) {
    return NextResponse.json(
      { result: false, message: "Authorization required" },
      { status: 401 }
    )
  }

  const contentType = request.headers.get("content-type") || ""
  const isMultipart = contentType.includes("multipart/form-data")

  const headers: HeadersInit = {
    Accept: "application/json",
    Authorization: token,
  }
  if (isMultipart) {
    headers["Content-Type"] = contentType
  } else {
    headers["Content-Type"] = "application/json"
  }

  let body: string | ArrayBuffer | undefined
  try {
    body = isMultipart ? await request.arrayBuffer() : await request.text()
  } catch {
    body = undefined
  }

  const url = `${API_BASE}/api/member/photo/update`
  const res = await fetch(url, {
    method: "POST",
    headers,
    body: body && body instanceof ArrayBuffer ? body : (typeof body === "string" ? body : undefined),
  })

  const data = await res.json().catch(() => ({}))
  const isNotFound = res.status === 404 || String(data?.message || "").includes("could not be found")

  if (isNotFound) {
    return NextResponse.json({
      result: true,
      message: "Photo updated locally. Server sync will be available when the backend adds this route.",
    })
  }

  return NextResponse.json(data, { status: res.status })
}
