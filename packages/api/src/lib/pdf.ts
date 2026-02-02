import PDFDocument from 'pdfkit'
import { Readable } from 'stream'

interface InterviewReport {
  interviewId: string
  targetRole?: string
  targetCompany?: string
  type: string
  difficulty: string
  score?: number
  minutesUsed: number
  completedAt: Date
  feedback?: string
  strengths?: string[]
  improvements?: string[]
  conversation: Array<{
    role: 'ai' | 'user'
    content: string
    timestamp: string
  }>
}

export async function generateInterviewReportPDF(
  report: InterviewReport
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
      })

      const chunks: Buffer[] = []

      doc.on('data', (chunk) => chunks.push(chunk))
      doc.on('end', () => resolve(Buffer.concat(chunks)))
      doc.on('error', reject)

      // Header
      doc
        .fontSize(24)
        .font('Helvetica-Bold')
        .text('Mock Interview Report', { align: 'center' })
        .moveDown(0.5)

      doc
        .fontSize(12)
        .font('Helvetica')
        .text(
          `Generated on ${new Date().toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}`,
          { align: 'center' }
        )
        .moveDown(2)

      // Interview Details Box
      doc
        .fontSize(16)
        .font('Helvetica-Bold')
        .text('Interview Details')
        .moveDown(0.5)

      doc.fontSize(11).font('Helvetica')

      if (report.targetRole) {
        doc.text(`Position: ${report.targetRole}`, { continued: false })
      }
      if (report.targetCompany) {
        doc.text(`Company: ${report.targetCompany}`, { continued: false })
      }

      doc.text(`Type: ${report.type}`, { continued: false })
      doc.text(`Difficulty: ${report.difficulty}`, { continued: false })
      doc.text(`Duration: ${report.minutesUsed} minutes`, { continued: false })
      doc
        .text(
          `Date: ${new Date(report.completedAt).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}`,
          { continued: false }
        )
        .moveDown(2)

      // Score Section (if available)
      if (report.score !== null && report.score !== undefined) {
        doc
          .fontSize(16)
          .font('Helvetica-Bold')
          .text('Overall Score')
          .moveDown(0.5)

        doc
          .fontSize(36)
          .fillColor('#2563eb')
          .text(`${report.score}/100`, { align: 'center' })
          .fillColor('#000000')
          .moveDown(2)
      }

      // Strengths Section
      if (report.strengths && report.strengths.length > 0) {
        doc
          .fontSize(16)
          .font('Helvetica-Bold')
          .text('Key Strengths')
          .moveDown(0.5)

        doc.fontSize(11).font('Helvetica')

        report.strengths.forEach((strength) => {
          doc.text(`• ${strength}`, {
            indent: 20,
            continued: false,
          })
        })

        doc.moveDown(2)
      }

      // Improvements Section
      if (report.improvements && report.improvements.length > 0) {
        doc
          .fontSize(16)
          .font('Helvetica-Bold')
          .text('Areas for Improvement')
          .moveDown(0.5)

        doc.fontSize(11).font('Helvetica')

        report.improvements.forEach((improvement) => {
          doc.text(`• ${improvement}`, {
            indent: 20,
            continued: false,
          })
        })

        doc.moveDown(2)
      }

      // Detailed Feedback
      if (report.feedback) {
        doc
          .fontSize(16)
          .font('Helvetica-Bold')
          .text('Detailed Feedback')
          .moveDown(0.5)

        doc
          .fontSize(11)
          .font('Helvetica')
          .text(report.feedback, {
            align: 'left',
            lineGap: 4,
          })
          .moveDown(2)
      }

      // Conversation Transcript (on new page)
      if (report.conversation && report.conversation.length > 0) {
        doc.addPage()

        doc
          .fontSize(16)
          .font('Helvetica-Bold')
          .text('Interview Transcript')
          .moveDown(1)

        doc.fontSize(10).font('Helvetica')

        report.conversation.forEach((message, index) => {
          // Check if we need a new page
          if (doc.y > 700) {
            doc.addPage()
          }

          const speaker =
            message.role === 'ai' ? 'AI Interviewer' : 'Candidate'
          const time = new Date(message.timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          })

          doc
            .font('Helvetica-Bold')
            .text(`${speaker} (${time}):`, { continued: false })

          doc
            .font('Helvetica')
            .text(message.content, {
              indent: 20,
              continued: false,
            })
            .moveDown(0.5)
        })
      }

      // Footer on last page
      doc
        .fontSize(8)
        .font('Helvetica')
        .text(
          'This report is confidential and intended for personal use only.',
          50,
          doc.page.height - 30,
          { align: 'center' }
        )

      doc.end()
    } catch (error) {
      reject(error)
    }
  })
}

// Helper to convert Buffer to stream (useful for uploading to cloud storage)
export function bufferToStream(buffer: Buffer): Readable {
  const stream = new Readable()
  stream.push(buffer)
  stream.push(null)
  return stream
}
