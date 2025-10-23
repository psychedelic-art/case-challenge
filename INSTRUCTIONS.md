# ATM Application - Setup & Run Instructions

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager
- Backend API running (default: http://localhost:3000/api)

## Installation

1. Navigate to the project directory:
```bash
cd hw-project
```

2. Install dependencies:
```bash
npm install
```

## Environment Configuration

Create a `.env.local` file in the root directory (optional):

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

If not specified, the app defaults to `http://localhost:3000/api`

## Running the Application

### Development Mode

Start the development server:

```bash
npm run dev
```

The application will be available at: **http://localhost:3001**

### Production Build

1. Build the application:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

## Using the ATM

### Test Credentials

- **Card Number**: `4532015112830366`
- **PIN**: `1234`

### Features

1. **Login**: Enter the test PIN to access your account
2. **Withdraw**: Select quick amounts or enter a custom amount
3. **Deposit**: Select quick amounts or enter a custom amount
4. **Balance**: Check your current account balance
5. **Re-Enter PIN**: Return to PIN entry screen
6. **Exit**: Logout from the ATM

### 3D Controls

- **Rotate**: Click and drag to rotate the ATM view
- **Zoom**: Scroll to zoom in/out
- **Limited Pan**: Pan is disabled for better UX

## Common Issues

### Port Already in Use

If port 3001 is busy, the app will automatically use the next available port. Check the terminal output for the actual port.

### API Connection Error

Ensure the backend API is running at the configured URL. Check the `.env.local` file or update the API_BASE_URL in `src/shared/api/client.ts`

### Build Errors

Clear the build cache and reinstall:
```bash
rm -rf .next node_modules
npm install
npm run build
```

## Project Structure

```
hw-project/
├── src/
│   ├── app/                    # Next.js app directory
│   ├── pages/                  # Page components
│   │   └── HomePage/           # Main ATM app
│   ├── shared/
│   │   ├── api/                # API client & services
│   │   ├── components/         # Reusable components
│   │   │   ├── ATM3D/          # 3D ATM components
│   │   │   └── UI/             # UI components
│   │   ├── context/            # React context providers
│   │   └── types/              # TypeScript definitions
│   └── assets/                 # Images & assets
├── public/                     # Static files
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Technology Stack

- **Framework**: Next.js 15.5.6
- **UI Library**: React 19.1.0
- **3D Graphics**: Three.js with React Three Fiber
- **Styling**: Tailwind CSS 4
- **HTTP Client**: Axios
- **Language**: TypeScript
