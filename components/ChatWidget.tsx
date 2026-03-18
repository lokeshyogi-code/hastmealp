"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { FormEvent } from "react"
import Link from "next/link"
import Pusher from "pusher-js"
import { ArrowLeft, MessageCircle, Phone, Search, Send, Video, X } from "lucide-react"
import { useAuth } from "@/app/Context/AuthContext"

const PUSHER_KEY = process.env.NEXT_PUBLIC_PUSHER_KEY ?? ""
const PUSHER_CLUSTER = process.env.NEXT_PUBLIC_PUSHER_CLUSTER ?? "ap2"

type Message = {
  id: string
  from: "me" | "them"
  text: string
  time: string
}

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

type ChatListApiItem = {
  id: number
  user_id: number
  active: number
  blocked_by_user: number | null
  unseen_message_count: number
  member_photo?: string | null
  member_name: string
  last_message_time?: string | null
  last_message?: string | null
  member_package?: {
    package_id: number
    name: string
    image?: string | null
    express_interest?: number
    photo_gallery?: number
    contact?: number
    profile_viewers_view?: number
    profile_image_view?: number
    gallery_image_view?: number
    auto_profile_match?: number
    price?: number
    price_text?: string
    validity?: number
  }
}

const CHAT_LIST_ENDPOINT = "/api/proxy/member/chat-list"
const CHAT_VIEW_ENDPOINT = (threadId: string) =>
  `/api/proxy/member/chat-view/${threadId}`
const CHAT_REPLY_ENDPOINT = "/api/proxy/member/chat-reply"

type ChatViewApiMessage = {
  id: number
  chat_thread_id: number
  sender_user_id: number
  message?: string | null
  attachment?: string | null
  seen?: number
}

type ChatViewApiData = {
  receiver_name?: string | null
  receiver_photo?: string | null
  sender_name?: string | null
  auth_user_photo?: string | null
  messages?: ChatViewApiMessage[]
}

type ChatViewState = {
  receiverName: string
  receiverPhoto?: string | null
  senderName?: string | null
  authUserPhoto?: string | null
}

const getNowTime = () =>
  new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })

const getInitials = (name: string): string => {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return (parts[0][0] ?? "?").toUpperCase()
  return ((parts[0][0] ?? "") + (parts[parts.length - 1][0] ?? "")).toUpperCase().slice(0, 2)
}

const ensureOldestFirst = (items: Message[]) => {
  if (items.length < 2) return items
  const firstId = Number(items[0].id)
  const lastId = Number(items[items.length - 1].id)
  if (!Number.isNaN(firstId) && !Number.isNaN(lastId) && firstId > lastId) {
    return [...items].reverse()
  }
  return items
}

