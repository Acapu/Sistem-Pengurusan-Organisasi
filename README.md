# SPOKU

Welcome to SPOKU - Sistem Pengurusan Badan Bukan Kerajaan (NGO) untuk golongan Orang Kurang Upaya (OKU). A compassionate platform bridging donors and those in need.

## Project Overview

SPOKU is a comprehensive NGO management and charitable donation platform designed with the philosophy of **Compassionate Technology**. Our mission is to make it effortless for donors to contribute to meaningful causes while providing NGOs and organizations with transparent, efficient tools to manage campaigns and connect with their communities.

The platform supports both cash donations and item donations, allowing individuals to participate in charitable giving in ways that suit them best. Every feature is built with accessibility and user empathy at its core.

## Design Philosophy: Compassionate Technology

SPOKU embodies the principle that technology should serve humanity with genuine care. This is reflected in every aspect of our design:

- **Empathetic UI/UX**: Interfaces designed to reduce friction and celebrate generosity
- **Transparency First**: Real-time campaign tracking and donor visibility
- **Accessibility**: Support for diverse user needs and contexts
- **Trust & Safety**: Verified organizations and secure transactions
- **Human-Centered**: Features built around actual user needs, not constraints
- **Inclusive**: Supporting both cash and in-kind donations
- **Community Driven**: Connecting people with shared values

## Features

### For Donors
- Browse and support campaigns across multiple categories
- Donate cash or quality items
- Track your donation history and impact
- Receive updates on campaign progress
- Discover recommended campaigns
- View organization details and verification status

### For Organizations
- Create and manage campaigns
- Track fundraising progress in real-time
- Manage item donations and logistics
- Access comprehensive dashboards
- Communicate with donors through updates
- Access transparent analytics

### For Administrators
- Verify and manage organizations
- Monitor platform health
- Manage campaigns and donations
- Generate reports and insights

## Tech Stack

### Frontend
- **React 18**: Modern UI library with hooks
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling for rapid development
- **Framer Motion**: Smooth animations and transitions
- **React Router v6**: Client-side routing
- **Zustand**: Lightweight state management
- **Lucide React**: Beautiful icon library
- **CLSX**: Conditional className utilities

### Build & Development
- **Vite**: Next-generation build tool for lightning-fast development
- **PostCSS**: CSS transformation
- **ESLint**: Code quality and style consistency

### Design System
- **Custom Color Palette**: Primary (Orange), Secondary (Teal), Neutral
- **Typography**: Bricolage Grotesque (Display), DM Sans (Body)
- **Animations**: Smooth transitions with Tailwind and Framer Motion
- **Component Library**: Reusable, well-designed components

## Installation

