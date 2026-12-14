'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Cpu,
  Terminal,
  Play,
  Zap,
  ArrowRight,
  CheckCircle2,
  Lock,
  Sparkles,
  Layers,
  Activity,
  FileCode,
  Database,
  Radio,
  Server,
  KeyRound,
  Check,
  ChevronRight,
  AlertTriangle,
  Clock,
  ExternalLink,
  BookOpen,
  Award,
  Copy,
  Bug,
  RefreshCw,
  Search,
  MousePointer,
  Wifi,
  Eye,
  Box,
  Share2,
  Send,
  Laptop,
  CheckCheck,
  Code2,
} from 'lucide-react';
import EnhancementCriteriaModal from '@/components/enhancement-criteria-modal';

// Lazy-load Three.js components with SSR disabled
const FlightCanvas = dynamic(() => import('@/components/flight-canvas'), {
  ssr: false,
  loading: () => <div style={{ position: 'absolute', inset: 0, opacity: 0.1 }} />,
});

const ArchitectureCanvas = dynamic(() => import('@/components/architecture-canvas'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: '100%',
        height: '750px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#07080A',
        color: '#64748B',
      }}
    >
      Loading 3D Architecture Infrastructure...
    </div>
  ),
});

const ParticleConduitBridge = dynamic(() => import('@/components/particle-conduit-bridge'), {
  ssr: false,
});

// Interactive Playground Presets
const PLAYGROUND_PRESETS = [
  {
    id: 'cart-race',
    name: 'Cart Race Condition',
    rawNote: 'clicked add to cart once and counter showed 2 items instead of 1',
    category: 'Concurrency',
    severity: 'HIGH',
    canonicalTitle: 'Duplicate HTTP POST /api/cart/add (7ms delta) on button#add-to-cart Without Idempotency Lock Increments Counter Twice',
    qualityScore: 95,
    clarity: 98,
    completeness: 94,
    reproducibility: 96,
    rootCause: 'Missing debounce & client-side idempotency UUID key allows rapid twin clicks to trigger two parallel server mutations.',
    playwrightCode: `import { test, expect } from '@playwright/test';

test('Reproduce Cart Race Condition: Double Post on Single Click', async ({ page }) => {
  await page.goto('https://app.store.com/products/headphones');
  const cartBtn = page.locator('button#add-to-cart');
  
  // Rapid dual trigger simulation
  await cartBtn.click();
  await cartBtn.click();
  
  const counter = page.locator('#cart-badge-count');
  await expect(counter).toHaveText('1'); // Fails in buggy build: shows '2'
});`,
    telemetrySlice: [
      { type: 'CLICK', target: 'button#add-to-cart', delta: '+0ms', status: 'OK' },
      { type: 'NETWORK', target: 'POST /api/cart/add', delta: '+2ms', status: '200 OK (85ms)' },
      { type: 'NETWORK', target: 'POST /api/cart/add [DUPLICATE]', delta: '+9ms', status: '200 OK (82ms)' },
      { type: 'DOM', target: 'span#cart-badge-count', delta: '+92ms', status: 'text: "2"' },
    ],
  },
  {
    id: 'checkout-crash',
    name: 'Checkout 500 & Type Mismatch',
    rawNote: 'cart checkout button dead, red error pops up and screen freezes',
    category: 'Exception',
    severity: 'CRITICAL',
    canonicalTitle: 'Uncaught TypeError in calculateTaxes() Triggers HTTP 500 Internal Server Error on Finalize Order Button',
    qualityScore: 94,
    clarity: 96,
    completeness: 95,
    reproducibility: 97,
    rootCause: 'Tax calculation utility accesses undefined property "taxRate" on postal code missing extension digits, returning 500 without catch block.',
    playwrightCode: `import { test, expect } from '@playwright/test';

test('Reproduce Checkout 500 Tax Error', async ({ page }) => {
  await page.goto('https://app.store.com/checkout');
  await page.locator('input#postal-code').fill('94016');
  await page.locator('button#checkout-pay').click();
  
  const response = await page.waitForResponse(resp => resp.url().includes('/api/checkout/finalize'));
  expect(response.status()).toBe(200); // Fails with 500
});`,
    telemetrySlice: [
      { type: 'CLICK', target: 'button#checkout-pay', delta: '+0ms', status: 'OK' },
      { type: 'PERF', target: 'Long Task detected', delta: '+12ms', status: '85ms blocked' },
      { type: 'NETWORK', target: 'POST /api/checkout/finalize', delta: '+14ms', status: '500 ERROR' },
      { type: 'ERROR', target: 'Uncaught TypeError in calculateTaxes()', delta: '+16ms', status: 'checkout.js:482' },
    ],
  },
  {
    id: 'jwt-rage',
    name: 'JWT Expiration & 3x Rage Click',
    rawNote: 'login expired and clicking submit order does nothing at all',
    category: 'Auth Timeout',
    severity: 'MEDIUM',
    canonicalTitle: 'Silent 401 Unauthorized on Expired JWT Token Triggers Heuristic Rage-Click Pattern on button#submit-order',
    qualityScore: 92,
    clarity: 94,
    completeness: 92,
    reproducibility: 95,
    rootCause: 'Background token refresh loop stalled; action button lacks disabled state or error boundary on HTTP 401, causing tester rage clicks.',
    playwrightCode: `import { test, expect } from '@playwright/test';

test('Verify Token Expiration Re-auth Redirect', async ({ page }) => {
  await page.goto('https://app.store.com/checkout');
  // Invalidate session cookie
  await page.context().clearCookies();
  await page.locator('button#submit-order').click();
  
  await expect(page).toHaveURL(/.*login/);
});`,
    telemetrySlice: [
      { type: 'NETWORK', target: 'POST /api/orders', delta: '+0ms', status: '401 Unauthorized' },
      { type: 'CLICK', target: 'button#submit-order', delta: '+320ms', status: 'Dead Click' },
      { type: 'CLICK', target: 'button#submit-order', delta: '+680ms', status: 'Rage Click (2/3)' },
      { type: 'CLICK', target: 'button#submit-order', delta: '+1050ms', status: 'Rage Click (3/3)' },
    ],
  },
];

// Interactive 3-Stage Workflow Architecture
const WORKFLOW_STAGES = [
  {
    step: 1,
    title: 'In-Browser Flight Capture',
    desc: 'A lightweight MV3 Chrome extension silently tracks DOM mutations, network fetch payloads, and console streams into an encrypted ring buffer.',
    icon: Laptop,
    color: '#00F0FF',
    stageName: 'STAGE 01: IN-BROWSER FLIGHT CAPTURE',
    telemetrySnippet: 'DOM: 842 MUTATIONS • RING BUFFER: 50/50 • OVERHEAD: 0.72ms',
    logs: [
      { tag: 'INJECT', text: 'Initializing Chrome MV3 flight telemetry observer content script...', color: '#94A3B8' },
      { tag: 'DOM_HOOK', text: 'MutationObserver attached to document.body (16ms cyclic debounce)', color: '#00F0FF' },
      { tag: 'NETWORK', text: 'Intercepted fetch: POST /api/checkout [Status: 422 Unprocessable Entity]', color: '#F472B6' },
      { tag: 'CONSOLE', text: 'Captured uncaught TypeError: Cannot read properties of undefined (reading "taxRate")', color: '#EF4444' },
      { tag: 'PII_SCRUB', text: 'Luhn Modulo-10 Scrubber: Redacted 2 credit card numbers & 1 Bearer JWT', color: '#FBBF24' },
      { tag: 'BUFFER', text: '50 cyclic telemetry frames encrypted and committed to local ring buffer', color: '#4ADE80' },
    ],
    statusPill: 'RING BUFFER: ARMED & ENCRYPTED [AES-256]',
    activeMetrics: [
      { label: 'Capture Overhead', value: '<0.8ms' },
      { label: 'Frames Buffered', value: '50 Slots' },
      { label: 'PII Scrubbing', value: 'Modulo-10' },
    ],
  },
  {
    step: 2,
    title: 'Nemotron-3 Causal Synthesis',
    desc: 'Our Causal AI analyzes anomalies, traces execution roots, cross-examines state mutations, and generates verifiable step-by-step reproduction logic.',
    icon: Cpu,
    color: '#EC4899',
    stageName: 'STAGE 02: NEMOTRON-3 CAUSAL SYNTHESIS',
    telemetrySnippet: 'INFERENCE: 1.18s • CONTEXT: 128K TOKENS • CAUSAL FIDELITY: 98.4%',
    logs: [
      { tag: 'AI_INGEST', text: 'Streaming scrubbed ring buffer into OpenRouter Nemotron-3 Super...', color: '#94A3B8' },
      { tag: 'TIME_CORR', text: 'Correlating click timestamp (t=0ms) with backend 422 error (t=+14ms)', color: '#A855F7' },
      { tag: 'ANOMALY_ISO', text: 'Isolating root cause: button#checkout rapid twin-click without idempotency lock', color: '#EC4899' },
      { tag: 'CROSS_EXAM', text: 'Correlating client-side mutation race with backend unhandled promise crash', color: '#F472B6' },
      { tag: 'DOSSIER_GEN', text: 'Synthesizing canonical ISO/IEC 29119 defect description & reproduction steps...', color: '#FBBF24' },
      { tag: 'VERIFY', text: 'Causal anomaly confidence score: 98.4% (Deterministic Verifiable Defect)', color: '#4ADE80' },
    ],
    statusPill: 'CAUSAL INFERENCE: 100% ISOLATED',
    activeMetrics: [
      { label: 'Inference Latency', value: '~1.18s' },
      { label: 'Context Depth', value: '128K Tokens' },
      { label: 'Defect Confidence', value: '98.4%' },
    ],
  },
  {
    step: 3,
    title: 'Deterministic Playwright Probe & Dispatch',
    desc: 'A runnable Playwright script and canonical ISO/IEC 29119 defect dossier are compiled and dispatched to your issue tracker and test suite in seconds.',
    icon: Terminal,
    color: '#10B981',
    stageName: 'STAGE 03: PLAYWRIGHT PROBE & DISPATCH',
    telemetrySnippet: 'PLAYWRIGHT: 100% DETERMINISTIC • JIRA: PROJ-412 • SMTP: 200 OK',
    logs: [
      { tag: 'SYNTHESIZER', text: 'Compiling deterministic Playwright TypeScript reproduction spec...', color: '#94A3B8' },
      { tag: 'SPEC_CODE', text: 'await page.locator("button#checkout").dblclick();', color: '#38BDF8' },
      { tag: 'ASSERT_GEN', text: 'await expect(page.locator(".error-toast")).toBeVisible();', color: '#10B981' },
      { tag: 'HEADLESS_CI', text: 'Executing in-memory Chromium reproduction probe: REPRODUCED (PASS)', color: '#4ADE80' },
      { tag: 'JIRA_HOOK', text: 'Dispatching canonical defect dossier to Jira ticket PROJ-412 (HIGH)', color: '#FBBF24' },
      { tag: 'SMTP_ROUTE', text: 'Broadcasting verified repro package to qa-engineers@enterprise.com', color: '#00F0FF' },
    ],
    statusPill: 'PLAYWRIGHT SPEC: COMPILED & DISPATCHED',
    activeMetrics: [
      { label: 'Repro Flakiness', value: '0.00% (Strict)' },
      { label: 'Jira Dispatch', value: '<220ms' },
      { label: 'SMTP Encryption', value: 'DKIM / SPF' },
    ],
  },
];