export default function ChatWidget() {
  const { user } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [showList, setShowList] = useState(true)
  const [messages, setMessages] = useState<Record<string, Message[]>>({})
  const [input, setInput] = useState("")
  const [chatList, setChatList] = useState<Contact[]>([])
  const [isLoadingList, setIsLoadingList] = useState(false)
  const [listError, setListError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [messageError, setMessageError] = useState<string | null>(null)
  const [chatViewMap, setChatViewMap] = useState<Record<string, ChatViewState>>({})
  const [isSending, setIsSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const messageScrollRef = useRef<HTMLDivElement | null>(null)

  const totalUnread = useMemo(
    () => chatList.reduce((s, c) => s + (c.unread ?? 0), 0),
    [chatList]
  )

  const contactList = useMemo(
    () => {
      const normalized = chatList.map((contact) => {
        const lastMessage = messages[contact.id]?.[messages[contact.id].length - 1]
        return {
          ...contact,
          lastMessage: lastMessage?.text ?? contact.lastMessage,
          time: lastMessage?.time ? lastMessage.time : contact.time,
        }
      })

      if (!searchTerm.trim()) return normalized
      const term = searchTerm.toLowerCase()
      return normalized.filter((contact) => contact.name.toLowerCase().includes(term))
    },
    [chatList, messages, searchTerm]
  )

  const activeContact = contactList.find((contact) => contact.id === activeChatId)
  const activeView = activeChatId ? chatViewMap[activeChatId] : undefined
  const activeMessages = activeChatId ? messages[activeChatId] ?? [] : []
  const canSend = Boolean(activeContact && !activeContact.isBlocked)
  const headerName = activeView?.receiverName ?? activeContact?.name ?? "Select a chat"
  const headerPhoto = activeView?.receiverPhoto ?? activeContact?.photo
  const headerStatus = activeContact?.status ?? ""

  const authUserId = useMemo(() => {
    if (user?.id) return user.id as number
    if (user?.user_id) return user.user_id as number
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("user")
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser)
          return parsed?.id ?? parsed?.user_id ?? null
        } catch {
          return null
        }
      }
    }
    return null
  }, [user])

  const handleSelectChat = (id: string) => {
    setActiveChatId(id)
    setShowList(false)
    setMessageError(null)
    setSendError(null)
  }

  // Refetch chat list (silently) to update unread counts e.g. after opening a chat
  const refetchChatListSilent = useRef(() => {})
  refetchChatListSilent.current = async () => {
    const token = localStorage.getItem("token")
    if (!token) return
    try {
      const response = await fetch(CHAT_LIST_ENDPOINT, {
        method: "GET",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      })
      if (!response.ok) return
      const payload = await response.json()
      const items: ChatListApiItem[] = Array.isArray(payload?.data) ? payload.data : []
      const mapped = items.map((item) => ({
        id: String(item.id),
        name: item.member_name?.trim() || "Member",
        status: item.blocked_by_user !== null ? "Blocked" : item.last_message_time ? `Last seen ${item.last_message_time}` : "Offline",
        lastMessage: item.last_message ?? "",
        time: item.last_message_time ?? "",
        unread: item.unseen_message_count ?? 0,
        photo: item.member_photo ?? null,
        isBlocked: item.blocked_by_user !== null,
      }))
      setChatList(mapped)
    } catch {
      // ignore
    }
  }

  const handleSend = (event?: FormEvent) => {
    if (event) event.preventDefault()
    if (!activeChatId) return
    if (!canSend) return
    const trimmed = input.trim()
    if (!trimmed || isSending) return

    const token = localStorage.getItem("token")
    if (!token) {
      setSendError("Login required to send messages.")
      return
    }

    const optimisticMessage: Message = {
      id: `local-${Date.now()}`,
      from: "me",
      text: trimmed,
      time: getNowTime(),
    }

    setMessages((prev) => ({
      ...prev,
      [activeChatId]: [...(prev[activeChatId] ?? []), optimisticMessage],
    }))
    setInput("")
    setSendError(null)
    setIsSending(true)

    const formData = new FormData()
    formData.append("chat_thread_id", activeChatId)
    formData.append("message", trimmed)
    formData.append("attachment", "")

    fetch(CHAT_REPLY_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to send message (${response.status})`)
        }
      })
      .catch(() => {
        setSendError("Unable to send message. Please try again.")
      })
      .finally(() => {
        setIsSending(false)
      })
  }

  useEffect(() => {
    if (!isOpen) return

    let isMounted = true
    const controller = new AbortController()

    const fetchChatList = async () => {
      try {
        setIsLoadingList(true)
        setListError(null)

        const token = localStorage.getItem("token")
        if (!token) {
          setListError("Login required to view chats.")
          setChatList([])
          return
        }

        const response = await fetch(CHAT_LIST_ENDPOINT, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Failed to fetch chat list (${response.status})`)
        }

        const payload = await response.json()
        const items: ChatListApiItem[] = Array.isArray(payload?.data) ? payload.data : []

        const mapped = items.map((item) => {
          const lastMessage = item.last_message ?? ""
          const lastMessageTime = item.last_message_time ?? ""
          const isBlocked = item.blocked_by_user !== null
          const status =
            item.active === 1
              ? "Online"
              : lastMessageTime
                ? `Last seen ${lastMessageTime}`
                : "Offline"

          return {
            id: String(item.id),
            name: item.member_name?.trim() || "Member",
            status: isBlocked ? "Blocked" : status,
            lastMessage,
            time: lastMessageTime,
            unread: item.unseen_message_count ?? 0,
            photo: item.member_photo ?? null,
            isBlocked,
          }
        })

        if (!isMounted) return

        setChatList(mapped)
        setActiveChatId((prev) => {
          if (prev && mapped.some((contact) => contact.id === prev)) return prev
          return mapped[0]?.id ?? null
        })
        setMessages((prev) => {
          const next = { ...prev }
          for (const contact of mapped) {
            if (!next[contact.id] && contact.lastMessage) {
              next[contact.id] = [
                {
                  id: `seed-${contact.id}`,
                  from: "them",
                  text: contact.lastMessage,
                  time: contact.time || getNowTime(),
                },
              ]
            }
          }
          return next
        })
      } catch (error) {
        if (!isMounted) return
        if (error instanceof DOMException && error.name === "AbortError") return
        setListError("Unable to load chats. Please try again.")
        setChatList([])
      } finally {
        if (isMounted) setIsLoadingList(false)
      }
    }

    fetchChatList()

    return () => {
      isMounted = false
      controller.abort()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen || !activeChatId) return

    let isMounted = true
    const controller = new AbortController()

    const fetchChatView = async () => {
      try {
        setIsLoadingMessages(true)
        setMessageError(null)

        const token = localStorage.getItem("token")
        if (!token) {
          setMessageError("Login required to view messages.")
          setMessages((prev) => ({ ...prev, [activeChatId]: [] }))
          return
        }

        const response = await fetch(CHAT_VIEW_ENDPOINT(activeChatId), {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Failed to fetch chat (${response.status})`)
        }

        const payload = await response.json()
        const data: ChatViewApiData | undefined = payload?.data
        const apiMessages = Array.isArray(data?.messages) ? data?.messages : []

        const mappedMessages: Message[] = apiMessages
          .map((msg) => {
            const text = msg.message ?? (msg.attachment ? "Attachment" : "")
            if (!text) return null
            return {
              id: String(msg.id),
              from: authUserId !== null && msg.sender_user_id === authUserId ? "me" : "them",
              text,
              time: "",
            }
          })
          .filter((msg): msg is Message => Boolean(msg))

        if (!isMounted) return

        const orderedMessages = ensureOldestFirst(mappedMessages)

        setMessages((prev) => ({
          ...prev,
          [activeChatId]: orderedMessages,
        }))

        const fallbackContact = chatList.find((contact) => contact.id === activeChatId)
        const fallbackName = fallbackContact?.name ?? "Member"
        const fallbackPhoto = fallbackContact?.photo ?? null

        setChatViewMap((prev) => ({
          ...prev,
          [activeChatId]: {
            receiverName: data?.receiver_name?.trim() || fallbackName,
            receiverPhoto: data?.receiver_photo ?? fallbackPhoto,
            senderName: data?.sender_name ?? null,
            authUserPhoto: data?.auth_user_photo ?? null,
          },
        }))
        refetchChatListSilent.current()
      } catch (error) {
        if (!isMounted) return
        if (error instanceof DOMException && error.name === "AbortError") return
        setMessageError("Unable to load messages. Please try again.")
        setMessages((prev) => ({ ...prev, [activeChatId]: [] }))
      } finally {
        if (isMounted) setIsLoadingMessages(false)
      }
    }

    fetchChatView()

    return () => {
      isMounted = false
      controller.abort()
    }
  }, [activeChatId, authUserId, isOpen])

  useEffect(() => {
    if (!isOpen) return
    const container = messageScrollRef.current
    if (!container) return
    container.scrollTop = container.scrollHeight
  }, [activeChatId, activeMessages.length, isLoadingMessages, isOpen])

  // When widget is closed and user is logged in, fetch chat list in background so unread badge is correct
  useEffect(() => {
    if (isOpen || !user) return
    refetchChatListSilent.current()
  }, [user, isOpen])

  useEffect(() => {
    if (!user) return
    const onVisibility = () => {
      if (document.visibilityState === "visible" && !isOpen) refetchChatListSilent.current()
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [user, isOpen])

  // Real-time: subscribe to active thread via Pusher so new messages appear without closing/reopening
  useEffect(() => {
    if (!isOpen || !activeChatId || !PUSHER_KEY) return
    const token = localStorage.getItem("token")
    if (!token) return

    const pusher = new Pusher(PUSHER_KEY, {
      cluster: PUSHER_CLUSTER,
      authEndpoint:
        typeof window !== "undefined"
          ? `${window.location.origin}/api/proxy/broadcasting/auth`
          : "",
      auth: {
        headers: { Authorization: `Bearer ${token}` },
      },
    })

    const channelName = `private-chat.${activeChatId}`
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
        time: getNowTime(),
      }
      setMessages((prev) => {
        const list = prev[activeChatId] ?? []
        if (list.some((m) => m.id === newMsg.id)) return prev
        if (from === "me") {
          const last = list[list.length - 1]
          if (
            last?.from === "me" &&
            last?.text === text &&
            String(last.id).startsWith("local-")
          ) {
            return {
              ...prev,
              [activeChatId]: [...list.slice(0, -1), { ...last, id: newMsg.id }],
            }
          }
        }
        return { ...prev, [activeChatId]: [...list, newMsg] }
      })
      setChatList((prev) =>
        prev.map((c) =>
          c.id === activeChatId
            ? { ...c, lastMessage: text, time: "Just now" }
            : c
        )
      )
    })

    return () => {
      channel.unbind("message.sent")
      pusher.unsubscribe(channelName)
      pusher.disconnect()
    }
  }, [isOpen, activeChatId, authUserId])

  // Fallback when Pusher not configured: poll for new messages so widget updates without closing
  useEffect(() => {
    if (!isOpen || !activeChatId || PUSHER_KEY) return
    const token = localStorage.getItem("token")
    if (!token) return

    const interval = setInterval(() => {
      fetch(CHAT_VIEW_ENDPOINT(activeChatId), {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })
        .then((r) => r.ok ? r.json() : null)
        .then((payload) => {
          if (!payload?.data?.messages) return
          const data = payload.data
          const apiMessages = Array.isArray(data.messages) ? data.messages : []
          const mapped: Message[] = apiMessages
            .map((msg: ChatViewApiMessage) => {
              const text = msg.message ?? (msg.attachment ? "Attachment" : "")
              if (!text) return null
              return {
                id: String(msg.id),
                from:
                  authUserId !== null && msg.sender_user_id === authUserId
                    ? "me"
                    : "them",
                text,
                time: "",
              }
            })
            .filter(Boolean) as Message[]
          setMessages((prev) => {
            const current = prev[activeChatId] ?? []
            if (mapped.length <= current.length) return prev
            return { ...prev, [activeChatId]: ensureOldestFirst(mapped) }
          })
        })
        .catch(() => {})
    }, 4000)

    return () => clearInterval(interval)
  }, [isOpen, activeChatId, authUserId])

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="relative flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition hover:bg-emerald-500"
          aria-label="Open chat"
        >
          <MessageCircle className="h-5 w-5" />
          Chat
          {totalUnread > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {totalUnread > 99 ? "99+" : totalUnread}
            </span>
          )}
        </button>
      )}

      {isOpen && (
        <div className="w-[320px] md:w-[720px] h-[520px] rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between bg-emerald-600 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">Hastmelap Chat</p>
              <p className="text-xs text-emerald-100">Connect like WhatsApp</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false)
                setShowList(true)
              }}
              className="rounded-full p-1 transition hover:bg-emerald-500"
              aria-label="Close chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex h-[calc(100%-52px)]">
            <div
              className={`w-full md:w-64 border-r border-gray-100 bg-white ${showList ? "flex" : "hidden md:flex"} flex-col`}
            >
              <div className="p-3">
                <label className="flex items-center gap-2 rounded-full bg-gray-100 px-3 py-2 text-xs text-gray-500">
                  <Search className="h-4 w-4" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search chats"
                    className="w-full bg-transparent text-xs text-gray-700 placeholder:text-gray-500 focus:outline-none"
                  />
                </label>
              </div>
              <div className="flex-1 overflow-y-auto">
                {isLoadingList && (
                  <p className="px-4 py-3 text-xs text-gray-400">Loading chats...</p>
                )}
                {!isLoadingList && listError && (
                  <p className="px-4 py-3 text-xs text-rose-500">{listError}</p>
                )}
                {!isLoadingList && !listError && contactList.length === 0 && (
                  <div className="px-4 py-3 space-y-2">
                    <p className="text-xs text-gray-600">No chats yet.</p>
                    <p className="text-xs text-gray-500">Send an interest from <strong>Matches</strong> or a profile. When they accept, you can chat here.</p>
                    <Link
                      href="/matches"
                      className="inline-flex items-center gap-1.5 mt-2 text-xs font-medium text-emerald-600 hover:text-emerald-700"
                    >
                      Browse Matches to connect →
                    </Link>
                  </div>
                )}
                {!isLoadingList &&
                  !listError &&
                  contactList.map((contact) => (
                    <button
                      key={contact.id}
                      type="button"
                      onClick={() => handleSelectChat(contact.id)}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                        activeChatId === contact.id ? "bg-emerald-50" : "hover:bg-gray-50"
                      }`}
                    >
                      <div className="relative h-10 w-10 shrink-0 rounded-full overflow-hidden bg-emerald-100 flex items-center justify-center">
                        {contact.photo ? (
                          <>
                            <img
                              src={contact.photo}
                              alt={contact.name}
                              className="absolute inset-0 h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none"
                                const next = e.currentTarget.nextElementSibling as HTMLElement | null
                                if (next) next.classList.remove("hidden")
                              }}
                            />
                            <span className="hidden text-sm font-semibold text-emerald-700 absolute inset-0 flex items-center justify-center">
                              {getInitials(contact.name)}
                            </span>
                          </>
                        ) : (
                          <span className="text-sm font-semibold text-emerald-700">
                            {getInitials(contact.name)}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-gray-900">{contact.name}</p>
                          <span className="text-[10px] text-gray-400">{contact.time}</span>
                        </div>
                        <p className="truncate text-xs text-gray-500">{contact.lastMessage}</p>
                      </div>
                      {contact.unread > 0 && (
                        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-semibold text-white">
                          {contact.unread}
                        </span>
                      )}
                    </button>
                  ))}
              </div>
            </div>

            <div
              className={`flex-1 flex flex-col bg-gradient-to-br from-emerald-50 via-white to-gray-50 ${
                showList ? "hidden md:flex" : "flex"
              }`}
            >
              <div className="flex items-center justify-between border-b border-white/70 bg-white/80 px-4 py-3 backdrop-blur">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowList(true)}
                    className="rounded-full p-1 text-gray-500 transition hover:bg-gray-100 md:hidden"
                    aria-label="Back to chats"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <div className="relative h-10 w-10 shrink-0 rounded-full overflow-hidden bg-emerald-100 flex items-center justify-center">
                    {headerPhoto ? (
                      <>
                        <img
                          src={headerPhoto}
                          alt={headerName}
                          className="absolute inset-0 h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none"
                            const next = e.currentTarget.nextElementSibling as HTMLElement | null
                            if (next) next.classList.remove("hidden")
                          }}
                        />
                        <span className="hidden text-sm font-semibold text-emerald-700 absolute inset-0 flex items-center justify-center">
                          {getInitials(headerName)}
                        </span>
                      </>
                    ) : (
                      <span className="text-sm font-semibold text-emerald-700">
                        {getInitials(headerName || "Chat")}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{headerName}</p>
                    <p className="text-xs text-emerald-600">{headerStatus}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-emerald-600">
                  <Phone className="h-4 w-4" />
                  <Video className="h-4 w-4" />
                </div>
              </div>

              <div ref={messageScrollRef} className="flex-1 overflow-y-auto px-4 py-4">
                <div className="space-y-3">
                  {isLoadingMessages && <p className="text-sm text-gray-400">Loading messages...</p>}
                  {!isLoadingMessages && messageError && (
                    <p className="text-sm text-rose-500">{messageError}</p>
                  )}
                  {!isLoadingMessages && !messageError && activeMessages.length === 0 && (
                    <div className="space-y-2">
                      <p className="text-sm text-gray-400">
                        {activeContact ? "No messages yet." : "Select a chat to start messaging."}
                      </p>
                      {!activeContact && (
                        <p className="text-xs text-gray-500">
                          Chats appear when someone accepts your interest (or you accept theirs).{" "}
                          <Link href="/matches" className="font-medium text-emerald-600 hover:text-emerald-700">
                            Go to Matches
                          </Link>
                        </p>
                      )}
                    </div>
                  )}
                  {!isLoadingMessages &&
                    !messageError &&
                    activeMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.from === "me" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm shadow ${
                            message.from === "me"
                              ? "bg-emerald-600 text-white shadow-emerald-500/30"
                              : "bg-white text-gray-900"
                          }`}
                        >
                          <p>{message.text}</p>
                          {message.time && (
                            <p
                              className={`mt-1 text-[10px] ${
                                message.from === "me" ? "text-emerald-100" : "text-gray-400"
                              }`}
                            >
                              {message.time}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <form
                onSubmit={handleSend}
                className="flex flex-col gap-2 border-t border-white/70 bg-white/90 px-4 py-3 backdrop-blur"
              >
                {sendError && <p className="text-xs text-rose-500">{sendError}</p>}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="Type your message..."
                    disabled={!canSend || isSending}
                    className="flex-1 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:cursor-not-allowed disabled:bg-gray-100"
                  />
                  <button
                    type="submit"
                    disabled={!canSend || !input.trim() || isSending}
                    className="rounded-full bg-emerald-600 p-2 text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
                    aria-label="Send message"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