### Prerequisites
- Node.js 16+ and npm/yarn
- Git

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd spoku-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:5173`

4. **Build for production**
   ```bash
   npm run build
   ```

5. **Preview production build**
   ```bash
   npm run preview
   ```

6. **Run linter**
   ```bash
   npm run lint
   ```

## Project Structure

```
spoku-frontend/
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── Badge.tsx        # Status and category badges
│   │   ├── Button.tsx       # Multi-variant button component
│   │   ├── Card.tsx         # Flexible card container
│   │   ├── Input.tsx        # Form input with validation
│   │   ├── ProgressBar.tsx  # Campaign progress visualization
│   │   └── index.ts         # Component exports
│   │
│   ├── pages/               # Page components
│   │   ├── LandingPage.tsx      # Homepage with campaigns showcase
│   │   ├── LoginPage.tsx        # Authentication page
│   │   ├── RegisterPage.tsx     # User registration
│   │   ├── CampaignPage.tsx     # Campaign details page
│   │   └── DonorDashboard.tsx   # Donor dashboard
│   │
│   ├── layouts/             # Layout components
│   │   ├── Navbar.tsx       # Navigation header
│   │   └── Footer.tsx       # Footer with links and info
│   │
│   ├── store/               # State management with Zustand
│   │   └── authStore.ts     # Authentication state
│   │
│   ├── types/               # TypeScript type definitions
│   │   └── index.ts         # All shared types
│   │
│   ├── App.tsx              # Root app component with routing
│   ├── main.tsx             # Application entry point
│   └── index.css            # Global styles and Tailwind directives
│
├── public/                  # Static assets
├── index.html               # HTML template
├── vite.config.ts          # Vite configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
├── postcss.config.js       # PostCSS configuration
├── package.json            # Dependencies and scripts
└── README.md               # This file
```

## Available Scripts

### Development
```bash
npm run dev
```
Starts the development server with hot module replacement (HMR) for instant feedback during development.

### Build
```bash
npm run build
```
Creates an optimized production build. TypeScript is checked before building.

### Preview
```bash
npm run preview
```
Preview the production build locally before deployment.

### Lint
```bash
npm run lint
```
Runs ESLint to check code quality, consistency, and best practices.

## Component Library Documentation

### Button
Multi-variant button component with loading states and icon support.

**Props:**
- `variant`: 'primary' | 'secondary' | 'outline' | 'ghost' (default: 'primary')
- `size`: 'sm' | 'md' | 'lg' (default: 'md')
- `isLoading`: boolean - Shows loading spinner
- `leftIcon`: ReactNode - Icon before text
- `rightIcon`: ReactNode - Icon after text
- `disabled`: boolean - Disable interactions

**Examples:**
```tsx
<Button onClick={handleClick}>Donate Now</Button>
<Button variant="secondary" size="lg" isLoading>Processing...</Button>
<Button variant="outline" leftIcon={<Heart />}>Save Campaign</Button>
```

### Card
Flexible container component with multiple visual variants.

**Props:**
- `variant`: 'default' | 'glass' | 'gradient' (default: 'default')
- `interactive`: boolean - Enable hover animations
- `className`: string - Additional Tailwind classes

**Examples:**
```tsx
<Card>Content here</Card>
<Card interactive variant="glass">Interactive card</Card>
<Card variant="gradient">Premium content</Card>
```

### Badge
Status and category indicator component.

**Props:**
- `variant`: 'default' | 'success' | 'warning' | 'danger' | 'info'
- `size`: 'sm' | 'md'
- `children`: ReactNode - Badge content

**Examples:**
```tsx
<Badge variant="success">Completed</Badge>
<Badge variant="warning" size="sm">Pending</Badge>
```

### Input
Form input with validation and icon support.

**Props:**
- `label`: string - Input label
- `error`: string - Error message to display
- `helperText`: string - Helper text below input
- `leftIcon`: ReactNode - Icon inside input
- `rightIcon`: ReactNode - Icon inside input
- All standard HTML input attributes

**Examples:**
```tsx
<Input label="Email" type="email" placeholder="your@email.com" />
<Input label="Amount" type="number" error="Amount must be positive" />
<Input label="Search" leftIcon={<Search />} placeholder="Find campaigns..." />
```

### ProgressBar
Campaign progress visualization with percentage display.

**Props:**
- `value`: number - Current progress
- `max`: number - Target/maximum value
- `showPercentage`: boolean (default: true)
- `showLabel`: boolean (default: false)
- `label`: string - Custom label
- `variant`: 'default' | 'gradient' (default: 'default')

**Examples:**
```tsx
<ProgressBar value={650000} max={1000000} />
<ProgressBar value={80} max={100} showPercentage showLabel label="Donations" />
```

## Page Catalog

### Landing Page (`/`)
The hero page showcasing the platform's value proposition with featured campaigns, how-it-works section, platform features, and call-to-action.

### Login Page (`/login`)
User authentication interface for existing users.

### Register Page (`/register`)
New user registration and account creation.

### Campaign Page (`/campaigns/:id`)
Detailed campaign view with fundraising progress, donor list, campaign updates, and organization information. Features both cash and item donation options.

### Donor Dashboard (`/dashboard`)
Personalized dashboard for donors showing:
- Welcome header with user statistics
- Donation history and management
- Recommended campaigns
- Activity timeline

### Organization Dashboard (Future)
Management tools for NGO managers to create and monitor campaigns.

### Admin Dashboard (Future)
Administrative tools for platform oversight and organization verification.

## Design System

### Color Palette

**Primary Colors (Orange)**
- Used for primary CTAs, success states, and brand identity
- Range: `primary-50` (lightest) to `primary-950` (darkest)

**Secondary Colors (Teal)**
- Used for accents, secondary actions, and trust indicators
- Range: `secondary-50` (lightest) to `secondary-950` (darkest)

**Accent Colors**
- Warm: `#ff6b35` - Warm highlights
- Cool: `#4a90e2` - Information
- Success: `#10b981` - Positive actions
- Warning: `#f59e0b` - Alerts and warnings
- Danger: `#ef4444` - Errors and critical actions

**Neutral Palette**
- Used for text, backgrounds, and borders
- Range: `neutral-50` (lightest) to `neutral-950` (darkest)

### Typography

**Display Font**: Bricolage Grotesque
- Used for headings (h1-h4)
- Bold and confident voice

**Body Font**: DM Sans
- Used for body text and UI elements
- Clean and readable

### Spacing & Sizing

- Border radius: `xl` (1rem), `2xl` (1.5rem), `3xl` (2rem)
- Shadows: `soft`, `medium`, `hard`
- Custom animations: `slide-up`, `slide-down`, `fade-in`, `scale-in`, `bounce-soft`

## Roadmap

### Phase 1: Foundation (Current)
- [x] Landing page with campaign showcase
- [x] User authentication (login/register)
- [x] Component library and design system
- [x] Campaign detail page
- [x] Donor dashboard
- [ ] Payment integration
- [ ] Email notifications

### Phase 2: Enhancement
- [ ] Item donation management
- [ ] Advanced campaign filters
- [ ] Donor profile customization
- [ ] Social sharing features
- [ ] Campaign recommendations engine
- [ ] Multi-language support

### Phase 3: Organization Features
- [ ] Organization registration
- [ ] Campaign creation tools
- [ ] Analytics dashboard
- [ ] Donor relationship management
- [ ] Verification system

### Phase 4: Platform Maturity
- [ ] Mobile app
- [ ] Advanced admin dashboard
- [ ] AI-powered recommendations
- [ ] Community features and forums
- [ ] Reporting and impact tracking

## Getting Help

### Documentation
- Check the component library documentation above for component usage
- Review TypeScript types in `src/types/index.ts` for data structures

### Common Issues

**Port 5173 already in use:**
```bash
npm run dev -- --port 3000
```

**Dependencies not installing:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**TypeScript errors:**
```bash
npm run build
```

### Support
For issues, features requests, or questions, please contact support@spoku.my or create an issue in the repository.

## Contributing

We welcome contributions! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Commit with clear messages (`git commit -m 'Add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

## License

SPOKU is licensed under the MIT License. See LICENSE file for details.

## About SPOKU

SPOKU stands for:
- **S**istem - System
- **P**engurusan - Management
- **O**rganisasi - Organization
- **K**U - Orang Kurang Upaya (Persons with Disabilities)

Our mission is to create a more compassionate society through technology that enables meaningful connections between donors and those who need help most.

---

Built with and for Malaysia's charitable community. Bantu. Sumbang. Berikan. (Help. Contribute. Give.)
