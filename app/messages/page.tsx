"use client"

import React, { useState, useEffect, useRef, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import Pusher from "pusher-js"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { useAuth } from "@/app/Context/AuthContext"
import { MessageCircle, ArrowLeft, Send, Search } from "lucide-react"

const PUSHER_KEY = process.env.NEXT_PUBLIC_PUSHER_KEY ?? ""
const PUSHER_CLUSTER = process.env.NEXT_PUBLIC_PUSHER_CLUSTER ?? "ap2"

type Message = { id: string; from: "me" | "them"; text: string; time: string }
type Contact = {
  id: string
  name: string
  status: string
  lastMessage: string
  time: string
  unread: number
  photo?: string | null
  isBlocked?: boolean
}

const CHAT_LIST = "/api/proxy/member/chat-list"
const CHAT_VIEW = (id: string) => `/api/proxy/member/chat-view/${id}`
const CHAT_REPLY = "/api/proxy/member/chat-reply"

function MessagesContent() {
  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const threadParam = searchParams.get("thread")

  const [chatList, setChatList] = useState<Contact[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Record<string, Message[]>>({})
  const [input, setInput] = useState("")
  const [loadingList, setLoadingList] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [listError, setListError] = useState<string | null>(null)
  const [messageError, setMessageError] = useState<string | null>(null)
  const [sendError, setSendError] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [viewMap, setViewMap] = useState<Record<string, { receiverName: string; receiverPhoto?: string | null }>>({})
  const scrollRef = useRef<HTMLDivElement>(null)

  const authUserId = useMemo(() => {
    if (user?.id) return user.id as number
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("user")
        if (saved) return (JSON.parse(saved) as { id?: number; user_id?: number })?.id ?? null
      } catch {}
    }
    return null
  }, [user])

  const filteredList = useMemo(() => {
    if (!searchTerm.trim()) return chatList
    const t = searchTerm.toLowerCase()
    return chatList.filter((c) => c.name.toLowerCase().includes(t))
  }, [chatList, searchTerm])

  const activeContact = filteredList.find((c) => c.id === activeId)
  const activeMessages = activeId ? messages[activeId] ?? [] : []
  const activeView = activeId ? viewMap[activeId] : null
  const headerName = activeView?.receiverName ?? activeContact?.name ?? "Select a conversation"
  const headerPhoto = activeView?.receiverPhoto ?? activeContact?.photo
  const canSend = Boolean(activeContact && !activeContact.isBlocked)

  useEffect(() => {
    if (!user) {
      router.push("/login?redirect=/messages")
      return
    }
  }, [user, router])

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) return

    let mounted = true
    setLoadingList(true)
    setListError(null)
    fetch(CHAT_LIST, {
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((payload) => {
        if (!mounted) return
        const items = Array.isArray(payload?.data) ? payload.data : []
        const mapped: Contact[] = items.map((item: any) => ({
          id: String(item.id),
          name: (item.member_name ?? "").trim() || "Member",
          status: item.blocked_by_user ? "Blocked" : item.last_message_time ? `Last seen ${item.last_message_time}` : "Offline",
          lastMessage: item.last_message ?? "",
          time: item.last_message_time ?? "",
          unread: item.unseen_message_count ?? 0,
          photo: item.member_photo ?? null,
          isBlocked: !!item.blocked_by_user,
        }))
        setChatList(mapped)
        const fromUrl = threadParam && mapped.some((c) => c.id === threadParam) ? threadParam : null
        setActiveId(fromUrl ?? mapped[0]?.id ?? null)
      })
      .catch(() => mounted && setListError("Unable to load conversations."))
      .finally(() => mounted && setLoadingList(false))
    return () => { mounted = false }
  }, [user, threadParam])

  useEffect(() => {
    if (!activeId) return
    const token = localStorage.getItem("token")
    if (!token) return

    let mounted = true
    setLoadingMessages(true)
    setMessageError(null)
    fetch(CHAT_VIEW(activeId), {
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((payload) => {
        if (!mounted) return
        const data = payload?.data
        const list = Array.isArray(data?.messages) ? data.messages : []
        const msgs: Message[] = list
          .map((msg: any) => {
            const text = msg.message ?? (msg.attachment ? "Attachment" : "")
            if (!text) return null
            return {
              id: String(msg.id),
              from: authUserId !== null && msg.sender_user_id === authUserId ? "me" : "them",
              text,
              time: "",
            }
          })
          .filter(Boolean)
        setMessages((prev) => ({ ...prev, [activeId]: msgs }))
        const fallback = chatList.find((c) => c.id === activeId)
        setViewMap((prev) => ({
          ...prev,
          [activeId]: {
            receiverName: data?.receiver_name?.trim() || fallback?.name || "Member",
            receiverPhoto: data?.receiver_photo ?? fallback?.photo,
          },
        }))
      })
      .catch(() => mounted && setMessageError("Unable to load messages."))
      .finally(() => mounted && setLoadingMessages(false))
    return () => { mounted = false }
  }, [activeId, authUserId])

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight)
  }, [activeMessages.length])

  // Real-time: subscribe to active thread via Pusher (socket)
  useEffect(() => {
    if (!activeId || !PUSHER_KEY) return
    const token = localStorage.getItem("token")
    if (!token) return

    const pusher = new Pusher(PUSHER_KEY, {
      cluster: PUSHER_CLUSTER,
      authEndpoint: typeof window !== "undefined" ? `${window.location.origin}/api/proxy/broadcasting/auth` : "",
      auth: {
        headers: { Authorization: `Bearer ${token}` },
      },
    })
    const channelName = `private-chat.${activeId}`
    const channel = pusher.subscribe(channelName)

    channel.bind("message.sent", (payload: { id?: number; sender_user_id?: number; message?: string }) => {
      const text = payload?.message ?? ""
      if (!text) return
      const from: "me" | "them" =
        authUserId !== null && payload.sender_user_id === authUserId ? "me" : "them"
      const newMsg: Message = {
        id: String(payload.id ?? Date.now()),
        from,
        text,
        time: "",
      }
      setMessages((prev) => {
        const list = prev[activeId] ?? []
        if (list.some((m) => m.id === newMsg.id)) return prev
        // If sender gets own broadcast, replace optimistic message (id starting with "t-") with real one
        if (from === "me") {
          const last = list[list.length - 1]
          if (last?.from === "me" && last?.text === text && String(last.id).startsWith("t-")) {
            return { ...prev, [activeId]: [...list.slice(0, -1), { ...last, id: newMsg.id }] }
          }
        }
        return { ...prev, [activeId]: [...list, newMsg] }
      })
      setChatList((prev) =>
        prev.map((c) =>
          c.id === activeId ? { ...c, lastMessage: text, time: "Just now" } : c
        )
      )
    })

    return () => {
      channel.unbind("message.sent")
      pusher.unsubscribe(channelName)
      pusher.disconnect()
    }
  }, [activeId, authUserId])

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeId || !canSend || !input.trim() || isSending) return
    const token = localStorage.getItem("token")
    if (!token) return

    const text = input.trim()
    setInput("")
    setSendError(null)
    setMessages((prev) => ({
      ...prev,
      [activeId]: [...(prev[activeId] ?? []), { id: `t-${Date.now()}`, from: "me", text, time: "" }],
    }))
    setIsSending(true)

    const form = new FormData()
    form.append("chat_thread_id", activeId)
    form.append("message", text)
    form.append("attachment", "")
    fetch(CHAT_REPLY, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form })
      .then((r) => { if (!r.ok) throw new Error("Send failed") })
      .catch(() => setSendError("Failed to send. Please try again."))
      .finally(() => setIsSending(false))
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Redirecting to login...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20 pb-8 px-4 max-w-5xl mx-auto w-full">
        <div className="mb-4 flex items-center gap-2">
          <Link href="/my-account" className="text-gray-600 hover:text-gray-900 p-1">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-rose-500" />
            Messages
          </h1>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          You can also use the Chat button at the bottom right of the site to message from any page.
        </p>

        <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden flex flex-col min-h-[480px]">
          <div className="flex flex-1 min-h-0">
            <div className="w-full sm:w-72 border-r border-gray-100 flex flex-col flex-shrink-0">
              <div className="p-2 border-b border-gray-100">
                <label className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-500">
                  <Search className="w-4 h-4" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search conversations"
                    className="flex-1 bg-transparent text-gray-700 placeholder:text-gray-400 focus:outline-none min-w-0"
                  />
                </label>
              </div>
              <div className="flex-1 overflow-y-auto">
                {loadingList && <p className="p-4 text-sm text-gray-400">Loading...</p>}
                {listError && <p className="p-4 text-sm text-rose-500">{listError}</p>}
                {!loadingList && !listError && filteredList.length === 0 && (
                  <div className="p-4 space-y-2">
                    <p className="text-sm text-gray-600">No conversations yet.</p>
                    <p className="text-xs text-gray-500">To connect and start chat: send an interest from <strong>Matches</strong> or a profile. When they accept, the chat will appear here.</p>
                    <Link href="/matches" className="inline-block text-sm font-medium text-rose-600 hover:text-rose-700">Browse Matches to connect →</Link>
                  </div>
                )}
                {!loadingList && !listError && filteredList.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveId(c.id)}
                    className={`w-full flex items-center gap-3 p-4 text-left transition ${activeId === c.id ? "bg-rose-50" : "hover:bg-gray-50"}`}
                  >
                    {c.photo ? (
                      <img src={c.photo} alt="" className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 font-semibold text-sm">
                        {c.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{c.name}</p>
                      <p className="text-xs text-gray-500 truncate">{c.lastMessage || "No messages"}</p>
                    </div>
                    {c.unread > 0 && (
                      <span className="rounded-full bg-rose-500 text-white text-xs font-medium min-w-[20px] h-5 flex items-center justify-center px-1">
                        {c.unread}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col min-w-0 bg-gray-50/50">
              {!activeId ? (
                <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
                  Select a conversation or start one from accepted interests.
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-white">
                    {headerPhoto ? (
                      <img src={headerPhoto} alt="" className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 font-semibold text-sm">
                        {headerName.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-900">{headerName}</p>
                      <p className="text-xs text-gray-500">{activeContact?.status}</p>
                    </div>
                  </div>
                  <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
                    {loadingMessages && <p className="text-sm text-gray-400">Loading messages...</p>}
                    {messageError && <p className="text-sm text-rose-500">{messageError}</p>}
                    {!loadingMessages && !messageError && activeMessages.length === 0 && (
                      <p className="text-sm text-gray-400">No messages yet. Say hello!</p>
                    )}
                    {!loadingMessages && activeMessages.map((m) => (
                      <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                            m.from === "me" ? "bg-rose-500 text-white" : "bg-white border border-gray-200 text-gray-900"
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleSend} className="p-4 border-t border-gray-100 bg-white">
                    {sendError && <p className="text-xs text-rose-500 mb-2">{sendError}</p>}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type a message..."
                        disabled={!canSend || isSending}
                        className="flex-1 rounded-lg border border-gray-200 px-4 py-2 text-sm focus:border-rose-500 focus:ring-1 focus:ring-rose-200 outline-none disabled:bg-gray-100"
                      />
                      <button
                        type="submit"
                        disabled={!canSend || !input.trim() || isSending}
                        className="rounded-lg bg-rose-500 text-white px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-rose-600 transition"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

function MessagesFallback() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20 pb-8 px-4 max-w-5xl mx-auto w-full flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading messages...</p>
      </main>
      <Footer />
    </div>
  )
}

export default function MessagesPage() {
  return (
    <React.Suspense fallback={<MessagesFallback />}>
      <MessagesContent />
    </React.Suspense>
  )
}
