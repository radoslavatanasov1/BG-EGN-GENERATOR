'use client'

import { useState } from 'react'
import { Search, CheckCircle, XCircle, Copy, Check, AlertTriangle } from 'lucide-react'
import { egnValid, egnParse, egnInfo } from '@/lib/egn'

export default function ValidatorPage() {
  const [egn, setEgn] = useState('')
  const [result, setResult] = useState<{
    isValid: boolean
    info: string | null
    details: any | null
  } | null>(null)
  const [copied, setCopied] = useState(false)

  const validateEGN = () => {
    const cleanEgn = egn.replace(/\D/g, '') // Remove non-digits
    
    if (cleanEgn.length === 0) {
      setResult(null)
      return
    }

    const isValid = egnValid(cleanEgn)
    const details = isValid ? egnParse(cleanEgn) : null
    const info = egnInfo(cleanEgn)

    setResult({
      isValid,
      info,
      details
    })
  }

  const copyToClipboard = async () => {
    if (!result?.details) return
    
    try {
      const text = `EGN: ${result.details.egn}\nGender: ${result.details.sex}\nBirth Date: ${result.details.birthdayText}\nRegion: ${result.details.regionText}\nBirth Number: ${result.details.birthNumber}`
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10) // Only digits, max 10
    setEgn(value)
    
    // Auto-validate when 10 digits are entered
    if (value.length === 10) {
      setTimeout(validateEGN, 100)
    } else {
      setResult(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            EGN Validator
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Validate Bulgarian Personal Numbers (EGN) and extract detailed information 
            including birth date, gender, region, and birth order.
          </p>
        </div>

        {/* Warning Banner */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">
                Privacy Notice
              </h3>
              <p className="text-sm text-yellow-700 mt-1">
                EGN validation is performed locally in your browser. No data is sent to our servers.
              </p>
            </div>
          </div>
        </div>

        {/* Validator Form */}
        <div className="card mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
            <Search className="w-6 h-6 mr-2" />
            Validate EGN
          </h2>

          <div className="max-w-md mx-auto">
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter EGN (10 digits)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={egn}
                  onChange={handleInputChange}
                  placeholder="1234567890"
                  className="input-field text-center text-lg font-mono tracking-wider"
                  maxLength={10}
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
                  {egn.length}/10
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Enter exactly 10 digits. The EGN will be validated automatically when complete.
              </p>
            </div>

            <button
              onClick={validateEGN}
              disabled={egn.length !== 10}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Search className="w-4 h-4 mr-2 inline" />
              Validate EGN
            </button>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                {result.isValid ? (
                  <CheckCircle className="w-6 h-6 text-green-600 mr-2" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600 mr-2" />
                )}
                Validation Result
              </h3>
              {result.isValid && result.details && (
                <button
                  onClick={copyToClipboard}
                  className="btn-secondary flex items-center space-x-2"
                >
                  {copied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{copied ? 'Copied!' : 'Copy Details'}</span>
                </button>
              )}
            </div>

            <div className="space-y-4">
              {/* Status */}
              <div className={`p-4 rounded-lg ${
                result.isValid 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-red-50 border border-red-200'
              }`}>
                <div className="flex items-center">
                  {result.isValid ? (
                    <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600 mr-2" />
                  )}
                  <span className={`font-medium ${
                    result.isValid ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {result.isValid ? 'Valid EGN' : 'Invalid EGN'}
                  </span>
                </div>
              </div>

              {/* Information */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">Information</h4>
                <p className="text-gray-700">{result.info}</p>
              </div>

              {/* Detailed Information */}
              {result.isValid && result.details && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-3">Detailed Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm font-medium text-blue-700">EGN:</span>
                      <p className="text-blue-900 font-mono">{result.details.egn}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-blue-700">Gender:</span>
                      <p className="text-blue-900">{result.details.sex}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-blue-700">Birth Date:</span>
                      <p className="text-blue-900">{result.details.birthdayText}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-blue-700">Region:</span>
                      <p className="text-blue-900">{result.details.regionText}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-blue-700">Birth Number:</span>
                      <p className="text-blue-900">{result.details.birthNumber}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-blue-700">Region Code:</span>
                      <p className="text-blue-900">{result.details.regionNum}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* How it works */}
        <div className="card mt-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">How EGN Validation Works</h3>
          <div className="prose prose-sm text-gray-600">
            <p className="mb-3">
              The Bulgarian Personal Number (EGN) consists of 10 digits in the format: <strong>YYMMDDNNNC</strong>
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>YY</strong> - Year of birth (last two digits)</li>
              <li><strong>MM</strong> - Month of birth (with century indicator)</li>
              <li><strong>DD</strong> - Day of birth</li>
              <li><strong>NNN</strong> - Region and gender code</li>
              <li><strong>C</strong> - Checksum digit</li>
            </ul>
            <p className="mt-3">
              The validation algorithm checks the date validity and calculates the checksum using 
              the official Bulgarian algorithm with weights [2,4,8,5,10,9,7,3,6].
            </p>
          </div>
        </div>
      </div>
    </div>
  )
} 