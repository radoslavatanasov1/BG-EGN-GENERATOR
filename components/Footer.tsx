import { Shield, AlertTriangle, ExternalLink } from 'lucide-react'
import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Shield className="w-6 h-6 text-primary-400" />
              <span className="text-xl font-bold">EGN Generator</span>
            </div>
            <p className="text-gray-300 text-sm">
              Advanced Bulgarian Personal Number (EGN) generator and validator with comprehensive security features and legal disclaimers.
            </p>
            <div className="flex items-center space-x-2 text-yellow-400">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-xs font-medium">For Educational Purposes Only</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-gray-300 hover:text-white transition-colors duration-200">
                  EGN Generator
                </Link>
              </li>
              <li>
                <Link href="/validator" className="text-gray-300 hover:text-white transition-colors duration-200">
                  EGN Validator
                </Link>
              </li>
              <li>
                <Link href="/disclaimers" className="text-gray-300 hover:text-white transition-colors duration-200">
                  Legal Disclaimers
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Legal Information</h3>
            <div className="space-y-2 text-xs text-gray-400">
              <p>
                This service is provided for educational and testing purposes only. 
                Generated EGNs are fictional and should not be used for any official purposes.
              </p>
              <p>
                Users are responsible for ensuring compliance with all applicable laws 
                and regulations regarding the use of generated content.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-gray-400">
              © 2025 EGN Generator. All rights reserved.
            </div>
            <div className="flex items-center space-x-4 text-sm">
              <Link 
                href="/privacy" 
                className="text-gray-400 hover:text-white transition-colors duration-200"
              >
                Privacy Policy
              </Link>
              <Link 
                href="/terms" 
                className="text-gray-400 hover:text-white transition-colors duration-200"
              >
                Terms of Service
              </Link>
              <a 
                href="https://www.grao.bg/esgraon.html" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center space-x-1"
              >
                <span>Official EGN Algorithm</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
          <div className="text-center mt-4 pt-4 border-t border-gray-800">
            <p className="text-sm text-gray-500">
              Coded by{' '}
              <a 
                href="https://radoslav.site" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors duration-200 font-medium"
              >
                radoslav.site
              </a>

            </p>
          </div>
        </div>
      </div>
    </footer>
  )
} 