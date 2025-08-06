# EGN Generator - Bulgarian Personal Number Generator

A modern, secure, and user-friendly Bulgarian Personal Number (EGN) generator and validator built with Next.js, React, TypeScript, and Tailwind CSS.

## Features

- 🎯 **EGN Generation**: Generate valid Bulgarian Personal Numbers with customizable parameters
- ✅ **EGN Validation**: Validate existing EGNs and extract detailed information
- 🛡️ **Rate Limiting**: 10 requests per day per IP address to prevent abuse
- 📱 **Mobile Responsive**: Modern, responsive design that works on all devices
- 🔒 **Privacy Focused**: No data storage or logging of generated content
- ⚖️ **Legal Compliance**: Comprehensive disclaimers and terms of service
- 🎨 **Modern UI**: Beautiful interface with Tailwind CSS and Lucide icons

## Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS 3
- **Icons**: Lucide React
- **Backend**: Next.js API Routes
- **Rate Limiting**: In-memory storage (production: Redis recommended)

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd egn-generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
egn-generator/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   └── generate/      # EGN generation endpoint
│   ├── disclaimers/       # Legal disclaimers page
│   ├── validator/         # EGN validator page
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── Navbar.tsx         # Navigation component
│   └── Footer.tsx         # Footer component
├── lib/                   # Utility functions
│   ├── egn.ts            # EGN generation/validation logic
│   └── rateLimit.ts      # Rate limiting utilities
├── public/               # Static assets
└── package.json          # Dependencies and scripts
```

## Usage

### EGN Generation

1. Navigate to the home page
2. Select generation parameters:
   - **Gender**: Random, Male, or Female
   - **Date**: Day, Month, Year (0 = random)
   - **Region**: Choose from Bulgarian regions or random
   - **Count**: Number of EGNs to generate (1-99)
3. Click "Generate EGNs"
4. Copy generated EGNs to clipboard

### EGN Validation

1. Navigate to the validator page
2. Enter a 10-digit EGN
3. View validation results and detailed information
4. Copy detailed information to clipboard

## API Endpoints

### POST /api/generate

Generate EGNs with specified parameters.

**Request Body:**
```json
{
  "day": 0,        // 0-31 (0 = random)
  "month": 0,      // 0-12 (0 = random)
  "year": 0,       // 1800-2099 (0 = random)
  "sex": 0,        // 0=random, 1=male, 2=female
  "region": 0,     // Region code (0 = random)
  "count": 5       // Number of EGNs (1-99)
}
```

**Response:**
```json
{
  "egns": ["1234567890", "0987654321"],
  "count": 2,
  "rateLimit": {
    "remaining": 8,
    "resetTime": "2025-01-01T00:00:00.000Z"
  }
}
```

**Rate Limit Headers:**
- `X-RateLimit-Limit`: 10
- `X-RateLimit-Remaining`: 8
- `X-RateLimit-Reset`: 2024-01-01T00:00:00.000Z

## EGN Algorithm

The EGN generation and validation follows the official Bulgarian algorithm:

1. **Format**: YYMMDDNNNC (10 digits)
2. **Checksum**: Calculated using weights [2,4,8,5,10,9,7,3,6]
3. **Century Indicator**: 
   - 1900-1999: MM (01-12)
   - 1800-1899: MM+20 (21-32)
   - 2000-2099: MM+40 (41-52)
4. **Gender**: Determined by the 9th digit (odd=female, even=male)

## Legal Disclaimers

This service includes comprehensive legal disclaimers covering:

- Content ownership and responsibility
- No guarantee of originality
- User compliance and indemnity
- No storage or data logging
- Limited liability
- Compliance with applicable laws

## Production Deployment

### Environment Variables

Create a `.env.local` file:

```env
# Optional: Redis URL for production rate limiting
REDIS_URL=redis://localhost:6379

# Optional: Custom rate limit
RATE_LIMIT_MAX=10
RATE_LIMIT_WINDOW=86400000
```   

### Build and Deploy

```bash
# Build for production
npm run build

# Start production server
npm start
```

### Recommended Production Setup

1. **Rate Limiting**: Use Redis instead of in-memory storage
2. **Monitoring**: Add logging and monitoring
3. **CDN**: Use a CDN for static assets
4. **SSL**: Ensure HTTPS is enabled
5. **Backup**: Regular backups of configuration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments


- Official Bulgarian algorithm from [www.grao.bg](https://www.grao.bg/esgraon.html)
- Icons from [Lucide](https://lucide.dev/)
- UI components styled with [Tailwind CSS](https://tailwindcss.com/)

## Support

For support or questions, please refer to the disclaimers page or create an issue in the repository.

---

**Important**: This service is for educational and testing purposes only. Generated EGNs are fictional and should not be used for any official purposes. 