# Product Requirements Document (PRD)
## Amarita Classes - Super 10 Landing Page

---

## Original Problem Statement
Create a modern, high-converting landing page for an education institute named "Amarita Classes". The program is called "Super 10" - small group classes with only 10 students per batch, targeting parents of school students in India.

**Primary Goals:**
1. Maximize conversions for booking free demos
2. Enable direct subscription purchases (₹2000/month autopay via Razorpay)

---

## Design System

### Color Palette
- Primary Blue: `#2563EB`
- Secondary Blue: `#3B82F6`
- Light Blue Background: `#EFF6FF`
- White: `#FFFFFF`
- Light Gray Background: `#F9FAFB`
- Dark Text: `#111827`
- Gray Text: `#6B7280`
- Success Green: `#10B981`

### Typography
- **Headings:** Poppins (Bold/SemiBold)
- **Body:** Inter (Regular/Medium)

### UI Style
- Clean, modern, minimal edtech SaaS design
- Rounded corners (12-16px)
- Soft shadows
- Spacious layout
- Mobile responsive

---

## User Personas

### Primary: Indian Parents
- Age: 35-50 years
- Children in Classes 6-12
- Concerned about academic performance
- Looking for personalized attention for their child
- Value quality education
- Comfortable with digital payments

### Secondary: Direct Students
- Students who have already attended demo
- Ready to enroll immediately
- Looking for quick onboarding

---

## Core Requirements (Static)

### Page Structure
1. **Header** - Sticky navigation with CTA
2. **Hero Section** - Main value proposition with dual CTAs
3. **Benefits Section** - 5 key features
4. **Demo Booking Section** - Lead capture form
5. **Pricing Section** - Clear pricing with dual CTAs
6. **Direct Join Section** - Urgency-driven enrollment
7. **Testimonials** - Social proof from parents
8. **FAQ Section** - Address common concerns
9. **Footer** - Contact info and links

### Conversion Optimization Features
- "Only 10 students per batch" messaging throughout
- Urgency indicators (limited seats)
- Trust badges (500+ students, 95% improvement)
- Smooth scroll navigation
- Multiple CTAs strategically placed
- Form validation with toast notifications

---

## What's Been Implemented (December 2025)

### ✅ Frontend (Mock Data) - Completed Dec 2025

**Components Created:**
- `/app/frontend/src/components/Header.jsx` - Sticky header with responsive nav
- `/app/frontend/src/components/Hero.jsx` - Hero section with image and CTAs
- `/app/frontend/src/components/Benefits.jsx` - 5 feature cards with icons
- `/app/frontend/src/components/DemoBooking.jsx` - Demo booking form with validation
- `/app/frontend/src/components/Pricing.jsx` - Pricing card with features
- `/app/frontend/src/components/DirectJoin.jsx` - Urgency-driven CTA section
- `/app/frontend/src/components/Testimonials.jsx` - 3 parent testimonials with ratings
- `/app/frontend/src/components/FAQ.jsx` - Accordion-based FAQ (shadcn)
- `/app/frontend/src/components/Footer.jsx` - Footer with contact and links

**Mock Data:**
- `/app/frontend/src/mock.js` - Contains all mock data for testimonials, FAQs, benefits, time slots, grades, pricing features

