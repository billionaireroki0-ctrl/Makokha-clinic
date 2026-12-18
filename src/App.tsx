import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Apple,
  ArrowRight,
  CalendarCheck,
  Check,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  HeartPulse,
  Menu,
  MessageCircle,
  Microscope,
  RotateCcw,
  Stethoscope,
  Users,
  Video,
  X,
} from 'lucide-react';

type ServiceOption =
  | 'General Consultation'
  | 'Blood Pressure Check'
  | 'Diabetes Care'
  | 'Family Planning'
  | 'Diagnostics'
  | 'Telemedicine'
  | 'Other';

interface ServiceItem {
  name: string;
  description: string;
  bookingValue: ServiceOption;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

interface ChatMessage {
  id: number;
  sender: 'Patient' | 'Makokha AI';
  time?: string;
  text: string;
}

const CHAT_CONVERSATION: ChatMessage[] = [
  {
    id: 1,
    sender: 'Patient',
    time: '10:42 PM',
    text: 'Hi, I need a BP check tomorrow. Do you accept SHA?',
  },
  {
    id: 2,
    sender: 'Makokha AI',
    text: 'Hi, yes we do. I can book you tomorrow 9:00 AM or 11:30 AM. Which works for you?',
  },
  {
    id: 3,
    sender: 'Patient',
    text: '9am please',
  },
  {
    id: 4,
    sender: 'Makokha AI',
    text: 'Booked. BP Check, tomorrow 9:00 AM. We will send you a reminder.',
  },
];

const SERVICES: ServiceItem[] = [
  {
    name: 'Outpatient Care',
    description: 'Same-day clinical assessment and treatment for everyday illnesses and minor injuries.',
    bookingValue: 'General Consultation',
    icon: Stethoscope,
  },
  {
    name: 'Diagnostics',
    description: 'Accurate laboratory tests and clinical checks to guide your treatment clearly.',
    bookingValue: 'Diagnostics',
    icon: Microscope,
  },
  {
    name: 'General Consultation',
    description: 'Thorough one-on-one consultations with our clinicians for adults and children.',
    bookingValue: 'General Consultation',
    icon: ClipboardList,
  },
  {
    name: 'Blood Pressure Check',
    description: 'Routine blood pressure checks and practical support for managing hypertension.',
    bookingValue: 'Blood Pressure Check',
    icon: HeartPulse,
  },
  {
    name: 'Diabetes Diet & Nutrition Education',
    description: 'Clear, realistic nutrition advice and meal planning to help keep blood sugar steady.',
    bookingValue: 'Diabetes Care',
    icon: Apple,
  },
  {
    name: 'Family Planning Services',
    description: 'Private counselling and family planning options tailored to your stage of life.',
    bookingValue: 'Family Planning',
    icon: Users,
  },
  {
    name: 'Long-term Follow-up',
    description: 'Consistent review visits and ongoing care plans for chronic health conditions.',
    bookingValue: 'Other',
    icon: CalendarCheck,
  },
  {
    name: 'Telemedicine (Coming Soon)',
    description: 'Remote consultations with a Makokha clinician from home, launching soon.',
    bookingValue: 'Telemedicine',
    icon: Video,
  },
];

const SERVICE_DROPDOWN_OPTIONS: ServiceOption[] = [
  'General Consultation',
  'Blood Pressure Check',
  'Diabetes Care',
  'Family Planning',
  'Diagnostics',
  'Telemedicine',
  'Other',
];

const FOUNDERS = [
  {
    initials: 'NM',
    name: 'Nelson Ndinyo Makokha',
    role: 'Founder',
    credential: 'Registered Clinical Officer',
    bio: 'Registered Clinical Officer passionate about community health and preventive medicine, dedicated to delivering affordable, patient-centered care.',
  },
  {
    initials: 'DM',
    name: 'Daniel Kyalo Mumo',
    role: 'Co-Founder',
    credential: 'Clinician',
    bio: 'Clinician focused on health system management and community health, committed to dependable, evidence-based care for every patient.',
  },
];

const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Outreach', href: '#outreach' },
  { label: 'Founders', href: '#founders' },
  { label: 'Book', href: '#book' },
];

