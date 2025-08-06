import { NextRequest, NextResponse } from 'next/server'

// In-memory store for rate limiting (in production, use Redis or database)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

const RATE_LIMIT_MAX = 10 // 10 requests per day
const RATE_LIMIT_WINDOW = 24 * 60 * 60 * 1000 // 24 hours in milliseconds

export function getRateLimitKey(req: NextRequest): string {
  // Use IP address as key (in production, consider using user ID if authenticated)
  const forwarded = req.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0] : req.ip || 'unknown'
  return `rate_limit:${ip}`
}

export function checkRateLimit(req: NextRequest): { allowed: boolean; remaining: number; resetTime: number } {
  const key = getRateLimitKey(req)
  const now = Date.now()
  
  const current = rateLimitStore.get(key)
  
  if (!current || now > current.resetTime) {
    // Reset or create new rate limit entry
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
  
  // Increment count
  current.count++
  rateLimitStore.set(key, current)
  
  return {
    allowed: true,
    remaining: RATE_LIMIT_MAX - current.count,
    resetTime: current.resetTime
  }
}

export function rateLimitMiddleware(req: NextRequest) {
  const rateLimit = checkRateLimit(req)
  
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
  
  // Add rate limit headers
  const response = NextResponse.next()
  response.headers.set('X-RateLimit-Limit', RATE_LIMIT_MAX.toString())
  response.headers.set('X-RateLimit-Remaining', rateLimit.remaining.toString())
  response.headers.set('X-RateLimit-Reset', new Date(rateLimit.resetTime).toISOString())
  
  return response
}

// Clean up old entries periodically (in production, use a proper job scheduler)
setInterval(() => {
  const now = Date.now()
  const entries = Array.from(rateLimitStore.entries())
  for (const [key, value] of entries) {
    if (now > value.resetTime) {
      rateLimitStore.delete(key)
    }
  }
}, 60 * 60 * 1000) // Clean up every hour 