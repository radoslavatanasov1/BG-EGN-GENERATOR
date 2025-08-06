import { NextRequest, NextResponse } from 'next/server'
import { egnGenerate } from '@/lib/egn'

// Simple rate limiting (in production, use Redis or database)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()
const RATE_LIMIT_MAX = 10
const RATE_LIMIT_WINDOW = 24 * 60 * 60 * 1000 // 24 hours

function getRateLimitKey(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0] : req.ip || 'unknown'
  return `rate_limit:${ip}`
}

function checkRateLimit(req: NextRequest): { allowed: boolean; remaining: number; resetTime: number } {
  const key = getRateLimitKey(req)
  const now = Date.now()
  
  const current = rateLimitStore.get(key)
  
  if (!current || now > current.resetTime) {
    rateLimitStore.set(key, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW
    })
    
    return {
      allowed: true,
      remaining: RATE_LIMIT_MAX - 1,
      resetTime: now + RATE_LIMIT_WINDOW
    }
  }
  
  if (current.count >= RATE_LIMIT_MAX) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: current.resetTime
    }
  }
  
  current.count++
  rateLimitStore.set(key, current)
  
  return {
    allowed: true,
    remaining: RATE_LIMIT_MAX - current.count,
    resetTime: current.resetTime
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check rate limit
    const rateLimit = checkRateLimit(request)
    
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          message: 'You have exceeded the daily limit of 10 requests. Please try again tomorrow.',
          resetTime: new Date(rateLimit.resetTime).toISOString()
        },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { day = 0, month = 0, year = 0, sex = 0, region = 0, count = 5 } = body

    // Validate inputs
    if (count < 1 || count > 99) {
      return NextResponse.json(
        { error: 'Invalid count. Must be between 1 and 99.' },
        { status: 400 }
      )
    }

    if (day < 0 || day > 31) {
      return NextResponse.json(
        { error: 'Invalid day. Must be between 0 and 31.' },
        { status: 400 }
      )
    }

    if (month < 0 || month > 12) {
      return NextResponse.json(
        { error: 'Invalid month. Must be between 0 and 12.' },
        { status: 400 }
      )
    }

    if (year !== 0 && (year < 1800 || year > 2099)) {
      return NextResponse.json(
        { error: 'Invalid year. Must be between 1800 and 2099, or 0 for random.' },
        { status: 400 }
      )
    }

    if (sex < 0 || sex > 2) {
      return NextResponse.json(
        { error: 'Invalid sex. Must be 0 (random), 1 (female), or 2 (male).' },
        { status: 400 }
      )
    }

    // Generate EGNs
    const egns: string[] = []
    const usedEgns = new Set<string>()
    
    let attempts = 0
    const maxAttempts = count * 10 // Prevent infinite loops
    
    while (egns.length < count && attempts < maxAttempts) {
      const egn = egnGenerate(day, month, year, sex, region === 0 ? false : region)
      
      if (egn && !usedEgns.has(egn)) {
        egns.push(egn)
        usedEgns.add(egn)
      }
      
      attempts++
    }

    // Add rate limit headers
    const response = NextResponse.json({
      egns,
      count: egns.length,
      rateLimit: {
        remaining: rateLimit.remaining,
        resetTime: new Date(rateLimit.resetTime).toISOString()
      }
    })

    response.headers.set('X-RateLimit-Limit', RATE_LIMIT_MAX.toString())
    response.headers.set('X-RateLimit-Remaining', rateLimit.remaining.toString())
    response.headers.set('X-RateLimit-Reset', new Date(rateLimit.resetTime).toISOString())

    return response

  } catch (error) {
    console.error('Error generating EGNs:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Clean up old rate limit entries periodically
setInterval(() => {
  const now = Date.now()
  const entries = Array.from(rateLimitStore.entries())
  for (const [key, value] of entries) {
    if (now > value.resetTime) {
      rateLimitStore.delete(key)
    }
  }
}, 60 * 60 * 1000) // Clean up every hour 