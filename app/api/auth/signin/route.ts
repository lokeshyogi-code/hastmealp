import { NextRequest, NextResponse } from "next/server"

const API_BASE = "https://matrimonial.aaravega.in"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const res = await fetch(`${API_BASE}/api/signin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    return NextResponse.json(data, { status: res.status })
  } catch (err) {
    console.error("Proxy signin error:", err)
    return NextResponse.json(
      { message: "Login failed. Please try again." },
      { status: 500 },
    )
  }
}