**Design Implementation (Premium Edtech Quality):**
- Custom Google Fonts (Poppins + Inter)
- Design system colors implemented (#2563EB primary blue)
- Enhanced spacing & visual hierarchy:
  - Section padding: py-28 to py-32 (increased from py-20)
  - Larger typography: Headings up to 6xl/7xl (from 5xl)
  - Improved line-height and tracking for readability
  - Generous whitespace between elements
- Premium UI elements:
  - Larger icons (w-10 h-10 from w-8 h-8)
  - Enhanced shadows (shadow-2xl on cards)
  - Rounded corners (rounded-3xl from rounded-2xl)
  - Ring borders for depth
  - Form inputs: h-14 with focus rings
  - Buttons with hover scale effects
- Smooth animations and transitions
- Hover effects with translate-y on cards
- Mobile-responsive layout
- Used lucide-react icons (no emojis)
- Shadcn UI components (accordion, card, button, form, select)

**Images:**
- High-quality educational images from Pexels/Unsplash
- Hero section: Students in collaborative learning
- Testimonial placeholders with realistic parent reviews

### ✅ Design Improvements - Completed Dec 2025
- Enhanced visual hierarchy across all sections
- Improved spacing and alignment for premium feel
- Larger, bolder typography (5xl-7xl headings)
- Better card elevation and hover states
- Improved form spacing and input heights
- Professional gradient backgrounds
- Enhanced trust indicators and social proof
- Better CTA prominence with scale effects

---

## Integration Playbooks Obtained

### Razorpay Payment Integration (Ready to Implement)
- Playbook obtained for FastAPI + React
- Features: One-time payments, recurring subscriptions (₹2000/month)
- Webhook support for payment verification
- **Required API Keys:**
  - `RAZORPAY_KEY_ID`
  - `RAZORPAY_KEY_SECRET`
  - `RAZORPAY_WEBHOOK_SECRET`

---

## Prioritized Backlog

### P0 - Critical (Next Phase)
1. **Backend Development**
   - Demo booking API endpoint (`POST /api/demo-bookings`)
   - MongoDB schema for demo bookings
   - Email notification service for demo requests
   - Admin notification system

2. **Razorpay Integration**
   - Obtain API keys from client
   - Implement one-time payment for direct enrollment
   - Implement recurring payment (₹2000/month subscription)
   - Payment success/failure handling
   - Webhook integration for payment verification

### P1 - High Priority
1. **Form Validations**
   - Phone number validation (Indian format)
   - Email validation
   - Grade selection validation
   
2. **Analytics Integration**
   - Track demo booking conversions
   - Track "Join Now" clicks
   - Heatmap analysis for CTA optimization

3. **Email Integration**
   - Welcome email on demo booking
   - Confirmation email on payment
   - Payment receipt generation

### P2 - Medium Priority
1. **Admin Dashboard**
   - View all demo bookings
   - Student enrollment tracking
   - Payment history
   - Batch management

2. **Content Management**
   - Edit testimonials
   - Update FAQ
   - Manage pricing

3. **SEO Optimization**
   - Meta tags optimization
   - OpenGraph tags
   - Structured data markup
   - Sitemap generation

---

## Next Tasks

1. **Immediate Next Step:** Backend development for demo booking
   - Create MongoDB schema for demo bookings
   - Build POST endpoint for form submission
   - Integrate with frontend (remove mock data)
   - Add email notifications

2. **After Backend:** Payment integration
   - Collect Razorpay API keys from client
   - Implement payment flow for "Join Now" CTAs
   - Test with Razorpay test cards
   - Set up recurring payments

3. **Testing:** Full end-to-end testing
   - Demo booking flow
   - Payment flow
   - Email notifications
   - Mobile responsiveness

---

## Technical Stack

### Frontend
- React 19
- Tailwind CSS
- Shadcn UI components
- Axios for API calls
- Sonner for toast notifications
- Lucide React for icons

### Backend (To be implemented)
- FastAPI (Python)
- MongoDB with Motor (async driver)
- Pydantic for data validation

### Integrations
- Razorpay (Payment gateway)
- Email service (To be decided)

---

## API Contracts (Planned)

### Demo Booking
```
POST /api/demo-bookings
Request Body:
{
  "studentName": "string",
  "parentName": "string", 
  "phone": "string",
  "grade": "string",
  "timeSlot": "string"
}

Response:
{
  "success": true,
  "message": "Demo scheduled successfully",
  "bookingId": "string"
}
```

### Payment Intent (Razorpay)
```
POST /api/create-payment-order
Request Body:
{
  "amount": 200000,  // in paise
  "currency": "INR",
  "type": "one-time" | "subscription"
}

Response:
{
  "orderId": "string",
  "amount": number,
  "currency": "string",
  "razorpayKeyId": "string"
}
```

---

## Success Metrics

### Conversion Goals
- Demo booking conversion rate: Target 15%+
- Demo-to-enrollment conversion: Target 40%+
- Direct enrollment without demo: Target 5%+

### User Experience
- Page load time: < 2 seconds
- Mobile responsive on all devices
- Form submission success rate: 95%+
- Payment success rate: 90%+

---

*Last Updated: December 2025*
