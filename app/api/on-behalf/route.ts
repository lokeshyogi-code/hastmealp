import { NextRequest, NextResponse } from "next/server"

const API_BASE = "https://matrimonial.aaravega.in"

export async function GET() {
  try {
    const res = await fetch(`${API_BASE}/api/on-behalf`, { cache: "no-store" })
    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch (err) {
    console.error("Proxy on-behalf error:", err)
    return NextResponse.json(
      { data: [], message: "Failed to fetch options" },
      { status: 500 },
    )
  }
}
