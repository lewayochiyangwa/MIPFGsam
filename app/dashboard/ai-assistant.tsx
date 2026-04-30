"use client"

import React, { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Send,
  Sparkles,
  MessageSquare,
  Zap,
  Brain,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
} from "lucide-react"
import { SiteHeader } from "@/components/site-header"

interface Message {
  id: string
  type: "user" | "assistant"
  content: string
  timestamp: Date
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [selectedModel, setSelectedModel] = useState("gpt-4")
  const scrollRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    // Simulate AI response (replace with actual API call)
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: `This is a sample response from the ${selectedModel} model. In a production environment, this would be connected to your actual AI API. The response would appear here with full formatting support.`,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMessage])
      setIsLoading(false)
    }, 1500)
  }

  const handleCopyMessage = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  const suggestedPrompts = [
    {
      icon: <Brain className="w-5 h-5" />,
      title: "Analyze Data",
      description: "Get insights from your financial data",
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: "Generate Report",
      description: "Create comprehensive reports automatically",
    },
    {
      icon: <MessageSquare className="w-5 h-5" />,
      title: "Ask Questions",
      description: "Get answers to complex financial questions",
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: "Smart Suggestions",
      description: "Receive AI-powered recommendations",
    },
  ]

  return (
    <div>
        <SiteHeader />
         <div className="flex h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
    
      {/* Sidebar */}
      <div className="w-64 border-r border-slate-700 bg-slate-800/50 backdrop-blur-md flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white">GSAM AI</h1>
              <p className="text-xs text-slate-400">Assistant</p>
            </div>
          </div>
        </div>

        {/* Model Selection */}
        <div className="p-4 border-b border-slate-700">
          <p className="text-xs font-semibold text-slate-300 mb-3 uppercase tracking-wider">
            Model
          </p>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="w-full bg-slate-700/50 border border-slate-600 text-white text-sm rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="gpt-4">GPT-4 (Advanced)</option>
            <option value="gpt-3.5">GPT-3.5 (Fast)</option>
            <option value="claude">Claude (Analytical)</option>
          </select>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4">
          <p className="text-xs font-semibold text-slate-300 mb-3 uppercase tracking-wider">
            Recent
          </p>
          <div className="space-y-2">
            {messages.slice(-5).map((msg) => (
              msg.type === "user" && (
                <button
                  key={msg.id}
                  className="w-full text-left p-3 rounded-lg hover:bg-slate-700/50 transition-colors group"
                >
                  <p className="text-sm text-slate-300 truncate group-hover:text-white">
                    {msg.content}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {msg.timestamp.toLocaleTimeString()}
                  </p>
                </button>
              )
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700">
          <Button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium">
            <RefreshCw className="w-4 h-4 mr-2" />
            Clear History
          </Button>
        </div>
      </div>

     {/* Main Chat Area */}
       <div className="flex-1 flex flex-col bg-white">
        {/* Header */}
        <div className="border-b border-gray-200 bg-white px-8 py-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-blue-500" />
                AI Assistant
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Powered by {selectedModel.toUpperCase()} • Premium Model
              </p>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm text-green-700">Online</span>
              </div>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 p-8 bg-gradient-to-b from-white to-gray-50">
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center py-20">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl mb-6">
                  <Sparkles className="w-12 h-12 text-blue-500" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Welcome to GSAM AI
                </h3>
                <p className="text-gray-600 text-center mb-8 max-w-md">
                  Start a conversation to get intelligent insights, analysis, and
                  recommendations powered by advanced AI.
                </p>

                {/* Suggested Prompts */}
                <div className="grid grid-cols-2 gap-4 w-full max-w-2xl">
                  {suggestedPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => setInput(prompt.title)}
                      className="p-4 text-left rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all group shadow-sm hover:shadow-md"
                    >
                      <div className="text-blue-500 mb-2 group-hover:scale-110 transition-transform">
                        {prompt.icon}
                      </div>
                      <p className="font-medium text-gray-900 text-sm">
                        {prompt.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {prompt.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-4 ${
                      message.type === "user" ? "flex-row-reverse" : ""
                    }`}
                  >
                    {/* Avatar */}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        message.type === "user"
                          ? "bg-gradient-to-br from-blue-500 to-blue-600"
                          : "bg-gradient-to-br from-green-500 to-emerald-500"
                      }`}
                    >
                      {message.type === "user" ? (
                        <span className="text-white font-bold text-sm">U</span>
                      ) : (
                        <Sparkles className="w-4 h-4 text-white" />
                      )}
                    </div>

                    {/* Message */}
                    <div
                      className={`flex-1 max-w-2xl ${
                        message.type === "user" ? "flex-row-reverse" : ""
                      }`}
                    >
                      <div
                        className={`rounded-lg px-4 py-3 ${
                          message.type === "user"
                            ? "bg-blue-500 text-white rounded-br-none shadow-md"
                            : "bg-gray-100 text-gray-900 rounded-bl-none border border-gray-200 shadow-sm"
                        }`}
                      >
                        <p className="text-sm leading-relaxed">
                          {message.content}
                        </p>
                      </div>

                      {/* Message Actions */}
                      {message.type === "assistant" && (
                        <div className="flex gap-2 mt-2 ml-2">
                          <button
                            onClick={() => handleCopyMessage(message.content)}
                            className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-900"
                            title="Copy"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-green-600"
                            title="Like"
                          >
                            <ThumbsUp className="w-4 h-4" />
                          </button>
                          <button
                            className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-red-600"
                            title="Dislike"
                          >
                            <ThumbsDown className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-4 h-4 text-white animate-spin" />
                    </div>
                    <div className="flex-1 max-w-2xl">
                      <div className="rounded-lg px-4 py-3 bg-gray-100 border border-gray-200 shadow-sm">
                        <div className="flex gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                          <div
                            className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                            style={{ animationDelay: "0.1s" }}
                          />
                          <div
                            className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                            style={{ animationDelay: "0.2s" }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={scrollRef} />
              </>
            )}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="border-t border-gray-200 bg-white p-8 shadow-lg">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSendMessage} className="flex gap-3">
              <div className="flex-1 relative">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything... (e.g., 'Analyze my portfolio', 'Generate a report')"
                  disabled={isLoading}
                  className="w-full bg-white border border-gray-300 text-gray-900 placeholder-gray-400 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 shadow-sm"
                />
              </div>
              <Button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-6 rounded-lg disabled:opacity-50 shadow-md hover:shadow-lg transition-all"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
            <p className="text-xs text-gray-500 mt-3 text-center">
              Press Enter to send • Model: {selectedModel.toUpperCase()}
            </p>
          </div>
        </div>
      </div>
    </div>
    </div>
   
  )
}
