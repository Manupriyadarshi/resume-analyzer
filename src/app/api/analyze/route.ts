import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export const maxDuration = 60

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

async function extractTextFromFile(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  if (file.name.endsWith('.pdf')) {
    // @ts-expect-error pdf-parse has no type declarations
    const pdfParse = (await import('pdf-parse')).default
    const data = await pdfParse(buffer)
    return data.text
  } else if (file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
    const mammoth = await import('mammoth')
    const result = await mammoth.extractRawText({ buffer })
    return result.value
  } else if (file.type === 'text/plain') {
    return buffer.toString('utf-8')
  }

  throw new Error('Unsupported file type. Please upload a PDF or DOCX file.')
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const resumeFile = formData.get('resume') as File | null
    const jobDescription = formData.get('jobDescription') as string | null

    if (!resumeFile) {
      return NextResponse.json({ error: 'No resume file provided' }, { status: 400 })
    }

    const resumeText = await extractTextFromFile(resumeFile)

    if (!resumeText || resumeText.trim().length < 50) {
      return NextResponse.json({ error: 'Could not extract text from resume. Please check your file.' }, { status: 400 })
    }

    const jdSection = jobDescription && jobDescription.trim().length > 10
      ? `\n\n<job_description>\n${jobDescription.trim()}\n</job_description>`
      : ''

    const hasJD = jobDescription && jobDescription.trim().length > 10

    const prompt = `You are an expert resume coach and hiring manager with 15+ years of experience across all industries. Analyze the resume below and provide a comprehensive, honest, and actionable assessment.
${jdSection}

<resume>
${resumeText}
</resume>

Provide your analysis in the following exact JSON format (respond with ONLY valid JSON, no markdown, no explanation):

{
  "overallScore": <number 0-100>,
  "scoreBreakdown": {
    "impact": <number 0-100>,
    "clarity": <number 0-100>,
    "relevance": <number 0-100>,
    "formatting": <number 0-100>,
    "keywords": <number 0-100>
  },
  "scoreLabels": {
    "impact": "Impact & Achievements",
    "clarity": "Clarity & Readability",
    "relevance": "${hasJD ? 'JD Alignment' : 'Market Relevance'}",
    "formatting": "Structure & Formatting",
    "keywords": "Keywords & ATS"
  },
  "summary": "<2-3 sentence honest overall assessment>",
  "strengths": [
    "<specific strength 1>",
    "<specific strength 2>",
    "<specific strength 3>"
  ],
  "criticalIssues": [
    {
      "issue": "<problem title>",
      "explanation": "<why this hurts the candidate>",
      "fix": "<specific actionable fix>"
    }
  ],
  "rewrites": [
    {
      "original": "<exact bullet or sentence from resume>",
      "rewritten": "<improved version using strong action verbs and quantified results>",
      "why": "<brief explanation of what changed>"
    },
    {
      "original": "<another bullet from resume>",
      "rewritten": "<improved version>",
      "why": "<explanation>"
    },
    {
      "original": "<another bullet from resume>",
      "rewritten": "<improved version>",
      "why": "<explanation>"
    }
  ],
  ${hasJD ? `"jdMatch": {
    "matchScore": <number 0-100>,
    "matchedKeywords": ["<keyword1>", "<keyword2>", "<keyword3>", "<keyword4>", "<keyword5>"],
    "missingKeywords": ["<missing1>", "<missing2>", "<missing3>", "<missing4>"],
    "tailoringTips": ["<specific tip to better match this JD>", "<another tip>", "<another tip>"]
  },` : ''}
  "quickWins": [
    "<one small change that would immediately improve this resume>",
    "<another quick win>",
    "<another quick win>"
  ]
}`

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    })

    const responseText = message.content[0].type === 'text' ? message.content[0].text : ''

    let analysis
    try {
      const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      analysis = JSON.parse(cleaned)
    } catch {
      return NextResponse.json({ error: 'Failed to parse AI response. Please try again.' }, { status: 500 })
    }

    return NextResponse.json({ success: true, analysis })
  } catch (error: unknown) {
    console.error('Analysis error:', error)
    const message = error instanceof Error ? error.message : 'Something went wrong. Please try again.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