interface SamplePrice {
  label: string;
  price: string;
  bookingValue: ServiceOption;
}

const SAMPLE_PRICES: SamplePrice[] = [
  { label: 'General Consultation', price: 'KES 500', bookingValue: 'General Consultation' },
  { label: 'Blood Pressure Check', price: 'KES 200', bookingValue: 'Blood Pressure Check' },
  { label: 'Outpatient Care', price: 'From KES 500', bookingValue: 'General Consultation' },
  { label: 'Diagnostics', price: 'From KES 400', bookingValue: 'Diagnostics' },
  { label: 'Diabetes Care', price: 'KES 600', bookingValue: 'Diabetes Care' },
  { label: 'Family Planning', price: 'KES 300', bookingValue: 'Family Planning' },
];

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [visibleMessages, setVisibleMessages] = useState<number>(CHAT_CONVERSATION.length);
  const [isReplaying, setIsReplaying] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [service, setService] = useState<ServiceOption>('General Consultation');
  const [otherNeed, setOtherNeed] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submittedSummary, setSubmittedSummary] = useState<{
    name: string;
    serviceLabel: string;
    location: string;
  } | null>(null);

  const bookingSectionRef = useRef<HTMLElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);
  const replayTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      replayTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const scrollToBooking = (options?: {
    focusField?: 'name' | 'phone';
    selectedService?: ServiceOption;
  }) => {
    setMobileMenuOpen(false);
    if (options?.selectedService) {
      setService(options.selectedService);
      if (submitted) {
        setSubmitted(false);
      }
    }
    bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      if (options?.focusField === 'phone') {
        phoneInputRef.current?.focus({ preventScroll: true });
      } else {
        nameInputRef.current?.focus({ preventScroll: true });
      }
    }, 350);
  };

  const handleReplayChat = () => {
    replayTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    replayTimersRef.current = [];
    setIsReplaying(true);
    setVisibleMessages(1);

    CHAT_CONVERSATION.slice(1).forEach((_, index) => {
      const timerId = window.setTimeout(() => {
        const nextCount = index + 2;
        setVisibleMessages(nextCount);
        if (nextCount === CHAT_CONVERSATION.length) {
          setIsReplaying(false);
        }
      }, (index + 1) * 700);
      replayTimersRef.current.push(timerId);
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedLocation = location.trim();
    const trimmedOther = otherNeed.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, '');

    if (!trimmedName) {
      setFormError('Please enter your full name.');
      nameInputRef.current?.focus();
      return;
    }

    if (phoneDigits.length < 7) {
      setFormError('Please enter a valid phone or WhatsApp number.');
      phoneInputRef.current?.focus();
      return;
    }

    if (!trimmedLocation) {
      setFormError('Please enter your location.');
      return;
    }

    if (service === 'Other' && !trimmedOther) {
      setFormError('Please tell us what you need so our team can assist you.');
      return;
    }

    setFormError('');
    setSubmittedSummary({
      name: trimmedName,
      serviceLabel: service === 'Other' ? `Other — ${trimmedOther}` : service,
      location: trimmedLocation,
    });
    setSubmitted(true);
  };

  const handleResetBooking = () => {
    setFullName('');
    setPhone('');
    setLocation('');
    setService('General Consultation');
    setOtherNeed('');
    setFormError('');
    setSubmitted(false);
    setSubmittedSummary(null);
  };

  return (
    <div id="top" className="min-h-screen bg-[#F4EDE0] text-[#14213D]">
      {/* 1. NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#14213D] text-[#F4EDE0] border-b border-[#F4EDE0]/15">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-8">
          <a
            href="#top"
            className="font-display text-[15px] font-bold tracking-tight text-[#F4EDE0] whitespace-nowrap shrink-0 sm:text-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4EDE0]"
          >
            Makokha Medical Centre
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#F4EDE0]/85"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#F4EDE0] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4EDE0]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollToBooking({ focusField: 'phone' })}
              className="inline-flex min-h-[40px] sm:min-h-[44px] items-center justify-center rounded-lg bg-[#FF6B5B] px-3 py-2 text-xs font-bold text-[#14213D] whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 active:scale-[0.98] sm:px-4 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4EDE0] cursor-pointer"
            >
              Book on WhatsApp
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#F4EDE0]/20 text-[#F4EDE0] md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4EDE0] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#F4EDE0]/15 bg-[#14213D] px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#F4EDE0] transition-colors hover:bg-[#F4EDE0]/10"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* TOP SAMPLE PRICES BAR (BELOW HEADER) */}
        <section
          aria-label="Clinic service fees"
          className="border-b border-[#14213D]/15 bg-[#FAF6EE]"
        >
          <div className="mx-auto max-w-6xl px-4 py-3.5 sm:px-6 sm:py-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-semibold tracking-wide text-[#14213D]/75">
                Standard Clinic Fees · SHA Accepted
              </p>
              <p className="text-xs text-[#14213D]/65">
                Tap any service to book on WhatsApp
              </p>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {SAMPLE_PRICES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() =>
                    scrollToBooking({
                      selectedService: item.bookingValue,
                      focusField: 'name',
                    })
                  }
                  className="flex min-h-[44px] flex-col justify-between rounded-lg border border-[#14213D]/15 bg-[#F4EDE0] px-3 py-2 text-left transition-colors hover:border-[#14213D]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D] cursor-pointer"
                >
                  <span className="truncate text-xs font-medium text-[#14213D]/80">
                    {item.label}
                  </span>
                  <span className="mt-0.5 text-sm font-bold text-[#14213D] tabular-nums">
                    {item.price}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 2. HERO */}
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy */}
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold tracking-wide text-[#14213D]/75">
                Makokha Medical Centre · Your Health is Our Priority
              </p>

              <h1 className="mt-4 max-w-2xl font-display text-[clamp(2.15rem,4.4vw,3.65rem)] font-bold leading-[1.08] tracking-tight text-[#14213D] [text-wrap:balance]">
                Book a doctor in seconds. Even after hours.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#14213D]/85 sm:text-lg">
                Makokha Medical Centre replies instantly on WhatsApp, checks if you use SHA, and
                books your slot - no waiting, no missed calls.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => scrollToBooking({ focusField: 'phone' })}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-lg bg-[#FF6B5B] px-6 py-3 text-base font-bold text-[#14213D] whitespace-nowrap transition-opacity hover:opacity-90 active:scale-[0.98] sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D] cursor-pointer"
                >
                  <MessageCircle className="h-5 w-5 shrink-0" aria-hidden={true} />
                  <span>Book on WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToBooking({ focusField: 'name' })}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-lg border border-[#14213D]/25 bg-transparent px-5 py-3 text-sm font-semibold text-[#14213D] whitespace-nowrap transition-colors hover:bg-[#14213D]/6 sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D] cursor-pointer"
                >
                  <span>WhatsApp Us</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden={true} />
                </button>
              </div>

              <div className="mt-6 border-t border-[#14213D]/15 pt-5">
                <p className="text-sm font-medium text-[#14213D]/80 tabular-nums">
                  4.8 rating <span aria-hidden="true" className="mx-1.5 text-[#14213D]/35">|</span>{' '}
                  24/7 Emergency Service{' '}
                  <span aria-hidden="true" className="mx-1.5 text-[#14213D]/35">|</span> Affordable,
                  patient-centered care
                </p>
              </div>
            </div>

            {/* WhatsApp Chat Mockup */}
            <div className="lg:col-span-5">
              <div
                aria-label="WhatsApp booking conversation example"
                className="mx-auto max-w-md overflow-hidden rounded-2xl border border-[#14213D]/20 bg-[#14213D] shadow-lg"
              >
                {/* Phone Chat Header */}
                <div className="flex items-center justify-between gap-3 bg-[#14213D] px-4 py-3.5 text-[#F4EDE0]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4EDE0] font-display text-sm font-bold text-[#14213D]"
                    >
                      MM
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#F4EDE0]">Makokha AI</p>
                      <p className="truncate text-xs text-[#F4EDE0]/75">
                        WhatsApp Booking · Replies 24/7
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-medium text-[#F4EDE0]/70 tabular-nums shrink-0">
                    10:42 PM
                  </span>
                </div>

                {/* Chat Thread */}
                <div className="bg-[#F4EDE0] px-4 py-5">
                  <div className="mb-4 text-center">
                    <span className="text-xs font-medium text-[#14213D]/60">
                      After-hours booking preview
                    </span>
                  </div>

                  <div className="space-y-3" aria-live="polite">
                    {CHAT_CONVERSATION.slice(0, visibleMessages).map((msg) => {
                      const isPatient = msg.sender === 'Patient';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isPatient ? 'items-end' : 'items-start'}`}
                        >
                          <span className="mb-1 px-1 text-[11px] font-semibold text-[#14213D]/65 tabular-nums">
                            {msg.time ? `${msg.sender} · ${msg.time}` : msg.sender}
                          </span>
                          <div
                            className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                              isPatient
                                ? 'rounded-tr-sm bg-[#14213D] text-[#F4EDE0]'
                                : 'rounded-tl-sm border border-[#14213D]/15 bg-[#FAF6EE] text-[#14213D]'
                            }`}
                          >
                            <p>{msg.text}</p>
                            {isPatient && (
                              <div className="mt-1 flex justify-end">
                                <CheckCheck
                                  className="h-3.5 w-3.5 text-[#F4EDE0]/70"
                                  aria-hidden={true}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Mockup Footer Bar */}
                <div className="flex items-center justify-between gap-3 border-t border-[#14213D]/15 bg-[#FAF6EE] px-4 py-3">
                  <span className="text-xs font-medium text-[#14213D]/70">
                    Confirmed in under a minute
                  </span>
                  <button
                    type="button"
                    onClick={handleReplayChat}
                    disabled={isReplaying}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold text-[#14213D] whitespace-nowrap transition-colors hover:bg-[#14213D]/10 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden={true} />
                    <span>{isReplaying ? 'Playing...' : 'Replay chat'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. SERVICES */}
        <section id="services" className="border-t border-[#14213D]/15 bg-[#F4EDE0] py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#14213D]/70">Clinical Services</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#14213D] sm:text-4xl [text-wrap:balance]">
                Care built around everyday community health.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#14213D]/80">
                Select any service below to request your preferred slot directly through our
                booking form.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
              {SERVICES.map((item) => {
                const IconComponent = item.icon;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() =>
                      scrollToBooking({
                        selectedService: item.bookingValue,
                        focusField: 'name',
                      })
                    }
                    className="group flex flex-col justify-between rounded-xl border border-[#14213D]/15 bg-[#FAF6EE] p-5 text-left transition-colors hover:border-[#14213D]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D] cursor-pointer"
                  >
                    <div>
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#14213D] text-[#F4EDE0]">
                        <IconComponent className="h-5 w-5" aria-hidden={true} />
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold leading-snug text-[#14213D]">
                        {item.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#14213D]/80">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#14213D]/75 transition-colors group-hover:text-[#14213D]">
                      <span>Request slot</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden={true} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. OUTREACH */}
        <section id="outreach" className="bg-[#14213D] py-14 text-[#F4EDE0] sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="text-sm font-semibold text-[#F4EDE0]/75">
                  Community Outreach · Partnered with Quinto&apos;s Health Foundation
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F4EDE0] sm:text-4xl [text-wrap:balance]">
                  Free health camps and preventive screening for the community.
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#F4EDE0]/85">
                  In partnership with Quinto&apos;s Health Foundation, Makokha Medical Centre brings
                  free screening for hypertension, diabetes, and prostate, cervical, and breast
                  cancer directly to community members who need early detection and practical
                  guidance.
                </p>
              </div>

              <div className="lg:col-span-4 lg:flex lg:justify-end">
                <button
                  type="button"
                  onClick={() =>
                    scrollToBooking({ selectedService: 'Other', focusField: 'phone' })
                  }
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-[#F4EDE0]/35 px-5 py-2.5 text-sm font-semibold text-[#F4EDE0] whitespace-nowrap transition-colors hover:bg-[#F4EDE0] hover:text-[#14213D] sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4EDE0] cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden={true} />
                  <span>WhatsApp Us</span>
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              <article className="rounded-xl bg-[#F4EDE0] p-6 text-[#14213D] sm:p-7">
                <p className="text-xs font-bold tracking-wide text-[#14213D]/70 tabular-nums">
                  1st–7th June
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-[#14213D]">
                  Free Service Week
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#14213D]/85 sm:text-base">
                  A full week of free community care at Makokha Medical Centre covering blood
                  pressure checks, general consultations, diabetes education, and family planning
                  services.
                </p>
                <div className="mt-5 border-t border-[#14213D]/15 pt-4 text-xs font-semibold text-[#14213D]/80">
                  Free BP check · General consultation · Diabetes education · Family planning
                </div>
              </article>

              <article className="rounded-xl bg-[#F4EDE0] p-6 text-[#14213D] sm:p-7">
                <p className="text-xs font-bold tracking-wide text-[#14213D]/70 tabular-nums">
                  25th December 2025 · With Quinto&apos;s Health Foundation
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-[#14213D]">
                  Free Health Camp
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#14213D]/85 sm:text-base">
                  Joint community health camp with Quinto&apos;s Health Foundation offering free
                  hypertension and diabetes checks alongside prostate, cervical, and breast cancer
                  screening.
                </p>
                <div className="mt-5 border-t border-[#14213D]/15 pt-4 text-xs font-semibold text-[#14213D]/80">
                  Hypertension · Diabetes · Prostate, cervical &amp; breast cancer screening
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 5. FOUNDERS */}
        <section id="founders" className="bg-[#F4EDE0] py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#14213D]/70">Clinical Leadership</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#14213D] sm:text-4xl [text-wrap:balance]">
                Founded by clinicians who serve the community first.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {FOUNDERS.map((founder) => (
                <article
                  key={founder.name}
                  className="rounded-xl border border-[#14213D]/15 bg-[#FAF6EE] p-6 sm:p-8"
                >
                  <div className="flex items-center gap-4">
                    <div
                      aria-hidden="true"
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#14213D] font-display text-xl font-bold text-[#F4EDE0]"
                    >
                      {founder.initials}
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#14213D] sm:text-2xl">
                        {founder.name}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[#14213D]/75">
                        {founder.role} <span aria-hidden="true">·</span> {founder.credential}
                      </p>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-[#14213D]/85 sm:text-base">
                    {founder.bio}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. BOOKING FORM */}
        <section
          id="book"
          ref={bookingSectionRef}
          className="scroll-mt-20 border-t border-[#14213D]/15 bg-[#F4EDE0] py-14 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              {/* Left Column Info */}
              <div className="lg:col-span-5">
                <p className="text-sm font-semibold text-[#14213D]/70">Fast WhatsApp Booking</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#14213D] sm:text-4xl [text-wrap:balance]">
                  Book Your Appointment
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#14213D]/80">
                  Leave your details and the service you need. Our team will confirm your
                  appointment slot and send reminders straight to your WhatsApp.
                </p>

                <ul className="mt-7 space-y-4 border-t border-[#14213D]/15 pt-6 text-sm text-[#14213D]/85">
                  <li className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#14213D]" aria-hidden={true} />
                    <span>Instant follow-up on WhatsApp, even after normal clinic hours.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#14213D]" aria-hidden={true} />
                    <span>SHA eligibility checked ahead of your visit so there are no delays.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#14213D]" aria-hidden={true} />
                    <span className="tabular-nums">
                      24/7 Emergency Service available when urgent care cannot wait.
                    </span>
                  </li>
                </ul>

                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => phoneInputRef.current?.focus()}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#14213D] px-5 py-2.5 text-sm font-semibold text-[#F4EDE0] whitespace-nowrap transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D] cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden={true} />
                    <span>WhatsApp Us</span>
                  </button>
                </div>
              </div>

              {/* Right Column Form Card */}
              <div className="lg:col-span-7">
                <div className="rounded-xl border border-[#14213D]/15 bg-[#FAF6EE] p-6 sm:p-8">
                  {submitted ? (
                    <div
                      role="status"
                      aria-live="polite"
                      className="rounded-lg bg-[#14213D] p-6 text-[#F4EDE0] sm:p-8"
                    >
                      <CheckCircle2 className="h-9 w-9 text-[#F4EDE0]" aria-hidden={true} />
                      <h3 className="mt-4 font-display text-2xl font-bold text-[#F4EDE0]">
                        Booking Request Received
                      </h3>
                      <p className="mt-3 text-base leading-relaxed text-[#F4EDE0]/90">
                        Thank you. We have received your booking and will confirm on WhatsApp
                        shortly.
                      </p>

                      {submittedSummary && (
                        <dl className="mt-6 space-y-2 border-t border-[#F4EDE0]/20 pt-5 text-sm text-[#F4EDE0]/85">
                          <div className="flex flex-wrap justify-between gap-2">
                            <dt className="text-[#F4EDE0]/65">Patient</dt>
                            <dd className="font-semibold text-[#F4EDE0]">
                              {submittedSummary.name}
                            </dd>
                          </div>
                          <div className="flex flex-wrap justify-between gap-2">
                            <dt className="text-[#F4EDE0]/65">Service</dt>
                            <dd className="font-semibold text-[#F4EDE0]">
                              {submittedSummary.serviceLabel}
                            </dd>
                          </div>
                          <div className="flex flex-wrap justify-between gap-2">
                            <dt className="text-[#F4EDE0]/65">Location</dt>
                            <dd className="font-semibold text-[#F4EDE0]">
                              {submittedSummary.location}
                            </dd>
                          </div>
                        </dl>
                      )}

                      <button
                        type="button"
                        onClick={handleResetBooking}
                        className="mt-7 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#F4EDE0]/35 px-4 py-2 text-sm font-semibold text-[#F4EDE0] transition-colors hover:bg-[#F4EDE0] hover:text-[#14213D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4EDE0] cursor-pointer"
                      >
                        Book another appointment
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-5">
                      {formError && (
                        <div
                          role="alert"
                          className="flex items-start gap-2.5 rounded-lg border border-[#14213D] bg-[#14213D]/8 px-4 py-3 text-sm font-medium text-[#14213D]"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden={true} />
                          <span>{formError}</span>
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="booking-full-name"
                          className="block text-sm font-semibold text-[#14213D]"
                        >
                          Full Name
                        </label>
                        <input
                          ref={nameInputRef}
                          id="booking-full-name"
                          name="fullName"
                          type="text"
                          required
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (formError) setFormError('');
                          }}
                          placeholder="Enter your full name"
                          className="mt-2 block min-h-[46px] w-full rounded-lg border border-[#14213D]/25 bg-[#F4EDE0] px-4 py-2.5 text-base text-[#14213D] placeholder:text-[#14213D]/45 focus:border-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#14213D]/25"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="booking-phone"
                          className="block text-sm font-semibold text-[#14213D]"
                        >
                          Phone / WhatsApp Number
                        </label>
                        <input
                          ref={phoneInputRef}
                          id="booking-phone"
                          name="phone"
                          type="tel"
                          required
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (formError) setFormError('');
                          }}
                          placeholder="Enter your WhatsApp number"
                          className="mt-2 block min-h-[46px] w-full rounded-lg border border-[#14213D]/25 bg-[#F4EDE0] px-4 py-2.5 text-base text-[#14213D] placeholder:text-[#14213D]/45 focus:border-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#14213D]/25"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="booking-location"
                          className="block text-sm font-semibold text-[#14213D]"
                        >
                          Location
                        </label>
                        <input
                          id="booking-location"
                          name="location"
                          type="text"
                          required
                          value={location}
                          onChange={(e) => {
                            setLocation(e.target.value);
                            if (formError) setFormError('');
                          }}
                          placeholder="Your estate, town, or area"
                          className="mt-2 block min-h-[46px] w-full rounded-lg border border-[#14213D]/25 bg-[#F4EDE0] px-4 py-2.5 text-base text-[#14213D] placeholder:text-[#14213D]/45 focus:border-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#14213D]/25"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="booking-service"
                          className="block text-sm font-semibold text-[#14213D]"
                        >
                          Service Needed
                        </label>
                        <select
                          id="booking-service"
                          name="service"
                          value={service}
                          onChange={(e) => {
                            setService(e.target.value as ServiceOption);
                            if (formError) setFormError('');
                          }}
                          className="mt-2 block min-h-[46px] w-full rounded-lg border border-[#14213D]/25 bg-[#F4EDE0] px-4 py-2.5 text-base text-[#14213D] focus:border-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#14213D]/25"
                        >
                          {SERVICE_DROPDOWN_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>

                      {service === 'Other' && (
                        <div>
                          <label
                            htmlFor="booking-other-need"
                            className="block text-sm font-semibold text-[#14213D]"
                          >
                            Please tell us what you need
                          </label>
                          <textarea
                            id="booking-other-need"
                            name="otherNeed"
                            rows={3}
                            required
                            value={otherNeed}
                            onChange={(e) => {
                              setOtherNeed(e.target.value);
                              if (formError) setFormError('');
                            }}
                            placeholder="Please tell us what you need"
                            className="mt-2 block w-full rounded-lg border border-[#14213D]/25 bg-[#F4EDE0] px-4 py-3 text-base text-[#14213D] placeholder:text-[#14213D]/45 focus:border-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#14213D]/25"
                          />
                        </div>
                      )}

                      <button
                        type="submit"
                        className="mt-2 inline-flex min-h-[50px] w-full items-center justify-center rounded-lg bg-[#FF6B5B] px-6 py-3 text-base font-bold text-[#14213D] whitespace-nowrap transition-opacity hover:opacity-90 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D] cursor-pointer"
                      >
                        Book Appointment
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. FOOTER */}
      <footer className="bg-[#14213D] text-[#F4EDE0]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-display text-lg font-bold text-[#F4EDE0]">
                Makokha Medical Centre
              </p>
              <p className="mt-1 text-sm text-[#F4EDE0]/80">Your Health is Our Priority</p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#F4EDE0]/80">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="transition-colors hover:text-[#F4EDE0] hover:underline underline-offset-4"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => scrollToBooking({ focusField: 'phone' })}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#F4EDE0]/30 px-3.5 py-1.5 text-sm font-semibold text-[#F4EDE0] whitespace-nowrap transition-colors hover:bg-[#F4EDE0] hover:text-[#14213D] cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" aria-hidden={true} />
                <span>WhatsApp Us</span>
              </button>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-2 border-t border-[#F4EDE0]/15 pt-6 text-xs text-[#F4EDE0]/70 sm:flex-row sm:items-center sm:justify-between">
            <p className="tabular-nums">
              Makokha Medical Centre - Your Health is Our Priority · 24/7 Emergency Service
            </p>
            <p>Demo website by Roki Automations.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
