'use client'

import { useState } from 'react'
import { Search, RefreshCw, AlertTriangle, Info, Copy, Check, X } from 'lucide-react'
import { egnGenerate, egnInfo, EGN_REGIONS } from '@/lib/egn'

export default function HomePage() {
  const [formData, setFormData] = useState({
    day: '',
    month: '',
    year: '',
    sex: '0',
    region: '0',
    count: '5'
  })
  
  const [results, setResults] = useState<string[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 5000)
  }

  const generateEGNs = async () => {
    setIsGenerating(true)
    
    try {
      // Properly validate and convert form data
      const requestData = {
        day: formData.day ? parseInt(formData.day) : 0,
        month: formData.month ? parseInt(formData.month) : 0,
        year: formData.year ? parseInt(formData.year) : 0,
        sex: parseInt(formData.sex),
        region: parseInt(formData.region),
        count: parseInt(formData.count) || 5
      }

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || error.error || 'Failed to generate EGNs')
      }

      const data = await response.json()
      setResults(data.egns.map((egn: string) => egnInfo(egn)))
      showNotification('success', `Successfully generated ${data.egns.length} EGNs!`)
    } catch (error) {
      console.error('Error generating EGNs:', error)
      showNotification('error', error instanceof Error ? error.message : 'Failed to generate EGNs')
    } finally {
      setIsGenerating(false)
    }
  }

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text.split(' ')[0]) // Copy just the EGN number
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
      showNotification('success', 'EGN copied to clipboard!')
    } catch (error) {
      console.error('Failed to copy:', error)
      showNotification('error', 'Failed to copy EGN')
    }
  }

  const generateRandom = async () => {
    // Reset form to random settings
    setFormData({
      day: '',
      month: '',
      year: '',
      sex: '0',
      region: '0',
      count: '5'
    })
    
    // Generate random EGNs immediately
    setIsGenerating(true)
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          day: 0,
          month: 0,
          year: 0,
          sex: 0,
          region: 0,
          count: 5
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || error.error || 'Failed to generate EGNs')
      }

      const data = await response.json()
      setResults(data.egns.map((egn: string) => egnInfo(egn)))
      showNotification('success', `Successfully generated ${data.egns.length} random EGNs!`)
    } catch (error) {
      console.error('Error generating random EGNs:', error)
      showNotification('error', error instanceof Error ? error.message : 'Failed to generate random EGNs')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm ${
            notification.type === 'success' 
              ? 'bg-green-50 border border-green-200 text-green-800' 
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {notification.type === 'success' ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                )}
                <span className="text-sm font-medium">{notification.message}</span>
              </div>
              <button
                onClick={() => setNotification(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Bulgarian EGN Generator
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Generate and validate Bulgarian Personal Numbers (EGN) with advanced features. 
            This tool is for educational and testing purposes only.
          </p>
        </div>

        {/* Warning Banner */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">
                Important Notice
              </h3>
              <p className="text-sm text-yellow-700 mt-1">
                Generated EGNs are fictional and should not be used for any official purposes. 
                This service is provided for educational and testing purposes only.
              </p>
            </div>
          </div>
        </div>

        {/* Generator Form */}
        <div className="card mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
            <Search className="w-6 h-6 mr-2" />
            EGN Generator
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender
              </label>
              <select
                name="sex"
                value={formData.sex}
                onChange={handleInputChange}
                className="input-field"
              >
                <option value="0">Random</option>
                <option value="1">Female</option>
                <option value="2">Male</option>
              </select>
            </div>

            {/* Day */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Day (1-31, 0 = random)
              </label>
              <input
                type="number"
                name="day"
                value={formData.day}
                onChange={handleInputChange}
                min="0"
                max="31"
                className="input-field"
                placeholder="0"
              />
            </div>

            {/* Month */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Month (1-12, 0 = random)
              </label>
              <input
                type="number"
                name="month"
                value={formData.month}
                onChange={handleInputChange}
                min="0"
                max="12"
                className="input-field"
                placeholder="0"
              />
            </div>

            {/* Year */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year (1800-2099, 0 = random)
              </label>
              <input
                type="number"
                name="year"
                value={formData.year}
                onChange={handleInputChange}
                min="0"
                max="2099"
                className="input-field"
                placeholder="0"
              />
            </div>

            {/* Region */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Region
              </label>
              <select
                name="region"
                value={formData.region}
                onChange={handleInputChange}
                className="input-field"
              >
                <option value="0">Random</option>
                {Object.entries(EGN_REGIONS).map(([name, num]) => (
                  <option key={num} value={num}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {/* Count */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of EGNs (1-99)
              </label>
              <input
                type="number"
                name="count"
                value={formData.count}
                onChange={handleInputChange}
                min="1"
                max="99"
                className="input-field"
                placeholder="5"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <button
              onClick={generateEGNs}
              disabled={isGenerating}
              className="btn-primary flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isGenerating ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>{isGenerating ? 'Generating...' : 'Generate EGNs'}</span>
            </button>
            
            <button
              onClick={generateRandom}
              className="btn-secondary flex items-center justify-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Random Settings</span>
            </button>
          </div>
        </div>

        {/* Results */}
        {results.length > 0 && (
          <div className="card">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Info className="w-5 h-5 mr-2" />
              Generated EGNs ({results.length})
            </h3>
            
            <div className="space-y-3">
              {results.map((result, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{result}</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(result, index)}
                    className="ml-4 p-2 text-gray-500 hover:text-primary-600 transition-colors duration-200"
                    title="Copy EGN"
                  >
                    {copiedIndex === index ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rate Limit Info */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Rate limit: 10 requests per day per IP address
          </p>
        </div>
      </div>
    </div>
  )
} 