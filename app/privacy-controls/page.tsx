"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Eye, EyeOff, Shield, Lock, Users, Phone, Mail, Calendar, Camera } from 'lucide-react'
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"

export default function PrivacyControlsPage() {
  const [settings, setSettings] = useState({
    profileVisibility: "all",
    photoVisibility: "premium",
    contactVisibility: "premium",
    dobVisibility: "hidden",
    phoneVisibility: "hidden",
    emailVisibility: "premium",
    lastSeenVisibility: true,
    profileViewNotifications: true,
    messageNotifications: true,
    interestNotifications: true,
    searchVisibility: true,
    profileHighlight: false,
  })

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const visibilityOptions = [
    { value: "all", label: "All Members", description: "Visible to all registered members" },
    { value: "premium", label: "Premium Members Only", description: "Only premium members can see" },
    { value: "verified", label: "Verified Members Only", description: "Only verified members can see" },
    { value: "hidden", label: "Hidden", description: "Not visible to anyone" },
  ]

  const privacyCategories = [
    {
      title: "Profile Visibility",
      description: "Control who can see your profile and personal information",
      icon: <Users className="w-6 h-6 text-blue-500" />,
      settings: [
        {
          key: "profileVisibility",
          label: "Profile Visibility",
          description: "Who can view your complete profile",
          type: "select",
          options: visibilityOptions.filter(opt => opt.value !== "hidden"),
        },
        {
          key: "searchVisibility",
          label: "Appear in Search Results",
          description: "Allow your profile to appear in member searches",
          type: "switch",
        },
        {
          key: "profileHighlight",
          label: "Profile Highlighting",
          description: "Highlight your profile to get more visibility",
          type: "switch",
        },
      ],
    },
    {
      title: "Photo Privacy",
      description: "Manage who can see your photos",
      icon: <Camera className="w-6 h-6 text-purple-500" />,
      settings: [
        {
          key: "photoVisibility",
          label: "Photo Visibility",
          description: "Control who can view your photos",
          type: "select",
          options: visibilityOptions,
        },
      ],
    },
    {
      title: "Contact Information",
      description: "Control access to your contact details",
      icon: <Phone className="w-6 h-6 text-green-500" />,
      settings: [
        {
          key: "contactVisibility",
          label: "Contact Details Visibility",
          description: "Who can see your contact information",
          type: "select",
          options: visibilityOptions,
        },
        {
          key: "phoneVisibility",
          label: "Phone Number",
          description: "Control who can see your phone number",
          type: "select",
          options: visibilityOptions,
        },
        {
          key: "emailVisibility",
          label: "Email Address",
          description: "Control who can see your email address",
          type: "select",
          options: visibilityOptions,
        },
      ],
    },
    {
      title: "Personal Information",
      description: "Manage visibility of personal details",
      icon: <Calendar className="w-6 h-6 text-orange-500" />,
      settings: [
        {
          key: "dobVisibility",
          label: "Date of Birth",
          description: "Control who can see your exact date of birth",
          type: "select",
          options: visibilityOptions,
        },
        {
          key: "lastSeenVisibility",
          label: "Last Seen Status",
          description: "Show when you were last active on the platform",
          type: "switch",
        },
      ],
    },
    {
      title: "Notifications",
      description: "Control what notifications you receive",
      icon: <Mail className="w-6 h-6 text-rose-500" />,
      settings: [
        {
          key: "profileViewNotifications",
          label: "Profile View Notifications",
          description: "Get notified when someone views your profile",
          type: "switch",
        },
        {
          key: "messageNotifications",
          label: "Message Notifications",
          description: "Receive notifications for new messages",
          type: "switch",
        },
        {
          key: "interestNotifications",
          label: "Interest Notifications",
          description: "Get notified when someone sends you interest",
          type: "switch",
        },
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 md:px-6 bg-gradient-to-r from-purple-500 to-blue-500">
        <div className="container mx-auto max-w-4xl text-center">
          <Badge className="bg-white/20 text-white hover:bg-white/30 mb-4">Privacy Controls</Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">Manage Your Privacy Settings</h1>
          <p className="text-xl text-purple-100 mb-8">
            Take control of your privacy and decide who can see your information. Your safety and privacy are our top
            priorities.
          </p>
          <div className="flex items-center justify-center gap-2 text-white">
            <Shield className="w-5 h-5" />
            <span className="text-sm">All changes are saved automatically</span>
          </div>
        </div>
      </section>

      {/* Privacy Settings */}
      <section className="py-20 px-4 md:px-6">
        <div className="container mx-auto max-w-4xl">
          <div className="space-y-8">
            {privacyCategories.map((category, categoryIndex) => (
              <Card key={categoryIndex} className="shadow-lg border-0">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-50 rounded-lg">{category.icon}</div>
                    <div>
                      <CardTitle className="text-xl">{category.title}</CardTitle>
                      <CardDescription className="text-gray-600">{category.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {category.settings.map((setting, settingIndex) => (
                    <div key={settingIndex} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-gray-900">{setting.label}</h4>
                          {settings[setting.key as keyof typeof settings] === "hidden" && (
                            <EyeOff className="w-4 h-4 text-gray-400" />
                          )}
                          {settings[setting.key as keyof typeof settings] !== "hidden" &&
                            setting.type === "select" && <Eye className="w-4 h-4 text-green-500" />}
                        </div>
                        <p className="text-sm text-gray-600">{setting.description}</p>
                      </div>
                      <div className="ml-4">
                        {setting.type === "switch" ? (
                          <Switch
                            checked={settings[setting.key as keyof typeof settings] as boolean}
                            onCheckedChange={(checked) => handleSettingChange(setting.key, checked)}
                          />
                        ) : (
                          <Select
                            value={settings[setting.key as keyof typeof settings] as string}
                            onValueChange={(value) => handleSettingChange(setting.key, value)}
                          >
                            <SelectTrigger className="w-48">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {setting.options?.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  <div>
                                    <div className="font-medium">{option.label}</div>
                                    <div className="text-xs text-gray-500">{option.description}</div>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Privacy Tips */}
          <Card className="mt-12 bg-blue-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Lock className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">Privacy Tips</h3>
                  <ul className="space-y-2 text-blue-800 text-sm">
                    <li>• Keep your contact details private until you're comfortable sharing them</li>
                    <li>• Use our messaging system for initial conversations</li>
                    <li>• Report any suspicious or inappropriate behavior immediately</li>
                    <li>• Regularly review and update your privacy settings</li>
                    <li>• Only share personal information with verified members</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="text-center mt-8">
            <Button size="lg" className="bg-purple-500 hover:bg-purple-600 px-8 py-3">
              Save All Settings
            </Button>
            <p className="text-sm text-gray-600 mt-2">Changes are automatically saved as you make them</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