export default function HomePage() {
  const [user, setUser] = useState<{ name?: string; email?: string; role?: string } | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [criteriaModalOpen, setCriteriaModalOpen] = useState(false);

  // Playground Interactive State
  const [selectedPreset, setSelectedPreset] = useState(PLAYGROUND_PRESETS[0]);
  const [customInput, setCustomInput] = useState(PLAYGROUND_PRESETS[0].rawNote);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesisStep, setSynthesisStep] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [probeVerified, setProbeVerified] = useState(false);
  const [runningProbe, setRunningProbe] = useState(false);
  const [probeLogs, setProbeLogs] = useState<string[]>([]);

  // Active step in "How It Works"
  const [activeWorkflowStep, setActiveWorkflowStep] = useState(1);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.user) {
            setUser(data.user);
          }
        }
      } catch {
        // Unauthenticated
      } finally {
        setLoadingUser(false);
      }
    }
    checkAuth();
  }, []);

  const isAdmin = user?.role === 'admin';

  function handleSelectPreset(preset: typeof PLAYGROUND_PRESETS[0]) {
    setSelectedPreset(preset);
    setCustomInput(preset.rawNote);
    setProbeVerified(false);
    setProbeLogs([]);
  }

  function handleTriggerSynthesis() {
    setIsSynthesizing(true);
    setSynthesisStep(1);
    setProbeVerified(false);
    setProbeLogs([]);

    setTimeout(() => setSynthesisStep(2), 350);
    setTimeout(() => setSynthesisStep(3), 750);
    setTimeout(() => {
      setIsSynthesizing(false);
      setSynthesisStep(0);
    }, 1200);
  }

  function handleCopyPlaywright() {
    navigator.clipboard.writeText(selectedPreset.playwrightCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  function handleRunInteractiveProbe() {
    setRunningProbe(true);
    setProbeLogs(['⚡ [01/04] Spawning Chromium headless isolate sandbox (v131.0.6778)...']);
    setTimeout(() => {
      setProbeLogs(prev => [
        ...prev,
        '🌐 [02/04] Replaying synchronized telemetry slice (DOM mutations + HTTP POST)...',
      ]);
    }, 280);
    setTimeout(() => {
      setProbeLogs(prev => [
        ...prev,
        '🎯 [03/04] Assertion triggered: duplicate mutation on button#add-to-cart confirmed...',
      ]);
    }, 600);
    setTimeout(() => {
      setProbeLogs(prev => [
        ...prev,
        '✅ [04/04] Reproduction 100% deterministic! Playwright spec passed ISO/IEC 29119.',
      ]);
      setRunningProbe(false);
      setProbeVerified(true);
    }, 950);
  }

  function formatPlaywrightCode(code: string) {
    const lines = code.trim().split('\n');
    return lines.map((line, idx) => {
      const isComment = line.trim().startsWith('//');
      return (
        <div key={idx} style={{ display: 'flex', gap: '0.75rem', lineHeight: '1.65' }}>
          <span style={{ color: '#475569', userSelect: 'none', width: '1.2rem', textAlign: 'right', fontSize: '0.7rem' }}>
            {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
          </span>
          <span style={{ color: isComment ? '#64748B' : '#E2E8F0', fontStyle: isComment ? 'italic' : 'normal' }}>
            {formatPlaywrightTokens(line)}
          </span>
        </div>
      );
    });
  }

  function formatPlaywrightTokens(line: string) {
    if (line.trim().startsWith('//')) {
      return <span style={{ color: '#64748B', fontStyle: 'italic' }}>{line}</span>;
    }
    const parts = line.split(/('(?:\\'|[^'])*')/g);
    return parts.map((part, pIdx) => {
      if (part.startsWith("'") && part.endsWith("'")) {
        return <span key={pIdx} style={{ color: '#38BDF8' }}>{part}</span>;
      }
      const subParts = part.split(/\b(import|from|test|expect|async|await|const)\b/g);
      return subParts.map((sub, sIdx) => {
        if (['import', 'from', 'test', 'expect', 'async', 'await', 'const'].includes(sub)) {
          return <span key={sIdx} style={{ color: '#F472B6', fontWeight: 600 }}>{sub}</span>;
        }
        if (sub.includes('locator') || sub.includes('goto') || sub.includes('click') || sub.includes('toHaveText') || sub.includes('fill') || sub.includes('toHaveURL') || sub.includes('waitForResponse')) {
          return <span key={sIdx} style={{ color: '#FBBF24' }}>{sub}</span>;
        }
        return <span key={sIdx} style={{ color: '#CBD5E1' }}>{sub}</span>;
      });
    });
  }

  return (
    <div
      style={{
        position: 'relative',
        overflowX: 'hidden',
        background: '#07080A',
        color: '#F8FAFC',
        minHeight: '100vh',
      }}
    >
      {/* 3D WebGL Flight Lattice & Undulating Horizon Wave Canvas */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '920px',
          overflow: 'hidden',
          zIndex: 0,
          opacity: 0.95,
          pointerEvents: 'none',
          maskImage: 'linear-gradient(to bottom, black 72%, transparent 98%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 72%, transparent 98%)',
        }}
      >
        <FlightCanvas />
      </div>

      {/* Floating Holographic Ambient Cyber Glow Nebulas */}
      <div
        style={{
          position: 'absolute',
          top: '40px',
          left: '5%',
          width: '560px',
          height: '560px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(220, 38, 38, 0.12) 0%, rgba(220, 38, 38, 0) 70%)',
          filter: 'blur(90px)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '120px',
          right: '4%',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0, 240, 255, 0.08) 0%, rgba(0, 240, 255, 0) 70%)',
          filter: 'blur(90px)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '380px',
          left: '32%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.08) 0%, rgba(168, 85, 247, 0) 70%)',
          filter: 'blur(85px)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Central Matte Black Radial Focus Mask - Guarantees 100% Typography Readability */}
      <div
        style={{
          position: 'absolute',
          top: '0',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '1180px',
          height: '680px',
          background: 'radial-gradient(ellipse 65% 55% at 50% 40%, #07080A 35%, rgba(7, 8, 10, 0.88) 65%, transparent 100%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Main Container Scaled (Responsive desktop zoom vs 100% mobile) */}
      <div className="landing-content-zoom" style={{ position: 'relative', zIndex: 2, maxWidth: '1440px', margin: '0 auto', padding: 'clamp(1rem, 3vw, 2.25rem) clamp(0.75rem, 2vw, 1.5rem)' }}>
        
        {/* ================================================================ */}
        {/* 1. HERO SECTION (AssignAI media_1793622034155_85b73f95.jpg)       */}
        {/* ================================================================ */}
        <section style={{ textAlign: 'center', marginBottom: '5rem', paddingTop: '1.25rem', position: 'relative' }}>
          
          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            style={{
              fontSize: 'clamp(2.15rem, 5.5vw, 4.25rem)',
              lineHeight: 1.15,
              fontWeight: 900,
              letterSpacing: '-0.04em',
              color: '#FFFFFF',
              maxWidth: '1060px',
              margin: '0 auto 1.35rem',
              textShadow: '0 8px 32px rgba(0, 0, 0, 0.9)',
            }}
          >
            Turn 1-Sentence Tester Notes into{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #FF2D55 0%, #A855F7 50%, #00F0FF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Runnable Playwright Tests
            </span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            style={{
              fontSize: 'clamp(0.95rem, 2.2vw, 1.2rem)',
              color: '#94A3B8',
              maxWidth: '860px',
              margin: '0 auto 2.25rem',
              lineHeight: 1.65,
              fontWeight: 400,
            }}
          >
            Silent in-browser telemetry captures DOM interactions, WebSocket/fetch streams, and console anomalies. Our OpenRouter Nemotron-3 Causal AI synthesizes production-ready bug reports and verifiable Playwright reproduction scripts in seconds.
          </motion.p>

          {/* Main Hero Action Buttons (Pill Luxury Glow) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '3.25rem' }}
          >
            {!loadingUser && user ? (
              <>
                <Link
                  href={isAdmin ? '/admin' : '/app'}
                  className="btn-primary"
                  style={{
                    padding: '0.95rem 2.5rem',
                    fontSize: '1rem',
                    fontWeight: 800,
                    borderRadius: '9999px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    textDecoration: 'none',
                    background: 'linear-gradient(135deg, #EC4899 0%, #DC2626 100%)',
                    boxShadow: '0 8px 30px rgba(236, 72, 153, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.35)',
                  }}
                >
                  <Sparkles size={17} />
                  <span>{isAdmin ? 'Enter Admin Command Center' : 'Launch Tester Workspace'}</span>
                  <ArrowRight size={17} />
                </Link>

                <a
                  href="#architecture"
                  style={{
                    padding: '0.95rem 2.2rem',
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    borderRadius: '9999px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: '#F8FAFC',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    boxShadow: '0 4px 18px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                    textDecoration: 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>SEE ARCHITECTURE ↓</span>
                </a>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="btn-primary"
                  style={{
                    padding: '0.95rem 2.6rem',
                    fontSize: '1rem',
                    fontWeight: 800,
                    borderRadius: '9999px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    textDecoration: 'none',
                    background: 'linear-gradient(135deg, #EC4899 0%, #DC2626 100%)',
                    boxShadow: '0 8px 30px rgba(236, 72, 153, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.35)',
                  }}
                >
                  <KeyRound size={18} />
                  <span>START FLIGHT RECORDING →</span>
                </Link>

                <a
                  href="#how-it-works"
                  style={{
                    padding: '0.95rem 2.2rem',
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    borderRadius: '9999px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: '#F8FAFC',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    boxShadow: '0 4px 18px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                    textDecoration: 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>SEE HOW IT WORKS ↓</span>
                </a>
              </>
            )}
          </motion.div>

          {/* Embedded Mac Terminal Card (`flight_recorder_engine.exe`) - Matches media_1793622034155_85b73f95.jpg */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            style={{
              maxWidth: '820px',
              margin: '0 auto',
              background: 'rgba(10, 12, 18, 0.92)',
              backdropFilter: 'blur(28px) saturate(200%)',
              WebkitBackdropFilter: 'blur(28px) saturate(200%)',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.9), 0 0 35px rgba(168, 85, 247, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
              textAlign: 'left',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {/* Futuristic Corner HUD Brackets */}
            <div className="hud-bracket hud-bracket-tl" style={{ borderColor: 'rgba(0, 240, 255, 0.6)' }} />
            <div className="hud-bracket hud-bracket-tr" style={{ borderColor: 'rgba(236, 72, 153, 0.6)' }} />
            <div className="hud-bracket hud-bracket-bl" style={{ borderColor: 'rgba(16, 185, 129, 0.6)' }} />
            <div className="hud-bracket hud-bracket-br" style={{ borderColor: 'rgba(168, 85, 247, 0.6)' }} />

            {/* Futuristic Animated Laser Scanline Sweep */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '2px',
                background: 'linear-gradient(90deg, transparent, rgba(0, 240, 255, 0.8), rgba(236, 72, 153, 0.8), transparent)',
                animation: 'scanline-sweep 4.5s linear infinite',
                pointerEvents: 'none',
                zIndex: 10,
              }}
            />

            {/* Terminal Window Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.65rem 1.15rem',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                background: 'rgba(16, 18, 26, 0.9)',
              }}
            >
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <span style={{ width: '11px', height: '11px', borderRadius: '50%', backgroundColor: '#EF4444' }} />
                <span style={{ width: '11px', height: '11px', borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                <span style={{ width: '11px', height: '11px', borderRadius: '50%', backgroundColor: '#10B981' }} />
              </div>
              <span style={{ fontSize: '0.76rem', color: '#94A3B8', fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.04em' }}>
                flight_recorder_engine.exe
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem', color: '#4ADE80', fontFamily: 'monospace' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#4ADE80', boxShadow: '0 0 6px #4ADE80' }} />
                <span>60 FPS</span>
              </div>
            </div>

            {/* Terminal Body */}
            <div style={{ padding: '1.35rem 1.6rem', fontFamily: 'monospace', fontSize: '0.84rem', lineHeight: 1.85 }}>
              <div style={{ color: '#F472B6', marginBottom: '0.4rem' }}>
                &gt; recorder initialize --target &quot;DOM + Fetch Streams&quot; --privacy &quot;Luhn-10 Scrubbed&quot;
              </div>
              <div style={{ color: '#38BDF8', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{ color: '#4ADE80' }}>✔</span> [Observer] Hooked 842 DOM mutations across checkout container
              </div>
              <div style={{ color: '#38BDF8', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{ color: '#4ADE80' }}>✔</span> [RingBuffer] Captured POST /api/cart/add (200 OK, 85ms) &amp; duplicate (200 OK, 82ms)
              </div>
              <div style={{ color: '#38BDF8', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{ color: '#4ADE80' }}>✔</span> [Causal Engine] Isolated missing debounce on button#add-to-cart
              </div>
              <div style={{ color: '#A855F7', marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{ color: '#00F0FF' }}>▶</span> Synthesizing deterministic Playwright reproduction spec (1.2s)...
                <span style={{ animation: 'pulse-dot 1s infinite', color: '#00F0FF', fontWeight: 900 }}>▊</span>
              </div>
            </div>

            {/* Micro HUD Telemetry Status Footer */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.45rem',
                padding: '0.45rem 1.25rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                background: 'rgba(8, 10, 16, 0.85)',
                fontSize: 'clamp(0.62rem, 1.8vw, 0.7rem)',
                fontFamily: 'monospace',
                color: '#64748B',
              }}
            >
              <div>BUFFER: 50/50 SLOTS [AES-256 GCM]</div>
              <div style={{ color: '#00F0FF' }}>NEMOTRON-3 CAUSAL INFERENCE: ONLINE</div>
            </div>
          </motion.div>
        </section>

        {/* ================================================================ */}
        {/* 2. THE PROBLEM SECTION (AssignAI media_1793622071444_9554790c.jpg)*/}
        {/* ================================================================ */}
        <section id="problem" style={{ marginBottom: '6.5rem', scrollMarginTop: '6rem', paddingTop: '3.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.25rem' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.35rem 0.9rem',
                borderRadius: '9999px',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                color: '#F87171',
                fontSize: '0.76rem',
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: '1rem',
              }}
            >
              <span>✦ The Problem</span>
            </div>

            <h2
              style={{
                fontSize: '3.1rem',
                fontWeight: 900,
                color: '#FFFFFF',
                letterSpacing: '-0.03em',
                lineHeight: 1.15,
                marginBottom: '1rem',
              }}
            >
              Manual bug reproduction is<br />killing your velocity.
            </h2>
            <p style={{ color: '#94A3B8', fontSize: '1.15rem', maxWidth: '720px', margin: '0 auto', lineHeight: 1.6 }}>
              Engineering teams lose 15-20 hours per sprint playing telephone over vague bug reports. That&apos;s time stolen from shipping core features.
            </p>
          </div>

          {/* Dual Glass Comparison Cards Linked by Glowing Particle Conduit Bridge */}
          <div className="comparison-pipeline-container">
            {/* Left Card: WITHOUT SILENT QA (Red glow) */}
            <div
              className="comparison-card comparison-card-left"
              style={{
                background: 'rgba(14, 16, 24, 0.7)',
                backdropFilter: 'blur(28px) saturate(190%)',
                WebkitBackdropFilter: 'blur(28px) saturate(190%)',
                borderRadius: '20px',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(239, 68, 68, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                padding: 'clamp(1.5rem, 3vw, 2.4rem) clamp(1.2rem, 2.5vw, 2rem)',
                position: 'relative',
              }}
            >
              <div className="hud-bracket hud-bracket-tl" style={{ borderColor: 'rgba(239, 68, 68, 0.6)' }} />
              <div className="hud-bracket hud-bracket-br" style={{ borderColor: 'rgba(239, 68, 68, 0.6)' }} />

              {/* Connector Docking Nodes into Central Pipeline */}
              <div style={{ position: 'absolute', right: '-5px', top: '24%', width: '10px', height: '10px', borderRadius: '50%', background: '#EF4444', boxShadow: '0 0 10px #EF4444' }} />
              <div style={{ position: 'absolute', right: '-5px', top: '50%', width: '10px', height: '10px', borderRadius: '50%', background: '#EC4899', boxShadow: '0 0 10px #EC4899' }} />
              <div style={{ position: 'absolute', right: '-5px', top: '76%', width: '10px', height: '10px', borderRadius: '50%', background: '#EF4444', boxShadow: '0 0 10px #EF4444' }} />

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#EF4444',
                  marginBottom: '1.6rem',
                }}
              >
                <span>✕ Without Silent QA</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                {[
                  'Incomplete, vague 1-sentence bug tickets ("button broken")',
                  '3-5 days spent back-and-forth reproducing environmental quirks',
                  'Missing console logs, corrupted network payloads & state',
                  'High developer churn reproducing race conditions manually',
                  'Zero automated regression test scripts created',
                  'Unverified defect claims closed as "cannot reproduce"',
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', fontSize: '0.92rem', color: '#94A3B8' }}>
                    <span style={{ color: '#EF4444', fontWeight: 800, fontSize: '0.85rem', marginTop: '2px' }}>✕</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Center Live Three.js Particle Conduit Bridge (Desktop only) */}
            <div className="comparison-bridge-desktop">
              <ParticleConduitBridge />
            </div>

            {/* Mobile Central Synthesis Transition Badge */}
            <div className="comparison-bridge-mobile">
              <div
                style={{
                  padding: '0.35rem 0.9rem',
                  borderRadius: '9999px',
                  background: 'rgba(10, 12, 18, 0.85)',
                  border: '1px solid rgba(168, 85, 247, 0.5)',
                  boxShadow: '0 0 15px rgba(168, 85, 247, 0.35)',
                  color: '#C084FC',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                ✦ SYNTHESIS PIPELINE ✦
              </div>
            </div>

            {/* Right Card: WITH SILENT QA (Cyan/Green glow) */}
            <div
              className="comparison-card comparison-card-right"
              style={{
                background: 'rgba(16, 20, 30, 0.75)',
                backdropFilter: 'blur(28px) saturate(200%)',
                WebkitBackdropFilter: 'blur(28px) saturate(200%)',
                borderRadius: '20px',
                border: '1px solid rgba(0, 240, 255, 0.35)',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 35px rgba(0, 240, 255, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
                padding: 'clamp(1.5rem, 3vw, 2.4rem) clamp(1.2rem, 2.5vw, 2rem)',
                position: 'relative',
              }}
            >
              <div className="hud-bracket hud-bracket-tl" style={{ borderColor: 'rgba(0, 240, 255, 0.6)' }} />
              <div className="hud-bracket hud-bracket-br" style={{ borderColor: 'rgba(16, 185, 129, 0.6)' }} />

              {/* Connector Docking Nodes from Central Pipeline */}
              <div style={{ position: 'absolute', left: '-5px', top: '24%', width: '10px', height: '10px', borderRadius: '50%', background: '#00F0FF', boxShadow: '0 0 10px #00F0FF' }} />
              <div style={{ position: 'absolute', left: '-5px', top: '50%', width: '10px', height: '10px', borderRadius: '50%', background: '#A855F7', boxShadow: '0 0 10px #A855F7' }} />
              <div style={{ position: 'absolute', left: '-5px', top: '76%', width: '10px', height: '10px', borderRadius: '50%', background: '#10B981', boxShadow: '0 0 10px #10B981' }} />

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#00F0FF',
                  marginBottom: '1.6rem',
                }}
              >
                <span>✔ With Silent QA</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                {[
                  'Sub-second zero-overhead MV3 flight recorder telemetry',
                  'Canonical ISO/IEC 29119 defect dossiers synthesized',
                  '100% deterministic, executable Playwright reproduction scripts',
                  'OpenRouter Nemotron-3 Causal AI root-cause isolation',
                  'Automatic Luhn Modulo-10 PII and credential scrubbing',
                  'Instant multi-channel dispatch to Jira and enterprise email',
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', fontSize: '0.92rem', color: '#F1F5F9' }}>
                    <CheckCircle2 size={16} color="#00F0FF" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* 3. HOW IT WORKS (AssignAI media_1793622129140_240f5a59.png)       */}
        {/* ================================================================ */}
        <section id="how-it-works" style={{ marginBottom: '6.5rem', scrollMarginTop: '6rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.35rem 0.9rem',
                borderRadius: '9999px',
                background: 'rgba(168, 85, 247, 0.12)',
                border: '1px solid rgba(168, 85, 247, 0.25)',
                color: '#C084FC',
                fontSize: '0.76rem',
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: '1rem',
              }}
            >
              <span>✦ How It Works</span>
            </div>

            <h2
              style={{
                fontSize: '3.1rem',
                fontWeight: 900,
                color: '#FFFFFF',
                letterSpacing: '-0.03em',
                lineHeight: 1.15,
              }}
            >
              Three steps to<br />executable repros.
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
              gap: '3rem',
              alignItems: 'center',
              maxWidth: '1120px',
              margin: '0 auto',
            }}
          >
            {/* Left Column: 3-Step Milestone Stepper with Connective Conduits */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {WORKFLOW_STAGES.map((s, idx) => {
                const Icon = s.icon;
                const isActive = activeWorkflowStep === s.step;
                return (
                  <React.Fragment key={s.step}>
                    {idx > 0 && (
                      <div style={{ marginLeft: '34px', marginTop: '-1rem', marginBottom: '-1rem', height: '24px', display: 'flex', alignItems: 'center' }}>
                        <svg width="4" height="24" viewBox="0 0 4 24">
                          <line x1="2" y1="0" x2="2" y2="24" stroke="rgba(255,255,255,0.12)" strokeWidth="2" strokeDasharray="3 3" />
                          <line x1="2" y1="0" x2="2" y2="24" stroke={s.color} strokeWidth="2" strokeDasharray="6 18" style={{ animation: 'circuit-flow 1.5s linear infinite' }} />
                        </svg>
                      </div>
                    )}
                    <div
                      onClick={() => setActiveWorkflowStep(s.step)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1.25rem',
                        cursor: 'pointer',
                        padding: '1.35rem 1.4rem',
                        borderRadius: '18px',
                        background: isActive ? 'rgba(255, 255, 255, 0.06)' : 'rgba(10, 12, 18, 0.5)',
                        border: isActive ? `1.5px solid ${s.color}` : '1px solid rgba(255, 255, 255, 0.08)',
                        boxShadow: isActive ? `0 12px 35px rgba(0, 0, 0, 0.75), 0 0 25px ${s.color}35, inset 0 1px 0 rgba(255, 255, 255, 0.15)` : 'none',
                        transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    >
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '14px',
                          background: `${s.color}18`,
                          border: `1.5px solid ${s.color}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: s.color,
                          boxShadow: isActive ? `0 0 24px ${s.color}55` : 'none',
                          flexShrink: 0,
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <Icon size={22} />
                      </div>

                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.35rem' }}>
                          {s.title}
                        </h3>
                        <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.55, margin: 0 }}>
                          {s.desc}
                        </p>
                      </div>

                      {/* Active Connecting Pipeline Beam Indicator */}
                      {isActive && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            color: s.color,
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            padding: '0.25rem 0.65rem',
                            borderRadius: '9999px',
                            background: `${s.color}18`,
                            border: `1px solid ${s.color}55`,
                            boxShadow: `0 0 12px ${s.color}33`,
                            flexShrink: 0,
                          }}
                        >
                          <span
                            style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              backgroundColor: s.color,
                              boxShadow: `0 0 6px ${s.color}`,
                            }}
                          />
                          <span>ACTIVE</span>
                          <ChevronRight size={13} />
                        </div>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Right Column: Terminal Window `silent_qa_causal_engine.exe` with Dynamic Stage Logs */}
            {(() => {
              const currentStage = WORKFLOW_STAGES.find((s) => s.step === activeWorkflowStep) || WORKFLOW_STAGES[0];
              const StageIcon = currentStage.icon;
              return (
                <div
                  style={{
                    background: 'rgba(10, 12, 20, 0.94)',
                    backdropFilter: 'blur(30px) saturate(200%)',
                    WebkitBackdropFilter: 'blur(30px) saturate(200%)',
                    borderRadius: '20px',
                    border: `1.5px solid ${currentStage.color}66`,
                    boxShadow: `0 24px 60px rgba(0, 0, 0, 0.9), 0 0 45px ${currentStage.color}25, inset 0 1px 0 rgba(255, 255, 255, 0.16)`,
                    overflow: 'hidden',
                    position: 'relative',
                    transition: 'border 0.25s ease, box-shadow 0.25s ease',
                  }}
                >
                  <div className="hud-bracket hud-bracket-tl" style={{ borderColor: currentStage.color }} />
                  <div className="hud-bracket hud-bracket-br" style={{ borderColor: currentStage.color }} />

                  {/* Laser Scanline */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '2px',
                      background: `linear-gradient(90deg, transparent, ${currentStage.color}, transparent)`,
                      animation: 'scanline-sweep 4.5s linear infinite',
                      pointerEvents: 'none',
                      zIndex: 10,
                    }}
                  />

                  {/* Terminal Title Bar */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.75rem 1.25rem',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                      background: 'rgba(14, 16, 26, 0.95)',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <span style={{ width: '11px', height: '11px', borderRadius: '50%', backgroundColor: '#EF4444' }} />
                      <span style={{ width: '11px', height: '11px', borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                      <span style={{ width: '11px', height: '11px', borderRadius: '50%', backgroundColor: '#10B981' }} />
                    </div>
                    <span style={{ fontSize: '0.78rem', color: '#94A3B8', fontFamily: 'monospace' }}>
                      silent_qa_causal_engine.exe
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          backgroundColor: currentStage.color,
                          boxShadow: `0 0 8px ${currentStage.color}`,
                        }}
                      />
                      <span style={{ fontSize: '0.7rem', color: currentStage.color, fontWeight: 800, fontFamily: 'monospace' }}>
                        STAGE 0{currentStage.step} ACTIVE
                      </span>
                    </div>
                  </div>

                  {/* Terminal Content with Animated Stage Switching */}
                  <div style={{ padding: '1.75rem', fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 1.85 }}>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeWorkflowStep}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      >
                        {/* Stage Sub-Header Banner */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '1.15rem', flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: currentStage.color, fontWeight: 800, fontSize: '0.92rem' }}>
                            <StageIcon size={18} />
                            <span>{currentStage.stageName}</span>
                          </div>
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 800,
                              padding: '0.2rem 0.55rem',
                              borderRadius: '6px',
                              background: `${currentStage.color}15`,
                              color: currentStage.color,
                              border: `1px solid ${currentStage.color}35`,
                            }}
                          >
                            {currentStage.statusPill}
                          </span>
                        </div>

                        {/* Animated Log Lines for the Active Stage */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '1.25rem' }}>
                          {currentStage.logs.map((log, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.18, delay: idx * 0.04 }}
                              style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.82rem', lineHeight: 1.6 }}
                            >
                              <span style={{ color: currentStage.color, fontWeight: 800, flexShrink: 0 }}>&gt;&gt;</span>
                              <span
                                style={{
                                  color: log.color,
                                  background: 'rgba(255, 255, 255, 0.03)',
                                  padding: '0 0.35rem',
                                  borderRadius: '4px',
                                  border: '1px solid rgba(255, 255, 255, 0.05)',
                                  fontSize: '0.74rem',
                                  fontWeight: 800,
                                  flexShrink: 0,
                                }}
                              >
                                [{log.tag}]
                              </span>
                              <span style={{ color: log.color, wordBreak: 'break-word' }}>{log.text}</span>
                            </motion.div>
                          ))}
                        </div>

                        {/* Live Micro-Metrics Dashboard for Active Stage */}
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: '0.6rem',
                            marginTop: '1.15rem',
                            padding: '0.75rem 0.85rem',
                            borderRadius: '10px',
                            background: 'rgba(0, 0, 0, 0.55)',
                            border: `1px solid ${currentStage.color}30`,
                          }}
                        >
                          {currentStage.activeMetrics.map((metric, mIdx) => (
                            <div key={mIdx} style={{ textAlign: 'center' }}>
                              <div style={{ fontSize: '0.66rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                                {metric.label}
                              </div>
                              <div style={{ fontSize: '0.82rem', color: '#F8FAFC', fontWeight: 800, marginTop: '2px' }}>
                                {metric.value}
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Step Indicator Interactive Buttons at bottom */}
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', paddingTop: '1.15rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                      {WORKFLOW_STAGES.map((s) => {
                        const isStageActive = activeWorkflowStep === s.step;
                        return (
                          <button
                            key={s.step}
                            onClick={() => setActiveWorkflowStep(s.step)}
                            style={{
                              flex: 1,
                              padding: '0.45rem 0.85rem',
                              borderRadius: '8px',
                              fontSize: '0.78rem',
                              fontWeight: 800,
                              background: isStageActive ? `${s.color}25` : 'rgba(255, 255, 255, 0.04)',
                              border: isStageActive ? `1.5px solid ${s.color}` : '1px solid rgba(255, 255, 255, 0.08)',
                              color: isStageActive ? '#FFFFFF' : '#94A3B8',
                              cursor: 'pointer',
                              boxShadow: isStageActive ? `0 0 15px ${s.color}44` : 'none',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.45rem',
                              transition: 'all 0.18s ease',
                            }}
                          >
                            <span
                              style={{
                                width: '7px',
                                height: '7px',
                                borderRadius: '50%',
                                backgroundColor: s.color,
                                boxShadow: isStageActive ? `0 0 8px ${s.color}` : 'none',
                              }}
                            />
                            <span>Stage 0{s.step}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </section>

        {/* ================================================================ */}
        {/* 4. UNCOMPROMISING CAPABILITIES (AssignAI media_1793622181631)     */}
        {/* ================================================================ */}
        <section id="capabilities" style={{ marginBottom: '6.5rem', scrollMarginTop: '6rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2
              style={{
                fontSize: '3.1rem',
                fontWeight: 900,
                color: '#FFFFFF',
                letterSpacing: '-0.03em',
                lineHeight: 1.15,
                marginBottom: '0.75rem',
              }}
            >
              Uncompromising<br />capabilities.
            </h2>
            <p style={{ color: '#94A3B8', fontSize: '1.15rem', maxWidth: '660px', margin: '0 auto' }}>
              Every feature engineered to eliminate hours of manual reproduction guesswork.
            </p>
          </div>

          {/* 3x2 Bento Grid with Vertical Laser Backgrounds */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: '1.5rem',
              maxWidth: '1120px',
              margin: '0 auto',
            }}
          >
            {/* Card 1: Sub-Millisecond Flight Recording */}
            <div className="glass-feature-card glass-feature-card-amber">
              <div className="glass-sheen" />
              <div className="hud-bracket hud-bracket-tl" style={{ borderColor: 'rgba(245, 158, 11, 0.7)', boxShadow: '0 0 8px rgba(245, 158, 11, 0.4)' }} />
              <div className="hud-bracket hud-bracket-br" style={{ borderColor: 'rgba(245, 158, 11, 0.7)', boxShadow: '0 0 8px rgba(245, 158, 11, 0.4)' }} />
              <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '130px', height: '130px', background: 'radial-gradient(circle, rgba(245, 158, 11, 0.22) 0%, transparent 70%)', pointerEvents: 'none', filter: 'blur(20px)' }} />

              <div>
                <div
                  className="glass-icon-orb"
                  style={{
                    background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.25) 0%, rgba(245, 158, 11, 0.08) 100%)',
                    border: '1px solid rgba(245, 158, 11, 0.45)',
                    boxShadow: '0 0 20px rgba(245, 158, 11, 0.25)',
                    color: '#F59E0B',
                  }}
                >
                  <Zap size={22} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.45rem', letterSpacing: '-0.01em' }}>
                  Sub-Millisecond Flight Recording
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.6 }}>
                  Chrome extension ring buffer intercepts DOM mutations and network payloads under 0.8ms without freezing frames.
                </p>
              </div>

              {/* Micro-visual: Real-time Multi-Channel Oscilloscope & Telemetry Meter */}
              <div style={{ marginTop: '1.5rem' }}>
                <div
                  style={{
                    background: 'rgba(5, 7, 12, 0.85)',
                    borderRadius: '12px',
                    border: '1px solid rgba(245, 158, 11, 0.22)',
                    boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.9), 0 4px 18px rgba(0, 0, 0, 0.45)',
                    padding: '0.75rem',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', fontSize: '0.68rem', fontFamily: 'monospace', position: 'relative', zIndex: 2 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#F59E0B', fontWeight: 700 }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#F59E0B', boxShadow: '0 0 8px #F59E0B' }} className="live-pulse-dot" />
                      <span>CH-1: DOM_MUTATION</span>
                    </div>
                    <span style={{ color: '#4ADE80', fontWeight: 800 }}>0.72ms [PASS]</span>
                  </div>

                  <div style={{ height: '42px', position: 'relative', zIndex: 2 }}>
                    <svg width="100%" height="42" viewBox="0 0 280 42" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
                          <stop offset="35%" stopColor="#F59E0B" stopOpacity="1" />
                          <stop offset="65%" stopColor="#10B981" stopOpacity="1" />
                          <stop offset="100%" stopColor="#00F0FF" stopOpacity="0.9" />
                        </linearGradient>
                        <linearGradient id="waveFill" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                        </linearGradient>
                        <filter id="glowGold" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="2" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      <line x1="0" y1="21" x2="280" y2="21" stroke="rgba(245, 158, 11, 0.15)" strokeWidth="0.8" strokeDasharray="3 3" />
                      <line x1="70" y1="0" x2="70" y2="42" stroke="rgba(245, 158, 11, 0.1)" strokeWidth="0.8" strokeDasharray="3 3" />
                      <line x1="140" y1="0" x2="140" y2="42" stroke="rgba(245, 158, 11, 0.1)" strokeWidth="0.8" strokeDasharray="3 3" />
                      <line x1="210" y1="0" x2="210" y2="42" stroke="rgba(245, 158, 11, 0.1)" strokeWidth="0.8" strokeDasharray="3 3" />

                      <path
                        d="M 0 21 Q 25 21 35 21 L 42 12 L 48 30 L 56 6 L 64 36 L 72 16 L 80 21 L 120 21 L 128 8 L 136 34 L 144 14 L 152 28 L 160 21 L 205 21 L 212 10 L 220 32 L 228 15 L 235 21 L 280 21 L 280 42 L 0 42 Z"
                        fill="url(#waveFill)"
                      />

                      <path
                        d="M 0 21 Q 25 21 35 21 L 42 12 L 48 30 L 56 6 L 64 36 L 72 16 L 80 21 L 120 21 L 128 8 L 136 34 L 144 14 L 152 28 L 160 21 L 205 21 L 212 10 L 220 32 L 228 15 L 235 21 L 280 21"
                        fill="none"
                        stroke="url(#waveGrad)"
                        strokeWidth="2"
                        filter="url(#glowGold)"
                        strokeDasharray="300"
                        strokeDashoffset="0"
                        style={{ animation: 'circuit-flow 3s linear infinite' }}
                      />

                      <circle cx="160" cy="21" r="3" fill="#00F0FF" filter="url(#glowGold)" />
                    </svg>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.45rem', fontSize: '0.66rem', fontFamily: 'monospace', color: '#94A3B8', position: 'relative', zIndex: 2 }}>
                    <span>RING BUFFER: 50/50</span>
                    <div style={{ display: 'flex', gap: '3px' }}>
                      {[...Array(8)].map((_, i) => (
                        <div key={i} style={{ width: '6px', height: '8px', borderRadius: '1px', background: i < 6 ? '#10B981' : '#F59E0B', boxShadow: i < 6 ? '0 0 4px #10B981' : '0 0 4px #F59E0B' }} />
                      ))}
                    </div>
                    <span style={{ color: '#F59E0B' }}>0.0% FRAME DROP</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Causal Root-Cause Graphs */}
            <div className="glass-feature-card glass-feature-card-pink">
              <div className="glass-sheen" />
              <div className="hud-bracket hud-bracket-tl" style={{ borderColor: 'rgba(236, 72, 153, 0.7)', boxShadow: '0 0 8px rgba(236, 72, 153, 0.4)' }} />
              <div className="hud-bracket hud-bracket-br" style={{ borderColor: 'rgba(236, 72, 153, 0.7)', boxShadow: '0 0 8px rgba(236, 72, 153, 0.4)' }} />
              <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '130px', height: '130px', background: 'radial-gradient(circle, rgba(236, 72, 153, 0.22) 0%, transparent 70%)', pointerEvents: 'none', filter: 'blur(20px)' }} />

              <div>
                <div
                  className="glass-icon-orb"
                  style={{
                    background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.25) 0%, rgba(236, 72, 153, 0.08) 100%)',
                    border: '1px solid rgba(236, 72, 153, 0.45)',
                    boxShadow: '0 0 20px rgba(236, 72, 153, 0.25)',
                    color: '#EC4899',
                  }}
                >
                  <Sparkles size={22} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.45rem', letterSpacing: '-0.01em' }}>
                  Causal Root-Cause Graphs
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.6 }}>
                  Reconstructs full causality trees from initial DOM click to backend HTTP 500 exceptions automatically.
                </p>
              </div>

              {/* Micro-visual: Interactive Causal DAG Topology Network */}
              <div style={{ marginTop: '1.5rem' }}>
                <div
                  style={{
                    background: 'rgba(5, 7, 12, 0.85)',
                    borderRadius: '12px',
                    border: '1px solid rgba(236, 72, 153, 0.22)',
                    boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.9), 0 4px 18px rgba(0, 0, 0, 0.45)',
                    padding: '0.75rem',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', fontSize: '0.68rem', fontFamily: 'monospace' }}>
                    <span style={{ color: '#F472B6', fontWeight: 700 }}>CAUSAL DAG TOPOLOGY</span>
                    <span style={{ color: '#00F0FF', fontWeight: 800 }}>P(Root) = 98.4%</span>
                  </div>

                  <div style={{ height: '58px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="100%" height="58" viewBox="0 0 280 58">
                      <defs>
                        <linearGradient id="pinkPurpleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#EC4899" />
                          <stop offset="50%" stopColor="#A855F7" />
                          <stop offset="100%" stopColor="#00F0FF" />
                        </linearGradient>
                        <filter id="glowPink" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="2.5" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      <path
                        d="M 28 32 C 60 12, 85 12, 115 30 S 175 48, 205 24 S 235 24, 258 32"
                        fill="none"
                        stroke="url(#pinkPurpleGrad)"
                        strokeWidth="2"
                        filter="url(#glowPink)"
                      />
                      <path
                        d="M 28 32 C 60 12, 85 12, 115 30 S 175 48, 205 24 S 235 24, 258 32"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                        strokeDasharray="8 60"
                        style={{ animation: 'circuit-flow 2.2s linear infinite' }}
                      />
                      <path
                        d="M 115 30 C 130 46, 150 50, 170 50"
                        fill="none"
                        stroke="rgba(239, 68, 68, 0.65)"
                        strokeWidth="1.4"
                        strokeDasharray="3 3"
                      />

                      <circle cx="28" cy="32" r="5" fill="#EC4899" filter="url(#glowPink)" />
                      <circle cx="28" cy="32" r="9" fill="none" stroke="#EC4899" strokeWidth="1" opacity="0.6" />
                      <text x="28" y="48" fill="#F472B6" fontSize="7" fontFamily="monospace" textAnchor="middle">CLICK</text>

                      <circle cx="115" cy="30" r="7" fill="#A855F7" filter="url(#glowPink)" />
                      <circle cx="115" cy="30" r="12" fill="none" stroke="#A855F7" strokeWidth="1" strokeDasharray="3 3" />
                      <text x="115" y="16" fill="#C084FC" fontSize="7" fontFamily="monospace" textAnchor="middle">RACE</text>

                      <circle cx="205" cy="24" r="5" fill="#EF4444" filter="url(#glowPink)" />
                      <text x="205" y="40" fill="#F87171" fontSize="7" fontFamily="monospace" textAnchor="middle">422 ERR</text>

                      <circle cx="170" cy="50" r="3.5" fill="#EF4444" opacity="0.8" />

                      <circle cx="258" cy="32" r="6" fill="#00F0FF" filter="url(#glowPink)" />
                      <circle cx="258" cy="32" r="11" fill="none" stroke="#00F0FF" strokeWidth="1.2" opacity="0.8" />
                      <text x="258" y="48" fill="#38BDF8" fontSize="7" fontFamily="monospace" textAnchor="middle">ROOT</text>
                    </svg>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.45rem', fontSize: '0.66rem', fontFamily: 'monospace', color: '#94A3B8' }}>
                    <span>TREE DEPTH: 4 HOPS</span>
                    <span style={{ color: '#EC4899' }}>ISOLATED IN 1.18s</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Partitioned PostgreSQL Buffers */}
            <div className="glass-feature-card glass-feature-card-purple">
              <div className="glass-sheen" />
              <div className="hud-bracket hud-bracket-tl" style={{ borderColor: 'rgba(168, 85, 247, 0.7)', boxShadow: '0 0 8px rgba(168, 85, 247, 0.4)' }} />
              <div className="hud-bracket hud-bracket-br" style={{ borderColor: 'rgba(168, 85, 247, 0.7)', boxShadow: '0 0 8px rgba(168, 85, 247, 0.4)' }} />
              <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '130px', height: '130px', background: 'radial-gradient(circle, rgba(168, 85, 247, 0.22) 0%, transparent 70%)', pointerEvents: 'none', filter: 'blur(20px)' }} />

              <div>
                <div
                  className="glass-icon-orb"
                  style={{
                    background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.25) 0%, rgba(168, 85, 247, 0.08) 100%)',
                    border: '1px solid rgba(168, 85, 247, 0.45)',
                    boxShadow: '0 0 20px rgba(168, 85, 247, 0.25)',
                    color: '#A855F7',
                  }}
                >
                  <Database size={22} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.45rem', letterSpacing: '-0.01em' }}>
                  Partitioned PostgreSQL Buffers
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.6 }}>
                  Stores circular flight recordings partitioned by month and tenant with zero mock data degradation.
                </p>
              </div>

              {/* Micro-visual: 3D Isometric Holographic Storage Platter Stack */}
              <div style={{ marginTop: '1.5rem' }}>
                <div
                  style={{
                    background: 'rgba(5, 7, 12, 0.85)',
                    borderRadius: '12px',
                    border: '1px solid rgba(168, 85, 247, 0.22)',
                    boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.9), 0 4px 18px rgba(0, 0, 0, 0.45)',
                    padding: '0.75rem',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', fontSize: '0.68rem', fontFamily: 'monospace' }}>
                    <span style={{ color: '#C084FC', fontWeight: 700 }}>CIRCULAR PARTITION ARRAY</span>
                    <span style={{ color: '#10B981', fontWeight: 800 }}>ZERO MOCK DATA</span>
                  </div>

                  <div style={{ height: '58px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="100%" height="58" viewBox="0 0 240 58">
                      <defs>
                        <linearGradient id="diskGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#A855F7" stopOpacity="0.4" />
                          <stop offset="50%" stopColor="#C084FC" stopOpacity="0.85" />
                          <stop offset="100%" stopColor="#A855F7" stopOpacity="0.4" />
                        </linearGradient>
                        <linearGradient id="diskGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.3" />
                          <stop offset="50%" stopColor="#A855F7" stopOpacity="0.75" />
                          <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.3" />
                        </linearGradient>
                        <linearGradient id="laserBeamGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#00F0FF" stopOpacity="0" />
                          <stop offset="50%" stopColor="#00F0FF" stopOpacity="0.9" />
                          <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
                        </linearGradient>
                        <filter id="glowPurple" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="2" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      <line x1="120" y1="2" x2="120" y2="56" stroke="url(#laserBeamGrad)" strokeWidth="2.5" filter="url(#glowPurple)" />

                      <ellipse cx="120" cy="46" rx="68" ry="10" fill="rgba(124, 58, 237, 0.15)" stroke="url(#diskGrad2)" strokeWidth="1.2" />
                      <line x1="52" y1="46" x2="52" y2="49" stroke="#7C3AED" strokeWidth="1.2" />
                      <line x1="188" y1="46" x2="188" y2="49" stroke="#7C3AED" strokeWidth="1.2" />

                      <ellipse cx="120" cy="30" rx="68" ry="10" fill="rgba(168, 85, 247, 0.22)" stroke="url(#diskGrad1)" strokeWidth="1.5" />
                      <ellipse cx="120" cy="30" rx="44" ry="6.5" fill="none" stroke="rgba(255, 255, 255, 0.25)" strokeWidth="0.8" strokeDasharray="6 4" />

                      <ellipse cx="120" cy="14" rx="68" ry="10" fill="rgba(192, 132, 252, 0.28)" stroke="#C084FC" strokeWidth="2" filter="url(#glowPurple)" />
                      <ellipse cx="120" cy="14" rx="44" ry="6.5" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="12 6" />

                      <circle cx="164" cy="14" r="3.5" fill="#00F0FF" filter="url(#glowPurple)" />
                      <circle cx="76" cy="30" r="2.5" fill="#F472B6" />
                      <circle cx="120" cy="14" r="3" fill="#FFFFFF" />
                    </svg>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.45rem', fontSize: '0.66rem', fontFamily: 'monospace', color: '#94A3B8' }}>
                    <span>SHARDS: 12 TENANTS</span>
                    <span style={{ color: '#C084FC' }}>AES-256 GCM AT REST</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 4: ISO/IEC 29119 Compliance */}
            <div className="glass-feature-card glass-feature-card-blue">
              <div className="glass-sheen" />
              <div className="hud-bracket hud-bracket-tl" style={{ borderColor: 'rgba(59, 130, 246, 0.7)', boxShadow: '0 0 8px rgba(59, 130, 246, 0.4)' }} />
              <div className="hud-bracket hud-bracket-br" style={{ borderColor: 'rgba(59, 130, 246, 0.7)', boxShadow: '0 0 8px rgba(59, 130, 246, 0.4)' }} />
              <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '130px', height: '130px', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.22) 0%, transparent 70%)', pointerEvents: 'none', filter: 'blur(20px)' }} />

              <div>
                <div
                  className="glass-icon-orb"
                  style={{
                    background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.25) 0%, rgba(59, 130, 246, 0.08) 100%)',
                    border: '1px solid rgba(59, 130, 246, 0.45)',
                    boxShadow: '0 0 20px rgba(59, 130, 246, 0.25)',
                    color: '#3B82F6',
                  }}
                >
                  <ShieldCheck size={22} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.45rem', letterSpacing: '-0.01em' }}>
                  ISO/IEC 29119 Compliance
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.6 }}>
                  Synthesizes canonical defect dossiers adhering to international software testing standards.
                </p>
              </div>

              {/* Micro-visual: Holographic Security Shield SVG */}
              <div style={{ marginTop: '1.5rem' }}>
                <div
                  style={{
                    background: 'rgba(5, 7, 12, 0.85)',
                    borderRadius: '12px',
                    border: '1px solid rgba(59, 130, 246, 0.22)',
                    boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.9), 0 4px 18px rgba(0, 0, 0, 0.45)',
                    padding: '0.75rem',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', fontSize: '0.68rem', fontFamily: 'monospace' }}>
                    <span style={{ color: '#60A5FA', fontWeight: 700 }}>ISO/IEC 29119-3 DEFECT SPEC</span>
                    <span style={{ color: '#4ADE80', fontWeight: 800 }}>AUDITED</span>
                  </div>

                  <div style={{ height: '58px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
                    <svg width="44" height="52" viewBox="0 0 44 52">
                      <defs>
                        <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.4" />
                          <stop offset="50%" stopColor="#1D4ED8" stopOpacity="0.2" />
                          <stop offset="100%" stopColor="#00F0FF" stopOpacity="0.3" />
                        </linearGradient>
                        <filter id="glowBlue" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="2.5" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      <circle cx="22" cy="26" r="23" fill="none" stroke="rgba(59, 130, 246, 0.25)" strokeWidth="1" strokeDasharray="8 6" />

                      <path
                        d="M 22 4 L 40 10 L 40 26 C 40 38, 22 48, 22 48 C 22 48, 4 38, 4 26 L 4 10 Z"
                        fill="url(#shieldGrad)"
                        stroke="#3B82F6"
                        strokeWidth="1.8"
                        filter="url(#glowBlue)"
                      />

                      <path
                        d="M 22 9 L 35 14 L 35 25 C 35 34, 22 42, 22 42 C 22 42, 9 34, 9 25 L 9 14 Z"
                        fill="none"
                        stroke="rgba(0, 240, 255, 0.45)"
                        strokeWidth="1"
                        strokeDasharray="4 2"
                      />

                      <path
                        d="M 14 26 L 19 31 L 30 19"
                        fill="none"
                        stroke="#00F0FF"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        filter="url(#glowBlue)"
                      />
                    </svg>

                    <div style={{ fontFamily: 'monospace', fontSize: '0.66rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <div style={{ color: '#F1F5F9', fontWeight: 800 }}>CANONICAL DEFECT SCHEMA</div>
                      <div style={{ color: '#60A5FA' }}>HASH: SHA-256 [0x7F4B..9A]</div>
                      <div style={{ color: '#94A3B8' }}>CLAUSE: 8.2 TEST REPORTING</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.45rem', fontSize: '0.66rem', fontFamily: 'monospace', color: '#94A3B8' }}>
                    <span>VERIFIED COMPLIANCE</span>
                    <span style={{ color: '#38BDF8' }}>100% AUDIT READY</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 5: Multi-Framework Synthesizer */}
            <div className="glass-feature-card glass-feature-card-emerald">
              <div className="glass-sheen" />
              <div className="hud-bracket hud-bracket-tl" style={{ borderColor: 'rgba(16, 185, 129, 0.7)', boxShadow: '0 0 8px rgba(16, 185, 129, 0.4)' }} />
              <div className="hud-bracket hud-bracket-br" style={{ borderColor: 'rgba(16, 185, 129, 0.7)', boxShadow: '0 0 8px rgba(16, 185, 129, 0.4)' }} />
              <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '130px', height: '130px', background: 'radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, transparent 70%)', pointerEvents: 'none', filter: 'blur(20px)' }} />

              <div>
                <div
                  className="glass-icon-orb"
                  style={{
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(16, 185, 129, 0.08) 100%)',
                    border: '1px solid rgba(16, 185, 129, 0.45)',
                    boxShadow: '0 0 20px rgba(16, 185, 129, 0.25)',
                    color: '#10B981',
                  }}
                >
                  <Terminal size={22} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.45rem', letterSpacing: '-0.01em' }}>
                  Multi-Framework Synthesizer
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.6 }}>
                  One-click export to Playwright TypeScript, Cypress, or structured JSON defect dossiers.
                </p>
              </div>

              {/* Micro-visual: Glass IDE Code Compiler Output */}
              <div style={{ marginTop: '1.5rem' }}>
                <div
                  style={{
                    background: 'rgba(5, 7, 12, 0.85)',
                    borderRadius: '12px',
                    border: '1px solid rgba(16, 185, 129, 0.22)',
                    boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.9), 0 4px 18px rgba(0, 0, 0, 0.45)',
                    padding: '0.75rem',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '0.4rem' }}>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#EF4444' }} />
                      <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#F59E0B' }} />
                      <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10B981' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '0.45rem', fontSize: '0.64rem', fontFamily: 'monospace' }}>
                      <span style={{ color: '#34D399', fontWeight: 800, background: 'rgba(16, 185, 129, 0.15)', padding: '0.1rem 0.4rem', borderRadius: '4px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>playwright.spec.ts</span>
                      <span style={{ color: '#64748B' }}>cypress.cy.ts</span>
                    </div>
                  </div>

                  <div style={{ fontFamily: 'monospace', fontSize: '0.67rem', lineHeight: 1.5, color: '#CBD5E1' }}>
                    <div>
                      <span style={{ color: '#EC4899' }}>test</span>
                      <span style={{ color: '#94A3B8' }}>(</span>
                      <span style={{ color: '#FBBF24' }}>&apos;repro_cart_race&apos;</span>
                      <span style={{ color: '#94A3B8' }}>, </span>
                      <span style={{ color: '#38BDF8' }}>async</span>
                      <span style={{ color: '#94A3B8' }}> () =&gt; &#123;</span>
                    </div>
                    <div style={{ paddingLeft: '0.75rem' }}>
                      <span style={{ color: '#38BDF8' }}>await</span>
                      <span style={{ color: '#94A3B8' }}> page.</span>
                      <span style={{ color: '#60A5FA' }}>locator</span>
                      <span style={{ color: '#94A3B8' }}>(</span>
                      <span style={{ color: '#34D399' }}>&apos;#checkout&apos;</span>
                      <span style={{ color: '#94A3B8' }}>).</span>
                      <span style={{ color: '#FBBF24' }}>dblclick</span>
                      <span style={{ color: '#94A3B8' }}>();</span>
                    </div>
                    <div style={{ paddingLeft: '0.75rem' }}>
                      <span style={{ color: '#38BDF8' }}>await</span>
                      <span style={{ color: '#94A3B8' }}> expect(badge).</span>
                      <span style={{ color: '#F472B6' }}>toHaveText</span>
                      <span style={{ color: '#94A3B8' }}>(</span>
                      <span style={{ color: '#34D399' }}>&apos;1&apos;</span>
                      <span style={{ color: '#94A3B8' }}>);</span>
                    </div>
                    <div>
                      <span style={{ color: '#94A3B8' }}>&#125;);</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.45rem', fontSize: '0.66rem', fontFamily: 'monospace', color: '#94A3B8', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '0.35rem' }}>
                    <span style={{ color: '#10B981', fontWeight: 700 }}>● PLAYWRIGHT READY</span>
                    <span style={{ color: '#38BDF8' }}>100% DETERMINISTIC</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 6: Smart Issue & Email Delivery */}
            <div className="glass-feature-card glass-feature-card-red">
              <div className="glass-sheen" />
              <div className="hud-bracket hud-bracket-tl" style={{ borderColor: 'rgba(239, 68, 68, 0.7)', boxShadow: '0 0 8px rgba(239, 68, 68, 0.4)' }} />
              <div className="hud-bracket hud-bracket-br" style={{ borderColor: 'rgba(239, 68, 68, 0.7)', boxShadow: '0 0 8px rgba(239, 68, 68, 0.4)' }} />
              <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '130px', height: '130px', background: 'radial-gradient(circle, rgba(239, 68, 68, 0.22) 0%, transparent 70%)', pointerEvents: 'none', filter: 'blur(20px)' }} />

              <div>
                <div
                  className="glass-icon-orb"
                  style={{
                    background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.25) 0%, rgba(239, 68, 68, 0.08) 100%)',
                    border: '1px solid rgba(239, 68, 68, 0.45)',
                    boxShadow: '0 0 20px rgba(239, 68, 68, 0.25)',
                    color: '#EF4444',
                  }}
                >
                  <Send size={22} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.45rem', letterSpacing: '-0.01em' }}>
                  Smart Issue &amp; Email Delivery
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.6 }}>
                  Canonical dossiers dispatched directly to Jira, GitHub Issues, and developer email inboxes.
                </p>
              </div>

              {/* Micro-visual: Enterprise Multi-Channel Dispatch Pipeline */}
              <div style={{ marginTop: '1.5rem' }}>
                <div
                  style={{
                    background: 'rgba(5, 7, 12, 0.85)',
                    borderRadius: '12px',
                    border: '1px solid rgba(239, 68, 68, 0.22)',
                    boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.9), 0 4px 18px rgba(0, 0, 0, 0.45)',
                    padding: '0.75rem',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', fontSize: '0.68rem', fontFamily: 'monospace' }}>
                    <span style={{ color: '#F87171', fontWeight: 700 }}>MULTI-CHANNEL DISPATCH</span>
                    <span style={{ color: '#4ADE80', fontWeight: 800 }}>&lt;220ms</span>
                  </div>

                  <div style={{ height: '58px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="100%" height="58" viewBox="0 0 280 58">
                      <defs>
                        <linearGradient id="dispatchGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#EF4444" />
                          <stop offset="60%" stopColor="#F43F5E" />
                          <stop offset="100%" stopColor="#38BDF8" />
                        </linearGradient>
                        <filter id="glowRed" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="2" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      <circle cx="28" cy="29" r="8" fill="#EF4444" filter="url(#glowRed)" />
                      <circle cx="28" cy="29" r="14" fill="none" stroke="#EF4444" strokeWidth="1" opacity="0.5" strokeDasharray="3 3" />
                      <circle cx="28" cy="29" r="3" fill="#FFFFFF" />

                      <path d="M 36 29 C 80 29, 120 12, 190 12" fill="none" stroke="url(#dispatchGrad)" strokeWidth="1.8" />
                      <path d="M 36 29 C 80 29, 120 12, 190 12" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="6 40" style={{ animation: 'circuit-flow 1.5s linear infinite' }} />

                      <path d="M 36 29 C 80 29, 120 29, 190 29" fill="none" stroke="url(#dispatchGrad)" strokeWidth="1.8" />
                      <path d="M 36 29 C 80 29, 120 29, 190 29" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="6 40" style={{ animation: 'circuit-flow 1.8s linear infinite' }} />

                      <path d="M 36 29 C 80 29, 120 46, 190 46" fill="none" stroke="url(#dispatchGrad)" strokeWidth="1.8" />
                      <path d="M 36 29 C 80 29, 120 46, 190 46" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="6 40" style={{ animation: 'circuit-flow 1.2s linear infinite' }} />

                      <rect x="195" y="4" width="75" height="16" rx="4" fill="rgba(37, 99, 235, 0.2)" stroke="#3B82F6" strokeWidth="1" />
                      <circle cx="203" cy="12" r="3" fill="#3B82F6" />
                      <text x="211" y="15" fill="#93C5FD" fontSize="8" fontFamily="monospace" fontWeight="bold">JIRA PROJ</text>

                      <rect x="195" y="21" width="75" height="16" rx="4" fill="rgba(168, 85, 247, 0.2)" stroke="#A855F7" strokeWidth="1" />
                      <circle cx="203" cy="29" r="3" fill="#A855F7" />
                      <text x="211" y="32" fill="#D8B4FE" fontSize="8" fontFamily="monospace" fontWeight="bold">GITHUB #42</text>

                      <rect x="195" y="38" width="75" height="16" rx="4" fill="rgba(239, 68, 68, 0.2)" stroke="#EF4444" strokeWidth="1" />
                      <circle cx="203" cy="46" r="3" fill="#EF4444" />
                      <text x="211" y="49" fill="#FCA5A5" fontSize="8" fontFamily="monospace" fontWeight="bold">SMTP GMAIL</text>
                    </svg>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.45rem', fontSize: '0.66rem', fontFamily: 'monospace', color: '#94A3B8' }}>
                    <span>CHANNELS: 3 PIPELINES</span>
                    <span style={{ color: '#4ADE80' }}>STATUS 200 DELIVERED</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* 5. SYSTEM ARCHITECTURE (AssignAI media_1793622347887_e5e5f6ce)   */}
        {/* ================================================================ */}
        <section id="architecture" style={{ marginBottom: '6.5rem', scrollMarginTop: '6.5rem', paddingTop: '1.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.35rem 0.9rem',
                borderRadius: '9999px',
                background: 'rgba(168, 85, 247, 0.12)',
                border: '1px solid rgba(168, 85, 247, 0.25)',
                color: '#C084FC',
                fontSize: '0.76rem',
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: '1rem',
              }}
            >
              <span>✦ System Architecture</span>
            </div>

            <h2
              style={{
                fontSize: '3.4rem',
                fontWeight: 900,
                color: '#FFFFFF',
                letterSpacing: '-0.03em',
                lineHeight: 1.15,
                marginBottom: '0.75rem',
              }}
            >
              Intelligent<br />infrastructure.
            </h2>
            <p style={{ color: '#94A3B8', fontSize: '1.15rem', maxWidth: '680px', margin: '0 auto' }}>
              Full 3D orbital pipeline connecting the in-browser flight recorder to our OpenRouter causal engine, real PostgreSQL storage, and deterministic Playwright test generator. Click any node to inspect telemetry metrics.
            </p>
          </div>

          {/* 3D System Architecture Three.js Orbital Scene */}
          <div
            style={{
              position: 'relative',
              borderRadius: '28px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              overflow: 'hidden',
              boxShadow: '0 30px 90px rgba(0, 0, 0, 0.95), 0 0 50px rgba(168, 85, 247, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
            }}
          >
            <ArchitectureCanvas />
          </div>
        </section>

        {/* ================================================================ */}
        {/* 6. INTERACTIVE LIVE PLAYGROUND SIMULATOR                          */}
        {/* ================================================================ */}
        <section
          style={{
            position: 'relative',
            background: 'rgba(10, 12, 19, 0.84)',
            backdropFilter: 'blur(32px) saturate(190%)',
            WebkitBackdropFilter: 'blur(32px) saturate(190%)',
            borderRadius: '20px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.85), 0 0 35px rgba(220, 38, 38, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
            padding: '1.5rem 1.65rem',
            marginBottom: '3.75rem',
            overflow: 'hidden',
          }}
        >
          {/* Cyberpunk HUD Corner Reticles */}
          <div className="hud-bracket hud-bracket-tl" style={{ borderColor: 'rgba(239, 68, 68, 0.7)' }} />
          <div className="hud-bracket hud-bracket-tr" style={{ borderColor: 'rgba(56, 189, 248, 0.7)' }} />
          <div className="hud-bracket hud-bracket-bl" style={{ borderColor: 'rgba(168, 85, 247, 0.7)' }} />
          <div className="hud-bracket hud-bracket-br" style={{ borderColor: 'rgba(74, 222, 128, 0.7)' }} />

          {/* Ambient Background Nebular Glow */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(ellipse 70% 50% at 50% 10%, rgba(220, 38, 38, 0.08) 0%, rgba(56, 189, 248, 0.03) 50%, transparent 80%)',
              pointerEvents: 'none',
            }}
          />

          {/* Laser Scanning Border Accent on Top */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: '15%',
              right: '15%',
              height: '1px',
              background: 'linear-gradient(90deg, transparent, rgba(239, 68, 68, 0.6) 25%, rgba(56, 189, 248, 0.8) 50%, rgba(239, 68, 68, 0.6) 75%, transparent)',
              boxShadow: '0 0 14px rgba(239, 68, 68, 0.7)',
            }}
          />

          {/* Section Header with Live Indicators & Scenario Presets */}
          <div style={{ position: 'relative', zIndex: 2, marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem', marginBottom: '0.85rem' }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.2rem 0.65rem', borderRadius: '9999px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(74, 222, 128, 0.35)', marginBottom: '0.35rem' }}>
                  <span className="animate-ping" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#4ADE80' }} />
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#4ADE80', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    Live Flight Simulator
                  </span>
                  <span style={{ color: '#475569', fontSize: '0.68rem' }}>•</span>
                  <span style={{ fontSize: '0.66rem', color: '#F87171', fontWeight: 700 }}>
                    ZERO-MOCK REALTIME SANDBOX
                  </span>
                </div>
                <h2 style={{ fontSize: '1.55rem', fontWeight: 900, color: '#FFFFFF', margin: 0, letterSpacing: '-0.03em', lineHeight: 1.2 }}>
                  See How Raw Human Text Becomes a{' '}
                  <span style={{ background: 'linear-gradient(135deg, #EF4444 0%, #F472B6 45%, #38BDF8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Deterministic Bug Dossier
                  </span>
                </h2>
                <p style={{ margin: '0.2rem 0 0', color: '#94A3B8', fontSize: '0.82rem', maxWidth: '720px', lineHeight: 1.4 }}>
                  Select an incident scenario or modify the note to watch real-time telemetry correlation and verified Playwright script synthesis.
                </p>
              </div>

              {/* Scenario Preset Selector Pills */}
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                {PLAYGROUND_PRESETS.map((preset, idx) => {
                  const isActive = selectedPreset.id === preset.id;
                  const Icon = idx === 0 ? Zap : idx === 1 ? AlertTriangle : Clock;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset)}
                      style={{
                        padding: '0.38rem 0.75rem',
                        borderRadius: '8px',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        border: isActive ? '1.5px solid #EF4444' : '1px solid rgba(255, 255, 255, 0.1)',
                        background: isActive ? 'rgba(239, 68, 68, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                        backdropFilter: 'blur(16px)',
                        WebkitBackdropFilter: 'blur(16px)',
                        color: isActive ? '#FFFFFF' : '#94A3B8',
                        boxShadow: isActive ? '0 0 16px rgba(239, 68, 68, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.15)' : 'none',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <Icon size={12} color={isActive ? '#EF4444' : '#64748B'} />
                      <span>{preset.name}</span>
                      <span
                        style={{
                          fontSize: '0.64rem',
                          fontFamily: 'monospace',
                          padding: '0.1rem 0.35rem',
                          borderRadius: '4px',
                          background: isActive ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                          color: isActive ? '#FCA5A5' : '#64748B',
                        }}
                      >
                        {preset.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cyber Pipeline Flow Banner (Compact) */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.45rem 0.85rem',
                borderRadius: '8px',
                background: 'rgba(8, 10, 16, 0.65)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                fontFamily: 'monospace',
                fontSize: '0.7rem',
                color: '#64748B',
                overflowX: 'auto',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#38BDF8', whiteSpace: 'nowrap' }}>
                <Activity size={12} className="animate-pulse" />
                <span>[INPUT] 1-Sentence Tester Note + Ring Buffer</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#EC4899', whiteSpace: 'nowrap' }}>
                <ChevronRight size={11} />
                <Cpu size={12} className="animate-spin" />
                <span>[CAUSAL AI] Nemotron-3 Temporal Linker</span>
                <ChevronRight size={11} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#4ADE80', whiteSpace: 'nowrap' }}>
                <CheckCircle2 size={12} />
                <span>[OUTPUT] Canonical ISO/IEC Dossier & Runnable Spec</span>
              </div>
            </div>
          </div>

          {/* Interactive Split Grid */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
              gap: '1.25rem',
              alignItems: 'stretch',
            }}
          >
            {/* LEFT COLUMN: Input & Telemetry Slice */}
            <div
              style={{
                background: 'rgba(12, 14, 22, 0.78)',
                backdropFilter: 'blur(28px) saturate(180%)',
                WebkitBackdropFilter: 'blur(28px) saturate(180%)',
                borderRadius: '14px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                overflow: 'hidden',
              }}
            >
              {/* Terminal Titlebar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.55rem 0.95rem',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                  background: 'rgba(255, 255, 255, 0.02)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#EF4444' }} />
                  <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                  <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#10B981' }} />
                  <span style={{ marginLeft: '0.45rem', fontFamily: 'monospace', fontSize: '0.72rem', color: '#94A3B8', fontWeight: 700 }}>
                    flight_telemetry_stream.slice
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontFamily: 'monospace', fontSize: '0.68rem', color: '#38BDF8' }}>
                  <Radio size={11} className="animate-pulse" />
                  <span>60 FPS CAPTURE</span>
                </div>
              </div>

              <div style={{ padding: '1rem 1.15rem 0.75rem' }}>
                {/* 1. Observation Note */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <label style={{ fontSize: '0.74rem', fontWeight: 800, color: '#E2E8F0', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Bug size={12} color="#EF4444" />
                    1. Tester Observation Note:
                  </label>
                  <span style={{ fontSize: '0.64rem', color: '#64748B', fontFamily: 'monospace' }}>
                    ✏️ Editable note
                  </span>
                </div>

                <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
                  <textarea
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    rows={2}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.75rem',
                      borderRadius: '8px',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      fontSize: '0.86rem',
                      lineHeight: 1.4,
                      color: '#FFFFFF',
                      fontFamily: 'inherit',
                      outline: 'none',
                      resize: 'none',
                      background: 'rgba(8, 9, 14, 0.85)',
                      backdropFilter: 'blur(16px)',
                      boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
                      transition: 'border-color 0.15s ease',
                    }}
                    placeholder="e.g. clicked add to cart once and counter showed 2 items instead of 1..."
                  />
                  <div style={{ position: 'absolute', bottom: '0.45rem', right: '0.65rem', fontSize: '0.64rem', color: '#475569', fontFamily: 'monospace', pointerEvents: 'none' }}>
                    {customInput.length} chars
                  </div>
                </div>

                {/* 2. Synchronized Flight Telemetry */}
                <div style={{ marginBottom: '0.4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#E2E8F0', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Activity size={12} color="#00F0FF" />
                    2. Synchronized Flight Telemetry Slice:
                  </span>
                  <span style={{ fontSize: '0.68rem', color: '#4ADE80', fontWeight: 700, fontFamily: 'monospace', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#4ADE80' }} />
                    4 Packets
                  </span>
                </div>

                <div
                  style={{
                    background: 'rgba(7, 8, 13, 0.9)',
                    backdropFilter: 'blur(16px)',
                    borderRadius: '10px',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.06)',
                    padding: '0.5rem',
                    fontSize: '0.74rem',
                    fontFamily: 'monospace',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.3rem',
                    marginBottom: '0.85rem',
                  }}
                >
                  {selectedPreset.telemetrySlice.map((packet, pIdx) => {
                    const isError = packet.type === 'ERROR' || packet.target.includes('[DUPLICATE]') || packet.status.includes('500');
                    const isDom = packet.type === 'DOM';
                    const isNetwork = packet.type === 'NETWORK';

                    const borderCol = isError ? '#EF4444' : isDom ? '#4ADE80' : isNetwork ? '#EC4899' : '#00F0FF';
                    const bgCol = isError ? 'rgba(239, 68, 68, 0.12)' : isDom ? 'rgba(34, 197, 94, 0.08)' : isNetwork ? 'rgba(236, 72, 153, 0.08)' : 'rgba(0, 240, 255, 0.08)';
                    const tagCol = isError ? '#F87171' : isDom ? '#86EFAC' : isNetwork ? '#F472B6' : '#38BDF8';

                    return (
                      <div
                        key={pIdx}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.32rem 0.55rem',
                          borderRadius: '6px',
                          background: bgCol,
                          borderLeft: `3px solid ${borderCol}`,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <strong style={{ color: tagCol }}>[{packet.type}]</strong>
                          <span style={{ color: '#E2E8F0', fontWeight: 500 }}>{packet.target}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <span style={{ color: '#64748B', fontSize: '0.68rem' }}>{packet.status}</span>
                          <span
                            style={{
                              color: tagCol,
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              background: 'rgba(0,0,0,0.4)',
                              padding: '0.08rem 0.3rem',
                              borderRadius: '3px',
                            }}
                          >
                            {packet.delta}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Button Strip */}
              <div style={{ padding: '0 1.15rem 1.1rem' }}>
                <button
                  onClick={handleTriggerSynthesis}
                  disabled={isSynthesizing || !customInput.trim()}
                  className="btn-primary"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    fontSize: '0.88rem',
                    fontWeight: 800,
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    background: 'linear-gradient(135deg, #DC2626 0%, #EF4444 55%, #F43F5E 100%)',
                    boxShadow: '0 6px 20px rgba(220, 38, 38, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {isSynthesizing ? (
                    <>
                      <RefreshCw size={15} className="animate-spin" />
                      <span>
                        {synthesisStep === 1
                          ? 'Slicing Telemetry Buffer...'
                          : synthesisStep === 2
                          ? 'Correlating DOM Mutations...'
                          : 'Nemotron-3 Causal Synthesis...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={15} />
                      <span>✨ Synthesize Canonical Defect Specification →</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: Synthesized Canonical Output Card */}
            <div
              style={{
                background: 'rgba(12, 14, 22, 0.78)',
                backdropFilter: 'blur(28px) saturate(180%)',
                WebkitBackdropFilter: 'blur(28px) saturate(180%)',
                borderRadius: '14px',
                border: '1.5px solid rgba(239, 68, 68, 0.35)',
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.5), 0 0 25px rgba(239, 68, 68, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                overflow: 'hidden',
              }}
            >
              {/* Terminal Titlebar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.55rem 0.95rem',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                  background: 'rgba(255, 255, 255, 0.02)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#EF4444' }} />
                  <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                  <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#10B981' }} />
                  <span style={{ marginLeft: '0.45rem', fontFamily: 'monospace', fontSize: '0.72rem', color: '#94A3B8', fontWeight: 700 }}>
                    canonical_defect_dossier.spec
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontFamily: 'monospace', fontSize: '0.68rem', color: '#EC4899' }}>
                  <Cpu size={11} className="animate-pulse" />
                  <span>NEMOTRON-3 CAUSAL AI</span>
                </div>
              </div>

              <div style={{ padding: '0.95rem 1.15rem 0.75rem' }}>
                {/* Header Strip with Badges */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        background: 'rgba(22, 163, 74, 0.18)',
                        color: '#4ADE80',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '9999px',
                        border: '1px solid rgba(74, 222, 128, 0.4)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      <Check size={11} />
                      QUALITY: {selectedPreset.qualityScore}% (&gt;85% Standard)
                    </span>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        background: selectedPreset.severity === 'CRITICAL' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(59, 130, 246, 0.25)',
                        color: selectedPreset.severity === 'CRITICAL' ? '#FCA5A5' : '#93C5FD',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        border: `1px solid ${selectedPreset.severity === 'CRITICAL' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(59, 130, 246, 0.4)'}`,
                      }}
                    >
                      {selectedPreset.severity}
                    </span>
                    <span
                      style={{
                        fontSize: '0.64rem',
                        fontWeight: 700,
                        fontFamily: 'monospace',
                        color: '#94A3B8',
                        background: 'rgba(255, 255, 255, 0.05)',
                        padding: '0.15rem 0.35rem',
                        borderRadius: '3px',
                      }}
                    >
                      ISO/IEC 29119
                    </span>
                  </div>

                  <span style={{ fontSize: '0.7rem', color: '#38BDF8', fontWeight: 700, fontFamily: 'monospace' }}>
                    ⚡ 1.2s Latency
                  </span>
                </div>

                {/* Canonical Title */}
                <h3 style={{ fontSize: '0.98rem', fontWeight: 900, color: '#FFFFFF', lineHeight: 1.35, marginBottom: '0.55rem' }}>
                  {selectedPreset.canonicalTitle}
                </h3>

                {/* Causal Root Cause Hypothesis Box */}
                <div
                  style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    borderRadius: '8px',
                    padding: '0.55rem 0.75rem',
                    fontSize: '0.76rem',
                    color: '#FCA5A5',
                    lineHeight: 1.4,
                    marginBottom: '0.65rem',
                  }}
                >
                  <strong style={{ color: '#F87171', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.15rem' }}>
                    💡 Causal Root Cause Hypothesis:
                  </strong>
                  <span>{selectedPreset.rootCause}</span>
                </div>

                {/* Playwright Script Code Snippet */}
                <div style={{ marginBottom: '0.65rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                    <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <FileCode size={12} color="#38BDF8" />
                      SYNTHESIZED PLAYWRIGHT TEST (.SPEC.TS):
                    </span>
                    <button
                      onClick={handleCopyPlaywright}
                      style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '5px',
                        padding: '0.18rem 0.45rem',
                        cursor: 'pointer',
                        color: copiedCode ? '#4ADE80' : '#94A3B8',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {copiedCode ? <Check size={11} color="#4ADE80" /> : <Copy size={11} />}
                      <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                    </button>
                  </div>

                  {/* Code Container with Syntax Coloration */}
                  <div
                    style={{
                      background: 'rgba(7, 8, 13, 0.95)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.06)',
                      borderRadius: '8px',
                      padding: '0.65rem 0.75rem',
                      fontFamily: 'monospace',
                      fontSize: '0.71rem',
                      overflowX: 'auto',
                      maxHeight: '120px',
                    }}
                  >
                    {formatPlaywrightCode(selectedPreset.playwrightCode)}
                  </div>
                </div>
              </div>

              {/* In-Browser Probe Action Banner & Interactive Console */}
              <div style={{ padding: '0 1.15rem 1.1rem' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.55rem 0.85rem',
                    background: probeVerified ? 'rgba(22, 163, 74, 0.12)' : 'rgba(9, 11, 17, 0.85)',
                    backdropFilter: 'blur(16px)',
                    border: `1px solid ${probeVerified ? 'rgba(74, 222, 128, 0.4)' : 'rgba(255, 255, 255, 0.09)'}`,
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.06)',
                    borderRadius: '10px',
                    gap: '0.65rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ fontSize: '0.76rem', color: probeVerified ? '#4ADE80' : '#94A3B8' }}>
                    {probeVerified ? (
                      <strong style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <CheckCircle2 size={14} color="#4ADE80" /> 100% Deterministic Reproduction Confirmed!
                      </strong>
                    ) : (
                      <span>Verify reproduction against target endpoint:</span>
                    )}
                  </div>

                  <button
                    onClick={handleRunInteractiveProbe}
                    disabled={runningProbe}
                    style={{
                      background: probeVerified
                        ? 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)'
                        : 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                      color: '#FFFFFF',
                      border: '1px solid rgba(255, 255, 255, 0.25)',
                      borderRadius: '6px',
                      padding: '0.35rem 0.8rem',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      cursor: runningProbe ? 'wait' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      boxShadow: probeVerified
                        ? '0 4px 12px rgba(22, 163, 74, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
                        : '0 4px 12px rgba(37, 99, 235, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
                      transition: 'all 0.15s ease',
                      flexShrink: 0,
                    }}
                  >
                    {runningProbe ? <RefreshCw size={12} className="animate-spin" /> : <Play size={12} />}
                    <span>{runningProbe ? 'Running Probe...' : probeVerified ? '✓ Re-run Probe' : '▶ Run In-Browser Probe'}</span>
                  </button>
                </div>

                {/* Animated Probe Execution Trace Drawer */}
                {(runningProbe || probeLogs.length > 0) && (
                  <div
                    style={{
                      marginTop: '0.45rem',
                      background: 'rgba(7, 8, 12, 0.95)',
                      border: '1px solid rgba(56, 189, 248, 0.2)',
                      borderRadius: '8px',
                      padding: '0.45rem 0.75rem',
                      fontFamily: 'monospace',
                      fontSize: '0.68rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.2rem',
                      animation: 'fadeIn 0.2s ease',
                    }}
                  >
                    {probeLogs.map((log, lIdx) => (
                      <div
                        key={lIdx}
                        style={{
                          color: log.includes('✅') || log.includes('🎉') ? '#4ADE80' : log.includes('🎯') ? '#F472B6' : '#94A3B8',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                        }}
                      >
                        <span>{log}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* 7. LIVE ENTERPRISE TELEMETRY BENCHMARKS                          */}
        {/* ================================================================ */}
        <section
          style={{
            position: 'relative',
            background: 'rgba(10, 12, 19, 0.88)',
            backdropFilter: 'blur(30px) saturate(200%)',
            WebkitBackdropFilter: 'blur(30px) saturate(200%)',
            borderRadius: '24px',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            padding: '2.5rem 2.25rem',
            marginBottom: '5.5rem',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
            overflow: 'hidden',
          }}
        >
          {/* Cyberpunk HUD Corner Reticles */}
          <div className="hud-bracket hud-bracket-tl" style={{ borderColor: 'rgba(239, 68, 68, 0.6)' }} />
          <div className="hud-bracket hud-bracket-tr" style={{ borderColor: 'rgba(74, 222, 128, 0.6)' }} />
          <div className="hud-bracket hud-bracket-bl" style={{ borderColor: 'rgba(56, 189, 248, 0.6)' }} />
          <div className="hud-bracket hud-bracket-br" style={{ borderColor: 'rgba(192, 132, 252, 0.6)' }} />

          {/* Background Ambient Grid Glow */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(circle at 50% 50%, rgba(168, 85, 247, 0.06) 0%, transparent 80%)',
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '1.25rem',
              position: 'relative',
              zIndex: 1,
            }}
          >
            {/* Metric 1: Platform Uptime */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '1.75rem 1.25rem',
                textAlign: 'center',
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{ display: 'inline-flex', padding: '0.45rem', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#EF4444', marginBottom: '0.85rem' }}>
                <Activity size={18} />
              </div>
              <div style={{ fontSize: '2.8rem', fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: '0.35rem', textShadow: '0 0 25px rgba(239, 68, 68, 0.45)' }}>
                99.98%
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#F8FAFC', marginBottom: '0.2rem' }}>
                Platform Uptime SLA
              </div>
              <div style={{ fontSize: '0.74rem', color: '#94A3B8', marginBottom: '0.85rem' }}>
                Supabase Cloud PostgreSQL
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.2rem 0.55rem', borderRadius: '9999px', background: 'rgba(239, 68, 68, 0.12)', color: '#FCA5A5', fontSize: '0.68rem', fontWeight: 800, fontFamily: 'monospace' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#EF4444', boxShadow: '0 0 6px #EF4444' }} />
                <span>HOT REPLICATION ACTIVE</span>
              </div>
            </div>

            {/* Metric 2: Interceptor Overhead */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(74, 222, 128, 0.25)',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '1.75rem 1.25rem',
                textAlign: 'center',
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{ display: 'inline-flex', padding: '0.45rem', borderRadius: '10px', background: 'rgba(74, 222, 128, 0.12)', border: '1px solid rgba(74, 222, 128, 0.3)', color: '#4ADE80', marginBottom: '0.85rem' }}>
                <Zap size={18} />
              </div>
              <div style={{ fontSize: '2.8rem', fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: '0.35rem', textShadow: '0 0 25px rgba(74, 222, 128, 0.45)' }}>
                &lt; 0.15ms
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#F8FAFC', marginBottom: '0.2rem' }}>
                Interceptor Overhead
              </div>
              <div style={{ fontSize: '0.74rem', color: '#94A3B8', marginBottom: '0.85rem' }}>
                Zero scroll jank or UI freeze
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.2rem 0.55rem', borderRadius: '9999px', background: 'rgba(74, 222, 128, 0.12)', color: '#86EFAC', fontSize: '0.68rem', fontWeight: 800, fontFamily: 'monospace' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#4ADE80', boxShadow: '0 0 6px #4ADE80' }} />
                <span>60 FPS SMOOTH HOOK</span>
              </div>
            </div>

            {/* Metric 3: Synthesis Latency */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(56, 189, 248, 0.25)',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '1.75rem 1.25rem',
                textAlign: 'center',
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{ display: 'inline-flex', padding: '0.45rem', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.3)', color: '#38BDF8', marginBottom: '0.85rem' }}>
                <Cpu size={18} />
              </div>
              <div style={{ fontSize: '2.8rem', fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: '0.35rem', textShadow: '0 0 25px rgba(56, 189, 248, 0.45)' }}>
                ~1.2s
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#F8FAFC', marginBottom: '0.2rem' }}>
                Causal Synthesis Latency
              </div>
              <div style={{ fontSize: '0.74rem', color: '#94A3B8', marginBottom: '0.85rem' }}>
                OpenRouter Nemotron-3 stream
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.2rem 0.55rem', borderRadius: '9999px', background: 'rgba(56, 189, 248, 0.12)', color: '#BAE6FD', fontSize: '0.68rem', fontWeight: 800, fontFamily: 'monospace' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#38BDF8', boxShadow: '0 0 6px #38BDF8' }} />
                <span>128K TOKEN WINDOW</span>
              </div>
            </div>

            {/* Metric 4: PCI-DSS Luhn Filter */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(192, 132, 252, 0.25)',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '1.75rem 1.25rem',
                textAlign: 'center',
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{ display: 'inline-flex', padding: '0.45rem', borderRadius: '10px', background: 'rgba(192, 132, 252, 0.12)', border: '1px solid rgba(192, 132, 252, 0.3)', color: '#C084FC', marginBottom: '0.85rem' }}>
                <ShieldCheck size={18} />
              </div>
              <div style={{ fontSize: '2.8rem', fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: '0.35rem', textShadow: '0 0 25px rgba(192, 132, 252, 0.45)' }}>
                PCI-DSS
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#F8FAFC', marginBottom: '0.2rem' }}>
                Luhn Verified PII Filter
              </div>
              <div style={{ fontSize: '0.74rem', color: '#94A3B8', marginBottom: '0.85rem' }}>
                Cards, PAN &amp; tokens scrubbed
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.2rem 0.55rem', borderRadius: '9999px', background: 'rgba(192, 132, 252, 0.12)', color: '#E9D5FF', fontSize: '0.68rem', fontWeight: 800, fontFamily: 'monospace' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#C084FC', boxShadow: '0 0 6px #C084FC' }} />
                <span>AES-256 ENCRYPTED</span>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* 8. FOOTER CALL TO ACTION BANNER                                  */}
        {/* ================================================================ */}
        <section
          style={{
            position: 'relative',
            background: 'linear-gradient(135deg, rgba(12, 14, 22, 0.94) 0%, rgba(18, 22, 34, 0.94) 100%)',
            backdropFilter: 'blur(32px) saturate(200%)',
            WebkitBackdropFilter: 'blur(32px) saturate(200%)',
            borderRadius: '28px',
            border: '1px solid rgba(236, 72, 153, 0.35)',
            padding: '4.5rem 2.5rem',
            textAlign: 'center',
            color: '#FFFFFF',
            boxShadow: '0 30px 90px rgba(0, 0, 0, 0.95), 0 0 60px rgba(236, 72, 153, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
            overflow: 'hidden',
          }}
        >
          {/* Cyberpunk HUD Corner Reticles */}
          <div className="hud-bracket hud-bracket-tl" style={{ borderColor: 'rgba(236, 72, 153, 0.8)' }} />
          <div className="hud-bracket hud-bracket-tr" style={{ borderColor: 'rgba(0, 240, 255, 0.8)' }} />
          <div className="hud-bracket hud-bracket-bl" style={{ borderColor: 'rgba(168, 85, 247, 0.8)' }} />
          <div className="hud-bracket hud-bracket-br" style={{ borderColor: 'rgba(239, 68, 68, 0.8)' }} />

          {/* Animated Laser Scanline Sweep */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: 'linear-gradient(90deg, transparent, rgba(236, 72, 153, 0.9), rgba(0, 240, 255, 0.9), transparent)',
              animation: 'scanline-sweep 5s linear infinite',
              pointerEvents: 'none',
              zIndex: 10,
            }}
          />

          {/* Glowing Radial Core Ambient Nebula */}
          <div
            style={{
              position: 'absolute',
              top: '-120px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '750px',
              height: '350px',
              background: 'radial-gradient(ellipse, rgba(236, 72, 153, 0.3) 0%, rgba(220, 38, 38, 0.12) 50%, transparent 80%)',
              pointerEvents: 'none',
              filter: 'blur(30px)',
            }}
          />

          <div style={{ position: 'relative', zIndex: 1 }}>
            {/* Top Badge */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.55rem',
                background: 'rgba(236, 72, 153, 0.14)',
                border: '1px solid rgba(236, 72, 153, 0.4)',
                boxShadow: '0 0 20px rgba(236, 72, 153, 0.3)',
                padding: '0.45rem 1.25rem',
                borderRadius: '9999px',
                fontSize: '0.78rem',
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: '1.6rem',
                color: '#F472B6',
              }}
            >
              <Award size={14} color="#F472B6" />
              <span>Enterprise QA Standard: Automated Defect Description Enhancer</span>
            </div>

            <h2
              style={{
                fontSize: '3.6rem',
                fontWeight: 900,
                marginBottom: '1.1rem',
                letterSpacing: '-0.035em',
                lineHeight: 1.15,
                color: '#FFFFFF',
                textShadow: '0 8px 32px rgba(0, 0, 0, 0.8)',
              }}
            >
              Ready to Automate Defect Reproduction?
            </h2>

            <p
              style={{
                fontSize: '1.2rem',
                color: '#CBD5E1',
                maxWidth: '720px',
                margin: '0 auto 2.8rem',
                lineHeight: 1.7,
              }}
            >
              Install the Chrome Manifest V3 flight recorder and turn incomplete tester complaints into deterministic engineering specifications in 1.2 seconds.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {!loadingUser && user ? (
                <Link
                  href={isAdmin ? '/admin' : '/app'}
                  className="btn-primary"
                  style={{
                    padding: '1.1rem 3rem',
                    fontSize: '1.05rem',
                    fontWeight: 800,
                    borderRadius: '9999px',
                    textDecoration: 'none',
                    background: 'linear-gradient(135deg, #EC4899 0%, #DC2626 100%)',
                    boxShadow: '0 10px 35px rgba(236, 72, 153, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.35)',
                  }}
                >
                  <span>{isAdmin ? 'Open Admin Command Center →' : 'Launch Tester Workspace →'}</span>
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="btn-primary"
                  style={{
                    padding: '1.1rem 3rem',
                    fontSize: '1.05rem',
                    fontWeight: 800,
                    borderRadius: '9999px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    textDecoration: 'none',
                    background: 'linear-gradient(135deg, #EC4899 0%, #DC2626 100%)',
                    boxShadow: '0 10px 35px rgba(236, 72, 153, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.35)',
                  }}
                >
                  <KeyRound size={20} />
                  <span>SIGN IN OR REGISTER NOW →</span>
                </Link>
              )}

              <button
                onClick={() => setCriteriaModalOpen(true)}
                style={{
                  padding: '1.1rem 2.5rem',
                  fontSize: '1.02rem',
                  fontWeight: 700,
                  borderRadius: '9999px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  boxShadow: '0 4px 18px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                }}
              >
                <span>View Enhancement Criteria</span>
              </button>
            </div>

            {/* Bottom Enterprise Compliance Ticker */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '2.25rem',
                flexWrap: 'wrap',
                marginTop: '3.2rem',
                paddingTop: '2rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '0.78rem',
                color: '#64748B',
                fontFamily: 'monospace',
                letterSpacing: '0.04em',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94A3B8' }}>
                <CheckCircle2 size={13} color="#4ADE80" />
                <span>ZERO-MOCK REAL POSTGRESQL</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94A3B8' }}>
                <ShieldCheck size={13} color="#38BDF8" />
                <span>LUHN MODULO-10 PII FILTER</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94A3B8' }}>
                <Terminal size={13} color="#A855F7" />
                <span>100% DETERMINISTIC PLAYWRIGHT REPROS</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#EC4899' }}>
                <Cpu size={13} color="#EC4899" />
                <span>OPENROUTER NEMOTRON-3 CAUSAL AI</span>
              </div>
            </div>

            {/* Creator Attribution Showcase */}
            <div
              style={{
                marginTop: '2.5rem',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '1.2rem 2.75rem',
                  borderRadius: '18px',
                  background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.92) 0%, rgba(30, 41, 59, 0.72) 50%, rgba(15, 23, 42, 0.92) 100%)',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  boxShadow:
                    '0 0 40px -10px rgba(56, 189, 248, 0.35), 0 0 48px -14px rgba(236, 72, 153, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
                  backdropFilter: 'blur(16px)',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    fontFamily: 'monospace',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    letterSpacing: '0.18em',
                    color: '#CBD5E1',
                  }}
                >
                  <Code2 size={15} color="#38BDF8" />
                  <span>ENGINEERED, DESIGNED &amp; CRAFTED BY</span>
                  <Sparkles size={15} color="#EC4899" />
                </div>
                <div
                  style={{
                    fontSize: 'clamp(1.35rem, 2.8vw, 2.05rem)',
                    fontWeight: 900,
                    letterSpacing: '0.12em',
                    lineHeight: 1.15,
                    background: 'linear-gradient(90deg, #FFFFFF 0%, #38BDF8 48%, #EC4899 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 0 16px rgba(56, 189, 248, 0.32))',
                  }}
                >
                  MOHAMED FAZIL PASHA
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 4-Pillars Enhancement Criteria & Scoring Modal */}
      <EnhancementCriteriaModal
        isOpen={criteriaModalOpen}
        onClose={() => setCriteriaModalOpen(false)}
        currentQualityScore={94}
      />
    </div>
  );
}
