"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Heart, Menu, X, Bell, MessageCircle, Eye, UserPlus, Gift, Crown, Star, CheckCircle } from 'lucide-react'
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/app/Context/AuthContext"
import { useRouter } from "next/navigation"
import Image from "next/image"

interface Notification {
  check?: boolean
  notification_id: number
  type: string
  notify_by: number
  info_id?: number | string | null
  route?: string | null
  photo: string
  message: string
  time: string
  read_at: string
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loadingNotifications, setLoadingNotifications] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMorePages, setHasMorePages] = useState(false)
  const [apiUnreachable, setApiUnreachable] = useState(false)
  const [chatUnreadCount, setChatUnreadCount] = useState(0)

  // ✅ auth context
  const { user, logout: authLogout } = useAuth()
  const router = useRouter()

  // Get notification icon based on type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "profile_viewed":
        return <Eye className="w-4 h-4 text-blue-500" />
      case "express_interest":
        return <Heart className="w-4 h-4 text-rose-500" />
      case "accept_interest":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "reject_interest":
        return <X className="w-4 h-4 text-red-500" />
      case "message":
      case "new_message":
      case "chat_message":
        return <MessageCircle className="w-4 h-4 text-purple-500" />
      case "profile_picture_view":
      case "accept_profile_picture_view_request":
      case "reject_profile_image_view_request":
        return <Eye className="w-4 h-4 text-amber-500" />
      case "gallery_image_view":
      case "accept_gallery_image_view_request":
      case "reject_gallery_image_view_request":
        return <Star className="w-4 h-4 text-amber-500" />
      case "package_purchase":
        return <Crown className="w-4 h-4 text-amber-500" />
      default:
        return <Bell className="w-4 h-4 text-gray-500" />
    }
  }

  // Mark notification as read on backend and remove from list
  const markNotificationReadAndRemove = (notification: Notification) => {
    const id = notification.notification_id
    setNotifications((prev) => prev.filter((n) => n.notification_id !== id))
    const token = localStorage.getItem("token")
    if (token)
      fetch(`/api/member/notification/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
  }

  // Handle notification click — route each type to the correct page/section; mark as read and remove from list
  const handleNotificationClick = (notification: Notification) => {
    markNotificationReadAndRemove(notification)
    setShowNotifications(false)
    const notifyBy = notification.notify_by
    const infoId = notification.info_id != null ? String(notification.info_id) : ""

    switch (notification.type) {
      case "profile_viewed":
        router.push(`/profile?id=${notifyBy}`)
        break
      case "express_interest":
      case "accept_interest":
      case "reject_interest":
        router.push("/my-account?tab=activity")
        break
      case "message":
      case "new_message":
      case "chat_message":
        if (infoId) router.push(`/messages?thread=${infoId}`)
        else router.push("/messages")
        break
      case "profile_picture_view":
      case "accept_profile_picture_view_request":
      case "reject_profile_image_view_request":
        if (notifyBy) router.push(`/profile?id=${notifyBy}`)
        else router.push("/my-account")
        break
      case "gallery_image_view":
      case "accept_gallery_image_view_request":
      case "reject_gallery_image_view_request":
        if (notifyBy) router.push(`/profile?id=${notifyBy}`)
        else router.push("/my-account")
        break
      case "package_purchase":
        router.push("/my-account?tab=subscription")
        break
      case "member_registration":
        router.push("/my-account")
        break
      default:
        router.push("/my-account")
    }
  }

  // Fetch notifications from API
  const fetchNotifications = async (page: number = 1) => {
    try {
      setLoadingNotifications(true)
      const token = localStorage.getItem("token")
      
      if (!token) {
        setNotifications([])
        return
      }

      const response = await fetch(`/api/member/notifications?page=${page}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.status === 502) {
        setApiUnreachable(true)
        setNotifications([])
        return
      }
      if (response.ok) {
        const text = await response.text()
        let data: { result?: boolean; data?: Notification[]; meta?: { current_page?: number; last_page?: number } } = {}
        try {
          data = text ? JSON.parse(text) : {}
        } catch {
          setNotifications([])
          return
        }
        if (data.result && data.data && Array.isArray(data.data)) {
          setNotifications(data.data)
          if (data.meta && data.meta.current_page != null && data.meta.last_page != null && data.meta.current_page < data.meta.last_page) {
            setHasMorePages(true)
          } else {
            setHasMorePages(false)
          }
        } else {
          setNotifications([])
        }
      } else {
        setNotifications([])
      }
    } catch (error) {
      setApiUnreachable(true)
      setNotifications([])
    } finally {
      setLoadingNotifications(false)
    }
  }

  // Fetch notifications when user is logged in
  useEffect(() => {
    if (user) {
      fetchNotifications(currentPage)
    } else {
      setNotifications([])
    }
  }, [user, currentPage])

  // Refresh notifications when dropdown opens
  useEffect(() => {
    if (showNotifications && user) {
      fetchNotifications(1)
    }
  }, [showNotifications, user])

  // Fetch chat list to show unread count on Messages link
  const fetchChatUnreadCount = () => {
    const token = localStorage.getItem("token")
    if (!token) {
      setChatUnreadCount(0)
      return
    }
    fetch("/api/proxy/member/chat-list", {
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        const list = Array.isArray(data?.data) ? data.data : []
        const total = list.reduce((s: number, item: { unseen_message_count?: number }) => s + (item.unseen_message_count ?? 0), 0)
        setChatUnreadCount(total)
      })
      .catch(() => setChatUnreadCount(0))
  }
  useEffect(() => {
    if (user) fetchChatUnreadCount()
    else setChatUnreadCount(0)
  }, [user])
  useEffect(() => {
    const onFocus = () => { if (user) fetchChatUnreadCount() }
    window.addEventListener("focus", onFocus)
    return () => window.removeEventListener("focus", onFocus)
  }, [user])
  useEffect(() => {
    const onVisibility = () => { if (document.visibilityState === "visible" && user) fetchChatUnreadCount() }
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [user])

  const logout = () => {
    // ✅ Use AuthContext logout function (this will clear localStorage and update state)
    authLogout()
    
    // Redirect to homepage
    router.push("/")
  }

  // Calculate unread count based on API data
  const unreadCount = notifications.filter(n => n.read_at === "New").length

  return (
    <>
      {apiUnreachable && (
        <div className="fixed top-0 left-0 right-0 z-[60] bg-amber-500 text-white text-center py-2 px-4 text-sm font-medium">
          API server is not running. Open a terminal, run: <code className="bg-white/20 px-1.5 rounded ml-1">cd admin</code> then <code className="bg-white/20 px-1.5 rounded">php artisan serve</code> (or double‑click <code className="bg-white/20 px-1.5 rounded">admin\start-server.bat</code>).
        </div>
      )}
      <nav className={`fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm ${apiUnreachable ? "mt-10" : ""}`}>
      <div className="container mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <img width={250} src="https://i.ibb.co/1YzqyNQv/Screenshot-2025-08-06-173634-removebg-preview.png" alt="logo" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-gray-700 hover:text-rose-500 font-medium transition-colors">Home</Link>
            <Link href="/about" className="text-gray-700 hover:text-rose-500 font-medium transition-colors">About</Link>
            <Link href="/matches" className="text-gray-700 hover:text-rose-500 font-medium transition-colors">Matches</Link>
            <Link href="/success-stories" className="text-gray-700 hover:text-rose-500 font-medium transition-colors">Success Stories</Link>
            <Link href="/help" className="text-gray-700 hover:text-rose-500 font-medium transition-colors">Help</Link>
            <Link href="/contact" className="text-gray-700 hover:text-rose-500 font-medium transition-colors">Contact Us</Link>

            {/* Notification Bell */}
            {user && ( // ✅ notifications only for logged-in user
              <div className="relative">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="relative"
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  <Bell className="w-5 h-5 text-gray-700" />
                  {unreadCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 bg-rose-500 text-white text-xs w-5 h-5 rounded-full p-0 flex items-center justify-center">
                      {unreadCount}
                    </Badge>
                  )}
                </Button>

                {showNotifications && (
                  <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">Notifications</h3>
                      {unreadCount > 0 && (
                        <Badge className="bg-rose-500 text-white">{unreadCount} new</Badge>
                      )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {loadingNotifications ? (
                        <div className="p-8 text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500 mx-auto mb-2"></div>
                          <p className="text-sm text-gray-500">Loading notifications...</p>
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                          <p className="text-sm text-gray-500">No notifications yet</p>
                        </div>
                      ) : (
                        <>
                          {notifications.map((notification) => {
                            const isUnread = notification.read_at === "New"
                            return (
                              <div
                                key={notification.notification_id}
                                onClick={() => handleNotificationClick(notification)}
                                className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                                  isUnread ? 'bg-blue-50' : ''
                                }`}
                              >
                                <div className="flex items-start gap-3">
                                  <div className="flex-shrink-0 mt-1">
                                    {notification.photo ? (
                                      <Image
                                        src={notification.photo}
                                        alt="Profile"
                                        width={40}
                                        height={40}
                                        className="rounded-full object-cover w-10 h-10"
                                      />
                                    ) : (
                                      getNotificationIcon(notification.type)
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-sm ${isUnread ? 'font-medium text-gray-900' : 'text-gray-700'}`}>
                                      {notification.message}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                                  </div>
                                  {isUnread && (
                                    <div className="w-2 h-2 bg-rose-500 rounded-full flex-shrink-0 mt-2"></div>
                                  )}
                                </div>
                              </div>
                            )
                          })}
                          {hasMorePages && (
                            <div className="p-4 border-t border-gray-200 text-center">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setCurrentPage(prev => prev + 1)
                                  fetchNotifications(currentPage + 1)
                                }}
                                className="w-full"
                              >
                                Load More
                              </Button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <Button asChild variant="ghost" className="text-gray-700 hover:text-rose-500">
                  <Link href="/messages">Messages</Link>
                </Button>
                <Button asChild variant="ghost" className="text-gray-700 hover:text-rose-500">
                  <Link href="/my-account">My Account</Link>
                </Button>
                <Button onClick={logout} variant="outline" className="text-gray-700 hover:text-rose-500">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" className="text-gray-700 hover:text-rose-500">
                  <Link href="/login">Sign In</Link>
                </Button>
                <Button asChild className="bg-rose-500 hover:bg-rose-600 text-white">
                  <Link href="/register">Register Free</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-gray-700 hover:text-rose-500"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="flex flex-col space-y-4">
              <Link href="/" className="text-gray-700 hover:text-rose-500 font-medium transition-colors" onClick={() => setIsMenuOpen(false)}>Home</Link>
              <Link href="/about" className="text-gray-700 hover:text-rose-500 font-medium transition-colors" onClick={() => setIsMenuOpen(false)}>About</Link>
              <Link href="/matches" className="text-gray-700 hover:text-rose-500 font-medium transition-colors" onClick={() => setIsMenuOpen(false)}>Matches</Link>
              <Link href="/success-stories" className="text-gray-700 hover:text-rose-500 font-medium transition-colors" onClick={() => setIsMenuOpen(false)}>Success Stories</Link>
              <Link href="/help" className="text-gray-700 hover:text-rose-500 font-medium transition-colors" onClick={() => setIsMenuOpen(false)}>Help</Link>
              <Link href="/contact" className="text-gray-700 hover:text-rose-500 font-medium transition-colors" onClick={() => setIsMenuOpen(false)}>Contact Us</Link>

              {/* Mobile Notifications */}
              {user && (
                <div className="pt-4 border-t border-gray-200">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start relative"
                    onClick={() => {
                      setShowNotifications(!showNotifications)
                      setIsMenuOpen(false)
                    }}
                  >
                    <Bell className="w-5 h-5 text-gray-700 mr-2" />
                    <span className="text-gray-700">Notifications</span>
                    {unreadCount > 0 && (
                      <Badge className="ml-auto bg-rose-500 text-white text-xs w-5 h-5 rounded-full p-0 flex items-center justify-center">
                        {unreadCount}
                      </Badge>
                    )}
                  </Button>
                </div>
              )}

              <div className="flex flex-col gap-3 pt-4 border-t border-gray-200">
                {user ? (
                  <>
                    <Button asChild variant="outline" className="w-full bg-transparent relative">
                      <Link href="/messages" onClick={() => setIsMenuOpen(false)} className="flex items-center justify-between w-full">
                        Messages
                        {chatUnreadCount > 0 && (
                          <Badge className="rounded-full bg-rose-500 text-white text-xs">
                            {chatUnreadCount > 99 ? "99+" : chatUnreadCount}
                          </Badge>
                        )}
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full bg-transparent">
                      <Link href="/my-account" onClick={() => setIsMenuOpen(false)}>My Account</Link>
                    </Button>
                    <Button onClick={logout} variant="outline" className="w-full text-gray-700 hover:text-rose-500">
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="outline" className="w-full bg-transparent">
                      <Link href="/login" onClick={() => setIsMenuOpen(false)}>Sign In</Link>
                    </Button>
                    <Button asChild style={{ background: "#800000", color: "#fff" }}>
  <Link href="/register" onClick={() => setIsMenuOpen(false)}>
    Register Free
  </Link>
</Button>

                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {showNotifications && (
        <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
      )}
    </nav>
    </>
  )
}
