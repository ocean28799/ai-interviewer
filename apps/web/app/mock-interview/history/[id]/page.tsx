'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { trpc } from '../../../lib/trpc'
import SimpleLayout from '../../../components/SimpleLayout'

export default function InterviewDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const interviewId = params.id as string

  const { data: interview, isLoading } =
    trpc.user.getInterviewDetails.useQuery({
      interviewId,
    })

  if (isLoading) {
    return (
      <SimpleLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full" />
        </div>
      </SimpleLayout>
    )
  }

  if (!interview) {
    return (
      <SimpleLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Interview Not Found
            </h1>
            <button
              onClick={() => router.back()}
              className="text-blue-600 hover:underline"
            >
              Go Back
            </button>
          </div>
        </div>
      </SimpleLayout>
    )
  }

  const conversation = interview.conversation as Array<{
    role: 'ai' | 'user'
    content: string
    timestamp: string
  }>

  const strengths = (interview.strengths as string[]) || []
  const improvements = (interview.improvements as string[]) || []

  return (
    <SimpleLayout>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:underline mb-4 flex items-center gap-2"
          >
            ← Back to History
          </button>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                {interview.targetRole || 'Interview Session'}
              </h1>
              {interview.targetCompany && (
                <p className="text-xl text-gray-600">
                  at {interview.targetCompany}
                </p>
              )}
              <div className="flex gap-4 text-sm text-gray-600 mt-2">
                <span>
                  📅{' '}
                  {new Date(interview.createdAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
                <span>⏱️ {interview.minutesUsed} minutes</span>
                <span className="capitalize">
                  {interview.type.toLowerCase().replace('_', ' ')}
                </span>
              </div>
            </div>
            <Link
              href="/mock-interview"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Start New Interview
            </Link>
          </div>
        </div>

        {/* Score Card */}
        {interview.score !== null && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">
                  Overall Score
                </h2>
                <p className="text-gray-600">
                  Your performance in this interview
                </p>
              </div>
              <div className="text-center">
                <div className="text-6xl font-bold text-blue-600">
                  {interview.score}
                </div>
                <div className="text-gray-600">out of 100</div>
              </div>
            </div>
          </div>
        )}

        {/* Strengths & Improvements */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {strengths.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-green-600 mb-4">
                💪 Strengths
              </h2>
              <ul className="space-y-3">
                {strengths.map((strength, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="text-green-500 font-bold">✓</span>
                    <span className="text-gray-700">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {improvements.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-orange-600 mb-4">
                📈 Areas to Improve
              </h2>
              <ul className="space-y-3">
                {improvements.map((improvement, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="text-orange-500 font-bold">→</span>
                    <span className="text-gray-700">{improvement}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Feedback */}
        {interview.feedback && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              📝 Detailed Feedback
            </h2>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {interview.feedback}
            </p>
          </div>
        )}

        {/* Report Download */}
        {interview.reportUrl && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  Interview Report
                </h3>
                <p className="text-gray-600">
                  Download your comprehensive interview report as PDF
                </p>
              </div>
              <a
                href={interview.reportUrl}
                download
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Download PDF
              </a>
            </div>
          </div>
        )}

        {/* Conversation Transcript */}
        {conversation && conversation.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              💬 Conversation Transcript
            </h2>
            <div className="space-y-4">
              {conversation.map((message, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg ${
                    message.role === 'ai'
                      ? 'bg-blue-50 border-l-4 border-blue-500'
                      : 'bg-gray-50 border-l-4 border-gray-500'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold text-gray-900">
                      {message.role === 'ai' ? '🤖 AI Interviewer' : '👤 You'}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {message.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      </div>
    </SimpleLayout>
  )
}
