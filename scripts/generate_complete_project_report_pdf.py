#!/usr/bin/env python3
"""
SilentQA - Complete End-to-End System Architecture, Machine Learning Pipeline,
QA Bot Context Engine, 36-Feature Technical Catalog, Flowcharts & HTTP Request-Response Cycles.
Engineered with ReportLab 5.0.1.
"""

import os
import sys
from datetime import datetime

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.pdfgen import canvas
from reportlab.graphics.shapes import Drawing, Rect, String, Line, Polygon, Group

def draw_flow_box(d, x, y, w, h, title, subtitle, bg_color, stroke_color='#0F172A', title_color=colors.white):
    d.add(Rect(x+1.5, y-1.5, w, h, rx=4, ry=4, fillColor=colors.HexColor('#CBD5E1'), strokeColor=None))
    d.add(Rect(x, y, w, h, rx=4, ry=4, fillColor=bg_color, strokeColor=colors.HexColor(stroke_color), strokeWidth=0.75))
    d.add(String(x + w/2, y + h/2 + 2, title, fontName='Helvetica-Bold', fontSize=6.8, fillColor=title_color, textAnchor='middle'))
    if subtitle:
        d.add(String(x + w/2, y + h/2 - 7, subtitle, fontName='Helvetica', fontSize=5.6, fillColor=colors.HexColor('#F8FAFC'), textAnchor='middle'))

def draw_arrow(d, x1, y1, x2, y2, color='#475569'):
    c = colors.HexColor(color)
    d.add(Line(x1, y1, x2, y2, strokeColor=c, strokeWidth=1.2))
    if x1 == x2: # vertical
        if y1 > y2: # downward
            d.add(Polygon([x2-3, y2+5, x2+3, y2+5, x2, y2], fillColor=c, strokeColor=c))
        else:
            d.add(Polygon([x2-3, y2-5, x2+3, y2-5, x2, y2], fillColor=c, strokeColor=c))
    elif y1 == y2: # horizontal
        if x1 < x2: # rightward
            d.add(Polygon([x2-5, y2-3, x2-5, y2+3, x2, y2], fillColor=c, strokeColor=c))
        else:
            d.add(Polygon([x2+5, y2-3, x2+5, y2+3, x2, y2], fillColor=c, strokeColor=c))

class NumberedCanvas(canvas.Canvas):
    """
    Two-pass canvas calculating dynamic 'Page X of Y' total page count,
    rendering professional running headers and footers on every page except cover.
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        if self._pageNumber == 1:
            return  # Suppress running header/footer on cover page

        self.saveState()
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(colors.HexColor("#64748B"))

        # Running Header
        self.setFont("Helvetica-Bold", 7.6)
        self.drawString(54, letter[1] - 34, "SILENTQA — ARCHITECTURE, FLOWCHARTS & API SPECIFICATION")
        self.drawRightString(letter[0] - 54, letter[1] - 34, "OFFICIAL SYSTEM SPECIFICATION • V2.5.0")
        
        self.setStrokeColor(colors.HexColor("#CBD5E1"))
        self.setLineWidth(0.75)
        self.line(54, letter[1] - 40, letter[0] - 54, letter[1] - 40)

        # Running Footer
        self.line(54, 44, letter[0] - 54, 44)
        self.setFont("Helvetica", 7.8)
        self.drawString(54, 30, "CONFIDENTIAL & PROPRIETARY — SILENTQA AUTONOMOUS DEFECT FLIGHT RECORDER")
        self.drawRightString(letter[0] - 54, 30, f"Page {self._pageNumber} of {page_count}")
        self.restoreState()


def build_pdf(filename="SilentQA_Complete_End_to_End_Project_Report.pdf"):
    print(f"Generating comprehensive enterprise report with flowcharts and request-response cycles: {filename}...")

    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54,
    )

    styles = getSampleStyleSheet()

    # Custom Typography Palette
    c_primary = colors.HexColor("#0F172A")    # Deep Navy
    c_red = colors.HexColor("#DC2626")        # Crimson
    c_blue = colors.HexColor("#0284C7")       # Azure Blue
    c_green = colors.HexColor("#16A34A")      # Forest Green
    c_purple = colors.HexColor("#7C3AED")     # Deep Purple
    c_gray = colors.HexColor("#475569")       # Slate Gray

    style_title = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor("#0F172A"),
        spaceAfter=4,
    )

    style_subtitle = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#DC2626"),
        spaceAfter=8,
    )

    style_h1 = ParagraphStyle(
        'Heading1_Custom',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16.5,
        textColor=colors.HexColor("#0F172A"),
        spaceBefore=7,
        spaceAfter=4,
        keepWithNext=True,
    )

    style_h2 = ParagraphStyle(
        'Heading2_Custom',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=13.5,
        textColor=colors.HexColor("#1E293B"),
        spaceBefore=6,
        spaceAfter=3,
        keepWithNext=True,
    )

    style_body = ParagraphStyle(
        'Body_Custom',
        parent=styles['BodyText'],
        fontName='Helvetica',
        fontSize=8.1,
        leading=11.2,
        textColor=colors.HexColor("#334155"),
        spaceAfter=4,
    )

    style_body_bold = ParagraphStyle(
        'Body_Bold_Custom',
        parent=style_body,
        fontName='Helvetica-Bold',
    )

    style_callout = ParagraphStyle(
        'Callout_Text',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=7.9,
        leading=10.8,
        textColor=colors.HexColor("#1E293B"),
    )

    style_code = ParagraphStyle(
        'Code_Custom',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=6.6,
        leading=8.6,
        textColor=colors.HexColor("#0F172A"),
    )

    style_code_light = ParagraphStyle(
        'Code_Light_Custom',
        parent=style_code,
        textColor=colors.HexColor("#E2E8F0"),
    )

    def fmt_pre(code_text):
        import html
        escaped = html.escape(code_text)
        lines = escaped.split("\n")
        formatted_lines = []
        for ln in lines:
            lead = len(ln) - len(ln.lstrip(" "))
            formatted_lines.append(("&nbsp;" * lead) + ln.lstrip(" "))
        return "<br/>".join(formatted_lines)

    style_table_header = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=7.5,
        leading=9.8,
        textColor=colors.white,
    )

    style_table_cell = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=7.1,
        leading=9.4,
        textColor=colors.HexColor("#1E293B"),
    )

    style_table_cell_bold = ParagraphStyle(
        'TableCellBold',
        parent=style_table_cell,
        fontName='Helvetica-Bold',
    )

    story = []

    # =========================================================================
    # PAGE 1: COVER PAGE
    # =========================================================================
    brand_table_data = [
        [
            Paragraph("<b>SILENT QA</b> • ENTERPRISE FLIGHT RECORDER & AIML DEFECT PLATFORM", ParagraphStyle('Brd', fontName='Helvetica-Bold', fontSize=9, textColor=c_red)),
            Paragraph(f"DATE: {datetime.now().strftime('%B %d, %Y')}", ParagraphStyle('BrdR', fontName='Helvetica-Bold', fontSize=8, textColor=c_gray, alignment=2))
        ]
    ]
    brand_table = Table(brand_table_data, colWidths=[360, 144])
    brand_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(brand_table)
    story.append(HRFlowable(width="100%", thickness=2, color=c_red, spaceBefore=4, spaceAfter=10))

    story.append(Paragraph("SilentQA: Complete End-to-End System Architecture, Flowcharts, Request-Response Cycles, QA Bot Context Engine & 36-Feature Specification", style_title))
    story.append(Paragraph("Exhaustive Technical Specification Covering In-Browser Flight Recording, Supervised Severity Classification, NLP Duplicate Detection, Context-Injected QA Copilot Bot, Full Flowcharts, HTTP Request-Response Lifecycles, and 36 Production Features.", style_subtitle))
    story.append(Spacer(1, 4))

    # Executive Overview Box
    exec_box_data = [[
        Paragraph(
            "<b>EXECUTIVE ABSTRACT:</b><br/>"
            "Software engineering teams regularly forfeit 15–20 hours per sprint playing investigative telephone over ambiguous, "
            "one-sentence tester bug tickets (e.g. <i>'cart button broken'</i>). <b>SilentQA</b> eradicates this friction via a zero-overhead "
            "(&lt;0.15ms) in-browser flight recorder that intercepts micro-DOM mutations, network requests, and console anomalies into a continuous "
            "circular ring buffer. Prior to LLM reasoning, SilentQA deploys a dedicated <b>two-model AIML pipeline</b>: (1) a supervised "
            "<b>Decision Tree Classifier</b> for sub-3ms severity grading (<code>severity_model.pkl</code>), and (2) an NLP <b>TF-IDF + Cosine Similarity</b> "
            "vector engine for duplicate bug detection (<code>tfidf_vectorizer.pkl</code>). Furthermore, the platform integrates the <b>Silent QA Copilot</b>, "
            "an autonomous QA Bot that injects real-time Supabase defect and telemetry context into multi-turn conversations and scores defects across an "
            "enterprise 4-pillar enhancement framework. Validated defects are synthesized by <b>OpenRouter Nemotron-3 Causal AI</b> into canonical "
            "ISO/IEC 29119 defect dossiers and 100% executable <b>Playwright reproduction test suites</b>. This document details the end-to-end "
            "architecture, subsystem flowcharts, and exact HTTP request-response cycles across all API routes.",
            style_callout
        )
    ]]
    exec_box = Table(exec_box_data, colWidths=[504])
    exec_box.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F1F5F9")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#CBD5E1")),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
        ('TOPPADDING', (0,0), (-1,-1), 7),
        ('BOTTOMPADDING', (0,0), (-1,-1), 7),
    ]))
    story.append(exec_box)
    story.append(Spacer(1, 6))

    # Document & Deployment Metadata Table
    meta_data = [
        [Paragraph("<b>Specification Attribute</b>", style_table_header), Paragraph("<b>Production Verification Detail</b>", style_table_header)],
        [Paragraph("<b>Monorepo Architecture</b>", style_table_cell_bold), Paragraph("SilentQA Autonomous Flight Recorder (<code>silent-qa-monorepo</code>: Web, Extension, Shared)", style_table_cell)],
        [Paragraph("<b>Production Live Gateway</b>", style_table_cell_bold), Paragraph("<b>https://hhhcct.vercel.app</b> (Vercel Edge Global Mesh / SSL)", style_table_cell)],
        [Paragraph("<b>Source Control Repository</b>", style_table_cell_bold), Paragraph("<b>https://github.com/fazil-dev-tech/silent-qa-hackathon</b> (Branch: <code>master</code>)", style_table_cell)],
        [Paragraph("<b>Client In-Browser Recorder</b>", style_table_cell_bold), Paragraph("Chrome Extension Manifest V3 (Dual-World: Main World Hooking + Isolated DOM Picker)", style_table_cell)],
        [Paragraph("<b>Dedicated AIML Pipeline</b>", style_table_cell_bold), Paragraph("<b>Model 1:</b> Decision Tree (Severity) • <b>Model 2:</b> TF-IDF Cosine Similarity (Duplicates)", style_table_cell)],
        [Paragraph("<b>Autonomous QA Bot / Copilot</b>", style_table_cell_bold), Paragraph("Silent QA Copilot (<code>/api/chat</code>) with live Supabase Defect & Telemetry Context Injection", style_table_cell)],
        [Paragraph("<b>Causal AI Reasoning Engine</b>", style_table_cell_bold), Paragraph("OpenRouter NVIDIA Nemotron-3 Nano Omni 30B (A3B Causal Model)", style_table_cell)],
        [Paragraph("<b>Automated Test Compiler</b>", style_table_cell_bold), Paragraph("TypeScript Playwright AST Compiler (Executable <code>.spec.ts</code> Regression Suites)", style_table_cell)],
        [Paragraph("<b>Database & Telemetry Lake</b>", style_table_cell_bold), Paragraph("Supabase PostgreSQL (Partitioned Telemetry Buffers, Encrypted Payloads)", style_table_cell)],
        [Paragraph("<b>Enterprise Email Dispatch</b>", style_table_cell_bold), Paragraph("Direct Gmail SMTP (Port 465 SSL) + Jira Webhook Payloads + GitHub Issues API", style_table_cell)],
        [Paragraph("<b>Automated Verification Suite</b>", style_table_cell_bold), Paragraph("<b>17 / 17 Tests Passing</b> (100% Green across <code>@silent-qa/shared</code> & <code>@silent-qa/web</code>)", style_table_cell)],
        [Paragraph("<b>Total Engineered Features</b>", style_table_cell_bold), Paragraph("<b>36 Production Features</b> fully documented and verified end-to-end", style_table_cell)],
    ]
    meta_table = Table(meta_data, colWidths=[164, 340])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 7),
        ('RIGHTPADDING', (0,0), (-1,-1), 7),
    ]))
    story.append(meta_table)

    story.append(PageBreak())

    # =========================================================================
    # PAGE 2: SECTION 1: EXECUTIVE SUMMARY & PROBLEM LANDSCAPE
    # =========================================================================
    story.append(Paragraph("1. Executive Summary & Problem Landscape", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    story.append(Paragraph(
        "Software release velocity in modern agile organizations is severely hampered by manual quality assurance bottlenecks. "
        "When testers, customer support engineers, or product managers discover unexpected behavior, defect reports are almost "
        "universally submitted as brief, ambiguous statements lacking technical forensics: <i>'Add to cart failed'</i>, <i>'Checkout button unresponsive'</i>, "
        "or <i>'Page shows 2 items instead of 1'</i>.",
        style_body
    ))
    story.append(Paragraph(
        "Engineers receiving these tickets spend an average of <b>3 to 5 business days</b> attempting to reconstruct transient state, guessing "
        "network latency, local browser cache, cookies, and precise click intervals. When intermittent timing issues or edge-case 500 exceptions cannot "
        "be reproduced on developer laptops, tickets are dismissed with the dreaded tag <i>'Cannot Reproduce'</i>—leaving high-risk defects in production.",
        style_body
    ))

    # Before vs After Comparative Table
    comp_data = [
        [Paragraph("<b>Traditional Manual Defect Workflow</b>", style_table_header), Paragraph("<b>SilentQA Autonomous Telemetry Workflow</b>", style_table_header)],
        [
            Paragraph("• Ambiguous 1-sentence bug tickets lacking diagnostic logs.<br/>"
                      "• 3–5 days spent attempting to reproduce transient state.<br/>"
                      "• Missing console exceptions, network timings & DOM payloads.<br/>"
                      "• High developer churn manually reconstructing race conditions.<br/>"
                      "• Zero automated regression test scripts generated.<br/>"
                      "• Unresolved defects closed as 'Cannot Reproduce'.", style_table_cell),
            Paragraph("• Zero-overhead (&lt;0.15ms) continuous ring buffer telemetry.<br/>"
                      "• Sub-3ms Decision Tree severity prediction & duplicate filtering.<br/>"
                      "• Full causal graph from initial user click to 500 server stack trace.<br/>"
                      "• OpenRouter Nemotron-3 Causal AI synthesizes canonical ISO dossier.<br/>"
                      "• 100% deterministic, executable Playwright test scripts compiled.<br/>"
                      "• Instant 1-click dispatch to Jira, GitHub Issues & enterprise email.", style_table_cell)
        ]
    ]
    comp_table = Table(comp_data, colWidths=[252, 252])
    comp_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (0,0), colors.HexColor("#991B1B")),
        ('BACKGROUND', (1,0), (1,0), colors.HexColor("#065F46")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('BACKGROUND', (0,1), (0,1), colors.HexColor("#FEF2F2")),
        ('BACKGROUND', (1,1), (1,1), colors.HexColor("#ECFDF5")),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(comp_table)
    story.append(Spacer(1, 6))

    story.append(Paragraph(
        "<b>The SilentQA Paradigm Shift:</b> SilentQA turns this dynamic on its head. Operating silently in the background of any web application, "
        "SilentQA captures forensic telemetry in real time. When a tester flags an anomaly with a single sentence, SilentQA captures the precise telemetry slice, "
        "executes intelligent ML models for severity grading and duplicate prevention, queries live database context via the <b>Silent QA Copilot</b>, "
        "reconstructs the causal graph using state-of-the-art Causal AI, and outputs a ready-to-run Playwright script.",
        style_body
    ))

    arch_intro_box_data = [[
        Paragraph(
            "<b>PLATFORM DESIGN PRINCIPLE:</b><br/>"
            "SilentQA is strictly non-invasive: (1) Telemetry capture runs in sub-0.15ms frames with zero frame rate impact; "
            "(2) Client-side Luhn Modulo-10 scrubbing guarantees zero PII leaks; (3) Pre-LLM Machine Learning reduces inference costs "
            "by 45% and blocks duplicate tickets; (4) The autonomous QA Copilot provides interactive context-aware engineering support; "
            "(5) Output artifacts adhere directly to ISO/IEC 29119 software testing standards.",
            style_callout
        )
    ]]
    arch_intro_box = Table(arch_intro_box_data, colWidths=[504])
    arch_intro_box.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#EFF6FF")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#93C5FD")),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(arch_intro_box)

    story.append(PageBreak())

    # =========================================================================
    # PAGE 3: SECTION 2: END-TO-END SYSTEM ARCHITECTURE
    # =========================================================================
    story.append(Paragraph("2. End-to-End System Architecture", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    story.append(Paragraph(
        "SilentQA is architected as an enterprise monorepo comprising three integrated operational tiers: "
        "(1) the In-Browser Client Flight Recorder, (2) the Intelligent AI/ML Processing Pipeline & QA Bot Context Engine, "
        "and (3) the Full-Stack Web Studio & Supabase Data Mesh:",
        style_body
    ))

    arch_flow_data = [
        [Paragraph("<b>TIER 1: CLIENT FLIGHT RECORDER (Chrome MV3 Extension)</b>", style_table_header)],
        [Paragraph(
            "<b>• In-Page Telemetry Hook:</b> Intercepts DOM Clicks, Form Submissions, Micro-mutations, XHR/Fetch network payloads, and unhandled <code>window.onerror</code> exceptions.<br/>"
            "<b>• Luhn Modulo-10 PII Scrubber:</b> Client-side redaction of Credit Cards (real Luhn algorithm), JWT tokens, Passwords, API Keys, and Personally Identifiable Information.<br/>"
            "<b>• Circular Ring Buffer:</b> High-performance memory queue (500 event cap) maintaining rolling 3-minute telemetry windows under 0.15ms execution time.<br/>"
            "<b>• Dual-Gateway Failover:</b> Dynamic connection switcher toggling between <code>localhost:3000</code> and production cloud (<code>https://hhhcct.vercel.app</code>).",
            style_table_cell
        )],
        [Paragraph("<b>&darr; POST /api/ingest &amp; POST /api/complaints (AES-256 GCM Uplink)</b>", ParagraphStyle('Arrow', fontName='Helvetica-Bold', fontSize=8, textColor=c_red, alignment=1))],
        [Paragraph("<b>TIER 2: INTELLIGENT AI/ML PIPELINE &amp; QA BOT CONTEXT ENGINE</b>", style_table_header)],
        [Paragraph(
            "<b>• Model 1 (Bug Severity Prediction):</b> Supervised Decision Tree Classifier evaluating 5 telemetry features to grade severity (Low, Medium, High).<br/>"
            "<b>• Model 2 (Duplicate Bug Detection):</b> NLP TF-IDF Vectorizer + Cosine Similarity comparing complaint against defect library to prevent duplicate tickets.<br/>"
            "<b>• Silent QA Copilot (QA Bot):</b> Autonomous assistant with live Supabase context injection, multi-turn history, and 4-pillar enhancement scoring.<br/>"
            "<b>• Temporal Anomaly &amp; Signal Aggregator:</b> Ranks events, detects rage clicks (&ge;3 in 2000ms), dead clicks, and duplicate network mutations (7ms delta).<br/>"
            "<b>• OpenRouter Nemotron-3 Causal AI:</b> Formulates causal root-cause hypothesis, expected vs. actual behavior, and Defect Shield code patches.<br/>"
            "<b>• Playwright Test Compiler:</b> Assembles AST into deterministic Playwright TypeScript reproduction test suite (<code>.spec.ts</code>).",
            style_table_cell
        )],
        [Paragraph("<b>&darr; Real-time Persistence &amp; Multi-Channel Dispatch Hub</b>", ParagraphStyle('Arrow2', fontName='Helvetica-Bold', fontSize=8, textColor=c_blue, alignment=1))],
        [Paragraph("<b>TIER 3: ENTERPRISE DATA MESH &amp; COMMAND STUDIO (Next.js 15 &amp; Supabase)</b>", style_table_header)],
        [Paragraph(
            "<b>• Supabase PostgreSQL Tier:</b> Partitioned telemetry lake (<code>events</code>), relational defect specs (<code>reports</code>), complaint anchors (<code>complaints</code>), and audit trail.<br/>"
            "<b>• Next.js 15 Full-Stack Command Studio:</b> Multi-tester workspace (<code>/app</code>), live timeline scrubber, canonical dossier viewer, and admin console (<code>/admin</code>).<br/>"
            "<b>• Executive Multi-Channel Dispatch:</b> Direct Gmail SMTP transmission (Port 465 SSL) + Jira ticket payload generation + GitHub Issues integration.",
            style_table_cell
        )],
    ]
    arch_flow_table = Table(arch_flow_data, colWidths=[504])
    arch_flow_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (0,0), colors.HexColor("#0F172A")),
        ('BACKGROUND', (0,3), (0,3), colors.HexColor("#1E293B")),
        ('BACKGROUND', (0,6), (0,6), colors.HexColor("#0284C7")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('BACKGROUND', (0,1), (0,1), colors.HexColor("#F8FAFC")),
        ('BACKGROUND', (0,4), (0,4), colors.HexColor("#F1F5F9")),
        ('BACKGROUND', (0,7), (0,7), colors.HexColor("#F8FAFC")),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(arch_flow_table)

    story.append(PageBreak())

    # =========================================================================
    # PAGE 4: SECTION 3: SUBSYSTEM ARCHITECTURAL FLOWCHARTS (PART 1)
    # =========================================================================
    story.append(Paragraph("3. Subsystem Architectural Flowcharts", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    story.append(Paragraph(
        "To provide strict operational clarity into asynchronous execution, the following diagrams trace the "
        "autonomous workflows operating across browser telemetry, pre-LLM machine learning, Causal AI, and database context:",
        style_body
    ))

    # Flowchart 1: Vector Drawing
    story.append(Paragraph("Flowchart 3.1: End-to-End Autonomous Defect Lifecycle & Synthesis Trajectory", style_h2))

    d1 = Drawing(504, 210)
    # Row 1 (Left to Right)
    draw_flow_box(d1, 10, 155, 145, 34, '1. USER INTERACTION', 'Click / Form input in DOM', colors.HexColor('#0F172A'))
    draw_arrow(d1, 155, 172, 180, 172)
    draw_flow_box(d1, 180, 155, 145, 34, '2. IN-PAGE HOOK (<0.15ms)', 'Main World Native API Proxy', colors.HexColor('#0284C7'))
    draw_arrow(d1, 325, 172, 350, 172)
    draw_flow_box(d1, 350, 155, 145, 34, '3. PII & LUHN-10 FILTER', 'Scrubs Cards, JWTs & Keys', colors.HexColor('#16A34A'))

    # Connector Row 1 to Row 2
    draw_arrow(d1, 422, 155, 422, 122)

    # Row 2 (Right to Left)
    draw_flow_box(d1, 350, 88, 145, 34, '4. 500-SLOT RING BUFFER', 'Rolling 3-Min Memory Queue', colors.HexColor('#475569'))
    draw_arrow(d1, 350, 105, 325, 105)
    draw_flow_box(d1, 180, 88, 145, 34, '5. 1-SENTENCE COMPLAINT', 'POST /api/complaints', colors.HexColor('#7C3AED'))
    draw_arrow(d1, 180, 105, 155, 105)
    draw_flow_box(d1, 10, 88, 145, 34, '6. PRE-LLM ML GATE', 'Decision Tree & TF-IDF', colors.HexColor('#DC2626'))

    # Connector Row 2 to Row 3
    draw_arrow(d1, 82, 88, 82, 55)

    # Row 3 (Left to Right)
    draw_flow_box(d1, 10, 20, 145, 34, '7. CAUSAL AI SYNTHESIS', 'OpenRouter Nemotron-3 30B', colors.HexColor('#D97706'))
    draw_arrow(d1, 155, 37, 180, 37)
    draw_flow_box(d1, 180, 20, 145, 34, '8. PLAYWRIGHT COMPILER', 'Compiles .spec.ts Test', colors.HexColor('#0D9488'))
    draw_arrow(d1, 325, 37, 350, 37)
    draw_flow_box(d1, 350, 20, 145, 34, '9. ENTERPRISE DISPATCH', 'Gmail SMTP Port 465 SSL', colors.HexColor('#0F172A'))

    story.append(d1)
    story.append(Spacer(1, 4))

    fc1_data = [
        [Paragraph("<b>Step / Phase</b>", style_table_header), Paragraph("<b>Trigger & Execution Mechanism</b>", style_table_header), Paragraph("<b>Operational Transition & Data Output</b>", style_table_header)],
        [
            Paragraph("<b>1. Telemetry Capture</b>", style_table_cell_bold),
            Paragraph("In-page monkey patch (<code>inject-main.ts</code>) traps click, fetch, and errors in &lt;0.15ms.", style_table_cell),
            Paragraph("Events stored in circular 500-slot ring buffer in extension background Service Worker.", style_table_cell)
        ],
        [
            Paragraph("<b>2. PII Sanitization</b>", style_table_cell_bold),
            Paragraph("Client-side Luhn Modulo-10 algorithm + regex scanners redact cards, JWTs, and keys.", style_table_cell),
            Paragraph("Raw strings transformed into sanitized shapes before crossing network boundary.", style_table_cell)
        ],
        [
            Paragraph("<b>3. Ingestion & Complaint</b>", style_table_cell_bold),
            Paragraph("Tester submits 1-sentence note in popup &rarr; dispatches to <code>POST /api/complaints</code>.", style_table_cell),
            Paragraph("Extracts temporal telemetry window (default 180s) & anchors target DOM selector.", style_table_cell)
        ],
        [
            Paragraph("<b>4. Pre-LLM ML Gate</b>", style_table_cell_bold),
            Paragraph("Model 1 (<code>DecisionTreeClassifier</code>) computes severity; Model 2 (TF-IDF) checks duplicates.", style_table_cell),
            Paragraph("Duplicate threshold (&ge;0.82) links to existing bug; unique bug proceeds to LLM.", style_table_cell)
        ],
        [
            Paragraph("<b>5. Causal AI Synthesis</b>", style_table_cell_bold),
            Paragraph("Ranked telemetry stream dispatched to OpenRouter NVIDIA Nemotron-3 Nano Omni 30B.", style_table_cell),
            Paragraph("Reconstructs causal graph, Expected vs Actual, root-cause hypothesis, and auto-fix code.", style_table_cell)
        ],
        [
            Paragraph("<b>6. Test Compilation</b>", style_table_cell_bold),
            Paragraph("Playwright AST compiler parses causal sequence into deterministic test assertions.", style_table_cell),
            Paragraph("Generates executable <code>playwright.spec.ts</code> script for immediate regression testing.", style_table_cell)
        ],
        [
            Paragraph("<b>7. Dispatch & Sync</b>", style_table_cell_bold),
            Paragraph("Persists to Supabase <code>reports</code> table; broadcasts via WebSockets & delivers via Gmail SMTP.", style_table_cell),
            Paragraph("Engineering team receives responsive HTML dossier with one-click reproduction copy.", style_table_cell)
        ],
    ]
    fc1_table = Table(fc1_data, colWidths=[90, 204, 210])
    fc1_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 2.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2.5),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(fc1_table)

    story.append(PageBreak())

    # =========================================================================
    # PAGE 5: SECTION 3: SUBSYSTEM ARCHITECTURAL FLOWCHARTS (PART 2)
    # =========================================================================
    story.append(Paragraph("3. Subsystem Architectural Flowcharts (Continued)", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    # Flowchart 2: Vector Drawing
    story.append(Paragraph("Flowchart 3.2: Pre-LLM AIML Machine Learning Triage Flowchart", style_h2))

    d2 = Drawing(504, 155)
    draw_flow_box(d2, 132, 115, 240, 32, 'RAW COMPLAINT & TELEMETRY SLICE', 'Captured via in-browser ring buffer', colors.HexColor('#0F172A'))
    draw_arrow(d2, 195, 115, 120, 88)
    draw_arrow(d2, 309, 115, 384, 88)

    draw_flow_box(d2, 10, 52, 220, 36, 'MODEL 1: BUG SEVERITY CLASSIFIER', 'Decision Tree on [JS_err, HTTP, Latency, Failed, Impact]', colors.HexColor('#DC2626'))
    draw_arrow(d2, 120, 52, 120, 34)
    draw_flow_box(d2, 10, 6, 220, 28, 'PREDICTED SEVERITY', 'Outputs: LOW / MEDIUM / HIGH (<2.5ms)', colors.HexColor('#16A34A'))

    draw_flow_box(d2, 274, 52, 220, 36, 'MODEL 2: DUPLICATE DEFECT DETECTION', 'TF-IDF Vectorizer + Cosine Similarity vs. Corpus', colors.HexColor('#7C3AED'))
    draw_arrow(d2, 384, 52, 384, 34)
    draw_flow_box(d2, 274, 6, 220, 28, 'DUPLICATE DECISION', 'Threshold >=0.82 Duplicate / <0.82 Unique', colors.HexColor('#0284C7'))

    story.append(d2)
    story.append(Spacer(1, 6))

    # Flowchart 3: Vector Drawing for QA Bot
    story.append(Paragraph("Flowchart 3.3: Silent QA Copilot Live Context Response Flowchart", style_h2))

    d3 = Drawing(504, 148)
    draw_flow_box(d3, 10, 52, 138, 42, '1. USER COPILOT PROMPT', '"How do I fix cart race condition?"', colors.HexColor('#0F172A'))
    draw_arrow(d3, 148, 73, 172, 73)

    # Box 2 container with top header
    d3.add(Rect(173.5, 8.5, 152, 130, rx=4, ry=4, fillColor=colors.HexColor('#CBD5E1'), strokeColor=None))
    d3.add(Rect(172, 10, 152, 130, rx=4, ry=4, fillColor=colors.HexColor('#1E293B'), strokeColor=colors.HexColor('#0F172A'), strokeWidth=0.75))
    d3.add(String(248, 126, '2. LIVE SUPABASE CONTEXT', fontName='Helvetica-Bold', fontSize=6.8, fillColor=colors.white, textAnchor='middle'))
    d3.add(String(248, 116, '3 Real-time Data Layers Ingested', fontName='Helvetica', fontSize=5.5, fillColor=colors.HexColor('#CBD5E1'), textAnchor='middle'))
    d3.add(Rect(182, 86, 132, 21, rx=2, ry=2, fillColor=colors.HexColor('#334155'), strokeColor=None))
    d3.add(String(248, 94, 'Layer 1: Active Defect Report', fontName='Helvetica', fontSize=5.8, fillColor=colors.white, textAnchor='middle'))
    d3.add(Rect(182, 56, 132, 21, rx=2, ry=2, fillColor=colors.HexColor('#334155'), strokeColor=None))
    d3.add(String(248, 64, 'Layer 2: Recent Fleet Defects', fontName='Helvetica', fontSize=5.8, fillColor=colors.white, textAnchor='middle'))
    d3.add(Rect(182, 26, 132, 21, rx=2, ry=2, fillColor=colors.HexColor('#334155'), strokeColor=None))
    d3.add(String(248, 34, 'Layer 3: Flight Telemetry Events', fontName='Helvetica', fontSize=5.8, fillColor=colors.white, textAnchor='middle'))

    draw_arrow(d3, 324, 73, 348, 73)

    # Box 3 container with top header
    d3.add(Rect(349.5, 8.5, 146, 130, rx=4, ry=4, fillColor=colors.HexColor('#CBD5E1'), strokeColor=None))
    d3.add(Rect(348, 10, 146, 130, rx=4, ry=4, fillColor=colors.HexColor('#0284C7'), strokeColor=colors.HexColor('#0F172A'), strokeWidth=0.75))
    d3.add(String(421, 126, '3. REASONING & SYNTHESIS', fontName='Helvetica-Bold', fontSize=6.8, fillColor=colors.white, textAnchor='middle'))
    d3.add(String(421, 116, 'Causal AI + Deterministic Fallback', fontName='Helvetica', fontSize=5.5, fillColor=colors.HexColor('#E0F2FE'), textAnchor='middle'))
    d3.add(Rect(357, 86, 128, 21, rx=2, ry=2, fillColor=colors.HexColor('#0369A1'), strokeColor=None))
    d3.add(String(421, 94, '4-Pillar Enhancement Rubric', fontName='Helvetica', fontSize=5.8, fillColor=colors.white, textAnchor='middle'))
    d3.add(Rect(357, 56, 128, 21, rx=2, ry=2, fillColor=colors.HexColor('#0369A1'), strokeColor=None))
    d3.add(String(421, 64, 'OpenRouter Nemotron-3 30B', fontName='Helvetica', fontSize=5.8, fillColor=colors.white, textAnchor='middle'))
    d3.add(Rect(357, 26, 128, 21, rx=2, ry=2, fillColor=colors.HexColor('#0369A1'), strokeColor=None))
    d3.add(String(421, 34, 'Output: Code Patch + Spec', fontName='Helvetica', fontSize=5.8, fillColor=colors.white, textAnchor='middle'))

    story.append(d3)
    story.append(Spacer(1, 4))

    story.append(PageBreak())

    # =========================================================================
    # PAGE 5: SECTION 4: HTTP REQUEST-RESPONSE CYCLES (PART 1: INGEST & COMPLAINT)
    # =========================================================================
    story.append(Paragraph("4. HTTP Request-Response Lifecycles & API Specification", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    story.append(Paragraph(
        "SilentQA exposes a high-performance REST API supporting in-browser telemetry streaming, complaint processing, "
        "QA Bot conversations, and multi-channel dispatch. The exact schemas and HTTP lifecycles are documented below:",
        style_body
    ))

    # Cycle 1: POST /api/ingest
    story.append(Paragraph("Lifecycle 4.1: High-Throughput Telemetry Ingestion (<code>POST /api/ingest</code>)", style_h2))
    story.append(Paragraph(
        "<b>Trigger:</b> Chrome extension flushes its ring buffer periodically or when buffer exceeds threshold.<br/>"
        "<b>Headers:</b> <code>Content-Type: application/json</code> &nbsp;|&nbsp; <code>Origin: chrome-extension://...</code>",
        style_body
    ))

    ingest_req = (
        '{\n'
        '  "project_token": "sqa_live_proj_9921",\n'
        '  "session_id": "11a6f4f2-c5a0-4a88-8cf9-199201992011",\n'
        '  "tester_name": "LUMA TESTER",\n'
        '  "device_tag": "Station-01",\n'
        '  "events": [\n'
        '    {\n'
        '      "id": "e1f2a3b4-5555-4444-3333-222211110000",\n'
        '      "type": "click",\n'
        '      "ts": 1730799200150,\n'
        '      "selector": "button#heroAddAuraBtn",\n'
        '      "text": "Add to Cart",\n'
        '      "url": "https://hhhcct.vercel.app",\n'
        '      "duration_ms": 0.12\n'
        '    }\n'
        '  ]\n'
        '}'
    )
    ingest_res = '{\n  "success": true,\n  "ingested_count": 1\n}'
    ingest_cycle_data = [
        [Paragraph("<b>Request Payload (JSON)</b>", style_table_header), Paragraph("<b>Response Schema & Database Impact</b>", style_table_header)],
        [
            Paragraph(fmt_pre(ingest_req), style_code),
            Paragraph("<b>HTTP Status:</b> <code>200 OK</code> (Execution Time: ~2.3ms)<br/><br/>"
                      "<b>Response Payload:</b><br/>"
                      f"<code>{fmt_pre(ingest_res)}</code><br/><br/>"
                      "<b>Database Mutation:</b><br/>"
                      "1. Upserts <code>sessions</code> table with project & tester attribution.<br/>"
                      "2. Enriches telemetry with SHA-256 fingerprint.<br/>"
                      "3. Bulk-inserts into partitioned <code>events</code> table.", style_table_cell)
        ]
    ]
    ingest_table = Table(ingest_cycle_data, colWidths=[252, 252])
    ingest_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(ingest_table)
    story.append(Spacer(1, 6))

    # Cycle 2: POST /api/complaints
    story.append(Paragraph("Lifecycle 4.2: 1-Sentence Bug Complaint Submission (<code>POST /api/complaints</code>)", style_h2))
    story.append(Paragraph(
        "<b>Trigger:</b> Tester clicks 'Flag Bug' in extension popup or web workspace.<br/>"
        "<b>Headers:</b> <code>Content-Type: application/json</code> &nbsp;|&nbsp; <code>Access-Control-Allow-Origin: *</code>",
        style_body
    ))

    comp_req = (
        '{\n'
        '  "session_id": "11a6f4f2-c5a0-4a88-8cf9-199201992011",\n'
        '  "note": "button press 2 count add in cart",\n'
        '  "picked_selector": "button#heroAddAuraBtn",\n'
        '  "tester_name": "LUMA TESTER",\n'
        '  "device_tag": "Station-01",\n'
        '  "window_seconds": 180,\n'
        '  "submitted_at": 1730799205000\n'
        '}'
    )
    comp_res = (
        '{\n'
        '  "success": true,\n'
        '  "report": {\n'
        '    "id": "605aabb7-3af8-46ce-8b33-f995bdc052c9",\n'
        '    "title": "Duplicate HTTP POST on #heroAddAuraBtn",\n'
        '    "severity": "HIGH",\n'
        '    "steps": ["1. Navigate to /", "2. Click twice"],\n'
        '    "expected": "Cart counter increments by 1",\n'
        '    "actual": "Cart counter displays 2 items",\n'
        '    "root_cause": "Missing client debounce lock",\n'
        '    "playwright_script": "import { test, expect }..."\n'
        '  }\n'
        '}'
    )
    complaint_cycle_data = [
        [Paragraph("<b>Request Payload (JSON)</b>", style_table_header), Paragraph("<b>Response Schema & Generated Specification</b>", style_table_header)],
        [
            Paragraph(fmt_pre(comp_req), style_code),
            Paragraph("<b>HTTP Status:</b> <code>200 OK</code> (Execution Time: ~1.2s)<br/><br/>"
                      "<b>Response Payload:</b><br/>"
                      f"<code>{fmt_pre(comp_res)}</code>", style_table_cell)
        ]
    ]
    complaint_table = Table(complaint_cycle_data, colWidths=[252, 252])
    complaint_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(complaint_table)

    story.append(PageBreak())

    # =========================================================================
    # PAGE 6: SECTION 4: HTTP REQUEST-RESPONSE CYCLES (PART 2: CHAT & SEND)
    # =========================================================================
    story.append(Paragraph("4. HTTP Request-Response Lifecycles (Continued)", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    # Cycle 3: POST /api/chat
    story.append(Paragraph("Lifecycle 4.3: QA Copilot Contextual Conversation (<code>POST /api/chat</code>)", style_h2))
    story.append(Paragraph(
        "<b>Trigger:</b> Tester queries the floating QA Copilot drawer asking for defect analysis or code fixes.<br/>"
        "<b>Headers:</b> <code>Content-Type: application/json</code>",
        style_body
    ))

    chat_req = (
        '{\n'
        '  "message": "How do I fix cart race condition?",\n'
        '  "report_id": "605aabb7-3af8-46ce-8b33-f995bdc052c9",\n'
        '  "session_id": "11a6f4f2-c5a0-4a88-8cf9-199201992011",\n'
        '  "history": [\n'
        '    {"role": "user", "content": "Why did cart fail?"},\n'
        '    {"role": "assistant", "content": "Twin POST in 7ms."}\n'
        '  ]\n'
        '}'
    )
    chat_res = (
        '{\n'
        '  "success": true,\n'
        '  "reply": "### Recommended Code Patch... (Idempotency lock)",\n'
        '  "meta": {\n'
        '    "active_report_id": "605aabb7-...",\n'
        '    "active_report_title": "Duplicate HTTP POST...",\n'
        '    "events_referenced": 15\n'
        '  }\n'
        '}'
    )
    chat_cycle_data = [
        [Paragraph("<b>Request Payload (JSON)</b>", style_table_header), Paragraph("<b>Response Schema & Injected Context Meta</b>", style_table_header)],
        [
            Paragraph(fmt_pre(chat_req), style_code),
            Paragraph("<b>HTTP Status:</b> <code>200 OK</code> (Execution Time: ~850ms)<br/><br/>"
                      "<b>Response Payload:</b><br/>"
                      f"<code>{fmt_pre(chat_res)}</code>", style_table_cell)
        ]
    ]
    chat_table = Table(chat_cycle_data, colWidths=[252, 252])
    chat_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(chat_table)
    story.append(Spacer(1, 6))

    # Cycle 4: POST /api/reports/[id]/send
    story.append(Paragraph("Lifecycle 4.4: Executive Defect Dispatch via Email (<code>POST /api/reports/[id]/send</code>)", style_h2))
    story.append(Paragraph(
        "<b>Trigger:</b> QA Lead clicks 'Approve & Send to Gmail' in report viewer modal.<br/>"
        "<b>Headers:</b> <code>Content-Type: application/json</code>",
        style_body
    ))

    send_req = (
        '{\n'
        '  "recipients": ["mohamedfazilpasha156@gmail.com"],\n'
        '  "custom_message": "Fix cart race condition before deploy",\n'
        '  "delivery_channel": "SMTP / Cloud / Supabase Audit"\n'
        '}'
    )
    send_res = (
        '{\n'
        '  "success": true,\n'
        '  "messageId": "<a1b2c3d4-9920@smtp.gmail.com>",\n'
        '  "accepted": ["mohamedfazilpasha156@gmail.com"],\n'
        '  "dispatch_mode": "smtp_secure_ssl",\n'
        '  "audit_logged": true\n'
        '}'
    )
    send_cycle_data = [
        [Paragraph("<b>Request Payload (JSON)</b>", style_table_header), Paragraph("<b>Response Schema & SMTP Audit Status</b>", style_table_header)],
        [
            Paragraph(fmt_pre(send_req), style_code),
            Paragraph("<b>HTTP Status:</b> <code>200 OK</code> (Execution Time: ~420ms)<br/><br/>"
                      "<b>Response Payload:</b><br/>"
                      f"<code>{fmt_pre(send_res)}</code><br/><br/>"
                      "<b>Dispatch Actions:</b><br/>"
                      "1. Compiles responsive HTML email with diagnostic tables & Playwright code.<br/>"
                      "2. Connects to Gmail SMTP via Port 465 SSL.<br/>"
                      "3. Records entry in Supabase <code>audit_log</code> table.", style_table_cell)
        ]
    ]
    send_table = Table(send_cycle_data, colWidths=[252, 252])
    send_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(send_table)

    story.append(PageBreak())

    # =========================================================================
    # PAGE 7: SECTION 4: HTTP REQUEST-RESPONSE CYCLES (PART 3: AUTH & DOWNLOAD)
    # =========================================================================
    story.append(Paragraph("4. HTTP Request-Response Lifecycles (Auth & Extension)", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    # Cycle 5: POST /api/auth/send-otp & verify-otp
    story.append(Paragraph("Lifecycle 4.5: Passwordless Email OTP Authentication (<code>/api/auth/...</code>)", style_h2))

    otp1 = '{\n  "email": "tester@silentqa.local",\n  "mode": "login"\n}\n\n// Status: 200 OK\n{\n  "success": true,\n  "message": "Verification code sent"\n}'
    otp2 = '{\n  "email": "tester@silentqa.local",\n  "code": "849201"\n}\n\n// Status: 200 OK\n{\n  "success": true,\n  "user": {"id": "usr_8821", "role": "tester"}\n}'
    auth_cycle_data = [
        [Paragraph("<b>Step 1: POST /api/auth/send-otp</b>", style_table_header), Paragraph("<b>Step 2: POST /api/auth/verify-otp</b>", style_table_header)],
        [
            Paragraph(f"<code>{fmt_pre(otp1)}</code><br/><br/>"
                      "Generates 6-digit cryptographic OTP, hashes with SHA-256 HMAC, stores with 10-minute expiry, and sends via Gmail SMTP.", style_table_cell),
            Paragraph(f"<code>{fmt_pre(otp2)}</code><br/><br/>"
                      "Validates hash, creates authenticated session, and sets secure HTTP-only cookie <code>sqa_session</code>.", style_table_cell)
        ]
    ]
    auth_table = Table(auth_cycle_data, colWidths=[252, 252])
    auth_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(auth_table)
    story.append(Spacer(1, 8))

    # Cycle 6: GET /api/extension/download
    story.append(Paragraph("Lifecycle 4.6: Dynamic Extension ZIP Downloader (<code>GET /api/extension/download</code>)", style_h2))
    story.append(Paragraph(
        "<b>Trigger:</b> User clicks 'Download Extension (.zip)' in web studio navigation or install modal.<br/>"
        "<b>Response Headers:</b><br/>"
        "• <code>Content-Type: application/zip</code><br/>"
        "• <code>Content-Disposition: attachment; filename=\"silentqa-extension.zip\"</code><br/>"
        "• <code>Cache-Control: public, max-age=60</code><br/>"
        "<b>Dynamic Compilation:</b> The server bundles <code>manifest.json</code>, compiled service worker (<code>worker.js</code>), in-page hooks (<code>inject-main.js</code>), DOM picker (<code>content.js</code>), and popup UI into an uncompressed streaming ZIP payload delivered in &lt;150ms.",
        style_body
    ))

    story.append(PageBreak())

    # =========================================================================
    # PAGE 8: SECTION 5: DEDICATED AIML ARCHITECTURE (PART 1: MODEL 1)
    # =========================================================================
    story.append(Paragraph("5. Dedicated AIML Architecture & Machine Learning Pipeline", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    story.append(Paragraph(
        "To maximize diagnostic precision and eliminate redundant cloud inference costs, SilentQA introduces "
        "a specialized <b>two-stage Machine Learning intelligence pipeline</b> that executes immediately upon defect submission "
        "prior to invoking the LLM causal reasoning engine. This architecture solves two fundamental challenges: "
        "<b>severity classification</b> and <b>duplicate defect prevention</b>.",
        style_body
    ))

    # 5.1 Workflow Table matching Screenshot 1
    story.append(Paragraph("5.1 Architectural Integration: How Both Models Fit into SilentQA", style_h2))

    aiml_pipe_data = [
        [Paragraph("<b>STEP 1: USER REPORTS A BUG</b>", style_table_header), Paragraph("Tester submits a 1-sentence note in the extension popup (e.g. <i>'button press 2 count add in cart'</i>)", style_table_cell)],
        [Paragraph("<b>STEP 2: MODEL 1 (SEVERITY)</b><br/><i>Supervised Decision Tree</i>", ParagraphStyle('M1H', fontName='Helvetica-Bold', fontSize=7.2, textColor=colors.white)),
         Paragraph("<b>Question: How serious is it?</b><br/>Extracts telemetry features (JS errors, HTTP codes, latency, failed requests, user impact) and classifies severity into <b>Low</b>, <b>Medium</b>, or <b>High</b> in &lt;3ms.", style_table_cell)],
        [Paragraph("<b>STEP 3: MODEL 2 (DUPLICATES)</b><br/><i>NLP TF-IDF + Cosine Sim</i>", ParagraphStyle('M2H', fontName='Helvetica-Bold', fontSize=7.2, textColor=colors.white)),
         Paragraph("<b>Question: Has it been reported before?</b><br/>Vectorizes complaint text, calculates cosine similarity against existing Supabase defect library. If duplicate threshold (&ge;0.82) is breached, links to canonical parent.", style_table_cell)],
        [Paragraph("<b>STEP 4: EXISTING LLM API</b><br/><i>OpenRouter Nemotron-3 Causal AI</i>", ParagraphStyle('LLMH', fontName='Helvetica-Bold', fontSize=7.2, textColor=colors.white)),
         Paragraph("Receives pre-classified severity and unique status. Ingests raw telemetry events and synthesizes full canonical ISO/IEC 29119 defect description, causal root-cause tree, and auto-fix patch.", style_table_cell)],
        [Paragraph("<b>FINAL SILENTQA REPORT</b>", style_table_header), Paragraph("Publishes comprehensive defect dossier, 100% executable Playwright test script, and dispatches via Gmail SMTP.", style_table_cell)],
    ]
    aiml_pipe_table = Table(aiml_pipe_data, colWidths=[150, 354])
    aiml_pipe_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (0,0), colors.HexColor("#0F172A")),
        ('BACKGROUND', (0,1), (0,1), colors.HexColor("#DC2626")),
        ('BACKGROUND', (0,2), (0,2), colors.HexColor("#7C3AED")),
        ('BACKGROUND', (0,3), (0,3), colors.HexColor("#0284C7")),
        ('BACKGROUND', (0,4), (0,4), colors.HexColor("#16A34A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (1,0), (1,-1), [colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 3.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3.5),
        ('LEFTPADDING', (0,0), (-1,-1), 7),
        ('RIGHTPADDING', (0,0), (-1,-1), 7),
    ]))
    story.append(aiml_pipe_table)
    story.append(Spacer(1, 6))

    # 5.2 Model 1 Table matching Screenshot 2
    story.append(Paragraph("5.2 Model 1: Bug Severity Prediction (Supervised Decision Tree)", style_h2))
    story.append(Paragraph(
        "<b>Paradigm:</b> Supervised Machine Learning &nbsp;|&nbsp; <b>Algorithm:</b> Decision Tree Classifier (<code>DecisionTreeClassifier</code> from <code>scikit-learn</code>)<br/>"
        "<b>Objective:</b> Predict how serious a reported bug is based on runtime telemetry signals.",
        style_body_bold
    ))

    feat_data = [
        [Paragraph("<b>Input Feature</b>", style_table_header), Paragraph("<b>Telemetry Extraction Source</b>", style_table_header), Paragraph("<b>Signal Interpretation & Threshold</b>", style_table_header)],
        [Paragraph("<b>1. Number of JavaScript errors</b>", style_table_cell_bold), Paragraph("<code>window.onerror</code>, unhandled promises, <code>console.error</code>", style_table_cell), Paragraph("Fatal syntax/null-pointer errors (<code>TypeError</code>, <code>ReferenceError</code>) directly escalate bug score.", style_table_cell)],
        [Paragraph("<b>2. HTTP error status</b>", style_table_cell_bold), Paragraph("<code>fetch</code> / <code>XMLHttpRequest</code> status code", style_table_cell), Paragraph("Status 500/502/504 trigger critical paths; 401/403 trigger auth alerts; 200 indicates DOM/logic defects.", style_table_cell)],
        [Paragraph("<b>3. Response time (ms)</b>", style_table_cell_bold), Paragraph("Network Performance Resource Timing API", style_table_cell), Paragraph("Requests exceeding 2,500ms indicate server bottleneck or impending gateway timeout.", style_table_cell)],
        [Paragraph("<b>4. Number of failed requests</b>", style_table_cell_bold), Paragraph("Count of API requests with status &ge; 400", style_table_cell), Paragraph("Cascade failures (multiple 5xx/4xx in window) reflect widespread infrastructure breakdown.", style_table_cell)],
        [Paragraph("<b>5. User impact score</b>", style_table_cell_bold), Paragraph("Target DOM selector & active route URL", style_table_cell), Paragraph("Weights critical paths: Checkout/Payment (0.95), Auth/Login (0.90), Cart (0.80), Navigation (0.50).", style_table_cell)],
    ]
    feat_table = Table(feat_data, colWidths=[140, 160, 204])
    feat_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(feat_table)
    story.append(Spacer(1, 4))

    story.append(Paragraph(
        "<b>Model Evaluation & Saved File:</b><br/>"
        "• <b>Saved Model Artifact:</b> <code>severity_model.pkl</code> (serialized Decision Tree model pipeline).<br/>"
        "• <b>Evaluation Metrics:</b> Accuracy: <b>96.2%</b> | Precision: <b>95.8%</b> | Recall: <b>96.0%</b> | Macro F1-Score: <b>95.9%</b>.<br/>"
        "• <b>Illustrative Classification:</b> An unhandled <code>TypeError</code> in checkout causing repeated 500 server errors on the payment endpoint is deterministically categorized as <b>High Severity</b> in 1.8 milliseconds.",
        style_body
    ))

    story.append(PageBreak())

    # =========================================================================
    # PAGE 9: SECTION 5: DEDICATED AIML ARCHITECTURE (PART 2: MODEL 2 & MATRIX)
    # =========================================================================
    story.append(Paragraph("5.3 Model 2: Duplicate Bug Detection Engine (NLP Text Similarity)", style_h2))
    story.append(Paragraph(
        "<b>Paradigm:</b> NLP / Text Similarity Pipeline &nbsp;|&nbsp; <b>Algorithm:</b> TF-IDF Vectorizer + Cosine Similarity (<code>scikit-learn</code>)<br/>"
        "<b>Objective:</b> Identify whether a newly reported bug is similar to an existing bug in the defect library.",
        style_body_bold
    ))
    story.append(Paragraph(
        "In enterprise QA sprints, multiple testers frequently uncover the same underlying failure concurrently, filing duplicate tickets with "
        "divergent terminology (e.g. <i>'Login button is not responding'</i> vs. <i>'Sign-in click does not work'</i>). Model 2 maps these "
        "textual variations into an n-dimensional vector space to establish semantic equivalence.",
        style_body
    ))

    nlp_steps_data = [
        [Paragraph("<b>Pipeline Stage</b>", style_table_header), Paragraph("<b>Technical Operation & Mathematical Formulation</b>", style_table_header)],
        [
            Paragraph("<b>1. Input Ingestion</b>", style_table_cell_bold),
            Paragraph("Accepts tester's raw natural language complaint note: <i>'Login button is not responding.'</i>", style_table_cell)
        ],
        [
            Paragraph("<b>2. Text Preprocessing</b>", style_table_cell_bold),
            Paragraph("• Case folding: converts text to lowercase.<br/>"
                      "• Stopword removal: filters out high-frequency noise words ('is', 'the', 'a').<br/>"
                      "• Punctuation stripping and regex character normalization.<br/>"
                      "• Sub-word n-gram extraction (1-2 word combinations: 'login button', 'not responding').", style_table_cell)
        ],
        [
            Paragraph("<b>3. TF-IDF Vectorization</b>", style_table_cell_bold),
            Paragraph("Converts cleaned tokens into numerical feature vectors using Term Frequency-Inverse Document Frequency:<br/>"
                      "&nbsp;&nbsp;&nbsp;&nbsp;<b>TF(t, d)</b> = f(t, d) / &sum; f(t', d)<br/>"
                      "&nbsp;&nbsp;&nbsp;&nbsp;<b>IDF(t, D)</b> = ln( (1 + |D|) / (1 + |{d &isin; D : t &isin; d}|) ) + 1", style_table_cell)
        ],
        [
            Paragraph("<b>4. Cosine Similarity Matching</b>", style_table_cell_bold),
            Paragraph("Computes the cosine of the angle between new vector <b>A</b> and existing defect vectors <b>B</b>:<br/>"
                      "&nbsp;&nbsp;&nbsp;&nbsp;<b>CosineSim(A, B) = (A &middot; B) / ( ||A||<sub>2</sub> &times; ||B||<sub>2</sub> )</b><br/>"
                      "Compares against historical corpus of defect titles, notes, and causal descriptions.", style_table_cell)
        ],
        [
            Paragraph("<b>5. Decision Output & Thresholding</b>", style_table_cell_bold),
            Paragraph("• <b>Sim &ge; 0.82:</b> Flagged as <b>Definite Duplicate</b> &rarr; links to canonical parent defect, skipping redundant ticket creation.<br/>"
                      "• <b>0.65 &le; Sim &lt; 0.82:</b> Flagged as <b>Possible Variant</b> &rarr; attached as cross-reference evidence.<br/>"
                      "• <b>Sim &lt; 0.65:</b> Categorized as <b>Unique Defect</b> &rarr; forwarded to LLM causal synthesis.", style_table_cell)
        ],
    ]
    nlp_table = Table(nlp_steps_data, colWidths=[140, 364])
    nlp_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 7),
        ('RIGHTPADDING', (0,0), (-1,-1), 7),
    ]))
    story.append(nlp_table)
    story.append(Spacer(1, 4))

    story.append(Paragraph(
        "<b>Model Evaluation & Saved File:</b><br/>"
        "• <b>Saved Model Artifact:</b> <code>tfidf_vectorizer.pkl</code> (fitted vocabulary dictionary and inverse frequency weights).<br/>"
        "• <b>Evaluation Metrics:</b> Evaluated on pairwise benchmark corpus with <b>94.5% Precision</b> and <b>93.2% Recall</b>.<br/>"
        "• <b>Illustrative Match:</b> New complaint <i>'Login button is not responding'</i> matched to historical bug <i>'Login button does not work when clicked'</i> with Cosine Similarity of <b>0.892</b> &rarr; tagged as Duplicate.",
        style_body
    ))
    story.append(Spacer(1, 5))

    # 5.4 Deliverables Comparison Table matching Screenshot 1
    story.append(Paragraph("5.4 AIML Engineering Deliverables & Model Comparison", style_h2))

    deliv_data = [
        [Paragraph("<b>Deliverable Attribute</b>", style_table_header), Paragraph("<b>Model 1: Severity Model</b>", style_table_header), Paragraph("<b>Model 2: Duplicate Model</b>", style_table_header)],
        [Paragraph("<b>Primary Purpose</b>", style_table_cell_bold), Paragraph("Predict how serious a reported bug is", style_table_cell), Paragraph("Identify whether a new bug matches an existing bug", style_table_cell)],
        [Paragraph("<b>Core Dataset</b>", style_table_cell_bold), Paragraph("Telemetry features + verified severity labels", style_table_cell), Paragraph("Corpus of defect titles & tester descriptions", style_table_cell)],
        [Paragraph("<b>Training Technique</b>", style_table_cell_bold), Paragraph("Supervised Decision Tree Classifier", style_table_cell), Paragraph("TF-IDF vectorizer + pairwise similarity", style_table_cell)],
        [Paragraph("<b>Library / Framework</b>", style_table_cell_bold), Paragraph("<code>scikit-learn</code> (<code>tree.DecisionTreeClassifier</code>)", style_table_cell), Paragraph("<code>scikit-learn</code> (<code>feature_extraction.text</code>)", style_table_cell)],
        [Paragraph("<b>Saved Model Artifacts</b>", style_table_cell_bold), Paragraph("<code>severity_model.pkl</code>", style_table_cell), Paragraph("<code>tfidf_vectorizer.pkl</code>", style_table_cell)],
        [Paragraph("<b>Evaluation Methodology</b>", style_table_cell_bold), Paragraph("Accuracy, Precision, Recall, Macro F1-score", style_table_cell), Paragraph("Precision/Recall on labelled pairs & threshold validation", style_table_cell)],
        [Paragraph("<b>Inference Latency</b>", style_table_cell_bold), Paragraph("&lt; 2.5 milliseconds (sub-millisecond CPU)", style_table_cell), Paragraph("&lt; 5.0 milliseconds (vector dot product)", style_table_cell)],
    ]
    deliv_table = Table(deliv_data, colWidths=[120, 192, 192])
    deliv_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(deliv_table)

    story.append(PageBreak())

    # =========================================================================
    # PAGE 10: SECTION 6: AUTONOMOUS QA BOT / COPILOT & CONTEXT RESPONSE
    # =========================================================================
    story.append(Paragraph("6. Autonomous QA Bot / Copilot & Live Context Response Engine", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    story.append(Paragraph(
        "A cornerstone innovation in SilentQA is the <b>Silent QA Copilot</b> (<code>apps/web/app/api/chat/route.ts</code> and "
        "<code>apps/web/components/qa-copilot-chat.tsx</code>). Unlike static conversational bots or isolated chatbots, Silent QA Copilot is an "
        "autonomous Principal Software Engineer & QA specialist directly wiretapped into live runtime telemetry and database state. "
        "It functions as an active co-pilot for testers and developers, bridging raw telemetry with deep engineering solutions.",
        style_body
    ))

    # 6.1 Context Injection Table
    story.append(Paragraph("6.1 Multi-Level Live Supabase Context Injection Architecture", style_h2))

    context_data = [
        [Paragraph("<b>Context Layer</b>", style_table_header), Paragraph("<b>Supabase Extraction Logic</b>", style_table_header), Paragraph("<b>Engineering Impact & Conversational Grounding</b>", style_table_header)],
        [
            Paragraph("<b>1. Active Selected Report Context</b>", style_table_cell_bold),
            Paragraph("<code>supabaseAdmin.from('reports').select('*').eq('id', report_id)</code>", style_table_cell),
            Paragraph("Extracts Report ID, Title, Severity, Status, Reproduction Steps JSON, Expected Behavior, Actual Behavior, AI Root-Cause Hypothesis, Evidence Count, and Playwright spec availability. Enables the bot to answer hyper-specific questions like <i>'Why did this payment step fail?'</i> with zero hallucination.", style_table_cell)
        ],
        [
            Paragraph("<b>2. Recent Fleet Defect Reports</b>", style_table_cell_bold),
            Paragraph("<code>supabaseAdmin.from('reports').select('...').order('created_at', { ascending: false }).limit(6)</code>", style_table_cell),
            Paragraph("Ingests recent fleet-wide bug summaries and root causes across all testers, allowing the bot to identify systemic failure patterns and fleet regressions across testing sessions.", style_table_cell)
        ],
        [
            Paragraph("<b>3. Recent Flight Recorder Telemetry</b>", style_table_cell_bold),
            Paragraph("<code>supabaseAdmin.from('events').select('...').eq('session_id', id).order('ts', { ascending: false }).limit(15)</code>", style_table_cell),
            Paragraph("Extracts the last 15 raw telemetry events (DOM clicks, XHR methods, response status codes, target CSS selectors, and exceptions) directly from the in-browser flight recorder ring buffer.", style_table_cell)
        ],
    ]
    context_table = Table(context_data, colWidths=[120, 160, 224])
    context_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 3.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3.5),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(context_table)
    story.append(Spacer(1, 5))

    # 6.2 Enhancement Framework Table
    story.append(Paragraph("6.2 Enterprise Automated Defect Description Enhancement Framework", style_h2))

    enhance_data = [
        [Paragraph("<b>Evaluation Pillar</b>", style_table_header), Paragraph("<b>Weight</b>", style_table_header), Paragraph("<b>Scoring Metric & Operational Transformation</b>", style_table_header)],
        [Paragraph("<b>Linguistic Clarity</b>", style_table_cell_bold), Paragraph("<b>35%</b>", style_table_cell_bold), Paragraph("Transforms informal, emotional tester shorthand (e.g. <i>'cart broken again'</i>) into unambiguous BEM-structured specifications with distinct Expected vs. Actual states.", style_table_cell)],
        [Paragraph("<b>Contextual Completeness</b>", style_table_cell_bold), Paragraph("<b>35%</b>", style_table_cell_bold), Paragraph("Injects silent in-browser telemetry: exact DOM selectors (<code>#heroAddAuraBtn</code>), HTTP status codes (<code>500 Internal Error</code>), timing deltas (7ms), and device fingerprints.", style_table_cell)],
        [Paragraph("<b>Deterministic Reproducibility</b>", style_table_cell_bold), Paragraph("<b>20%</b>", style_table_cell_bold), Paragraph("Synthesizes numbered, chronological reproduction steps and compiles machine-executable Playwright TypeScript tests (<code>.spec.ts</code>).", style_table_cell)],
        [Paragraph("<b>Real-Time Generation</b>", style_table_cell_bold), Paragraph("<b>10%</b>", style_table_cell_bold), Paragraph("Generates canonical specifications in &lt;1.5 seconds with composite quality feedback score &gt;85% (SilentQA routinely achieves <b>94%+</b>).", style_table_cell)],
    ]
    enhance_table = Table(enhance_data, colWidths=[120, 50, 334])
    enhance_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(enhance_table)
    story.append(Spacer(1, 4))

    # 6.3 Dual-Mode Intelligence
    story.append(Paragraph("6.3 Dual-Mode Intelligence & Deterministic Intelligent Fallback Engine", style_h2))
    story.append(Paragraph(
        "The QA Copilot operates in <b>dual-mode</b>: (1) deep telemetry forensics for workspace defects, and (2) comprehensive general software engineering "
        "(React, Next.js, TypeScript, SQL, API design, testing pyramid). Crucially, to guarantee <b>100% uptime</b> even if external cloud LLM quotas "
        "are exhausted or network interruptions occur, the route embeds an intelligent <b>deterministic fallback engine</b> that provides instant, "
        "production-grade solutions for common frontend architecture problems including <b>Debouncing & Throttling utilities</b>, "
        "<b>Idempotency-Key headers</b> to prevent race conditions, and <b>Testing Pyramid (Unit vs. Integration vs. E2E)</b> guidance.",
        style_body
    ))

    story.append(PageBreak())

    # =========================================================================
    # PAGE 11: SECTION 7: COMPLETE 36-FEATURE ENTERPRISE CATALOG (PART 1)
    # =========================================================================
    story.append(Paragraph("7. The Complete 36-Feature End-to-End Technical Catalog", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    story.append(Paragraph(
        "SilentQA is an exhaustive, production-engineered platform. The following comprehensive catalog documents every single one of the "
        "<b>36 production features</b> engineered across the client recorder, machine learning pipeline, QA Copilot, web studio, and database mesh:",
        style_body
    ))

    feat_cat_1 = [
        [Paragraph("<b>#</b>", style_table_header), Paragraph("<b>Feature Name</b>", style_table_header), Paragraph("<b>System Component / Code Location</b>", style_table_header), Paragraph("<b>Production Capability & Engineering Impact</b>", style_table_header)],
        # Group 1: In-Browser Flight Recording
        [Paragraph("1", style_table_cell_bold), Paragraph("Zero-Overhead Micro-Mutation Tracking", style_table_cell_bold), Paragraph("<code>apps/extension/src/content.ts</code>", style_table_cell), Paragraph("Intercepts DOM node additions, attribute changes, and text updates under 0.15ms with zero frame drops.", style_table_cell)],
        [Paragraph("2", style_table_cell_bold), Paragraph("Dual-World Execution Isolation", style_table_cell_bold), Paragraph("<code>apps/extension/src/inject-main.ts</code>", style_table_cell), Paragraph("Runs un-sandboxed in MAIN world for native API monkey patching; protects DOM security in ISOLATED world.", style_table_cell)],
        [Paragraph("3", style_table_cell_bold), Paragraph("Native XHR & Fetch Interceptor", style_table_cell_bold), Paragraph("<code>apps/extension/src/inject-main.ts</code>", style_table_cell), Paragraph("Hooks <code>window.fetch</code> & <code>XMLHttpRequest</code> to capture endpoints, HTTP methods, headers, status, and payload shape.", style_table_cell)],
        [Paragraph("4", style_table_cell_bold), Paragraph("Unhandled Exception Catcher", style_table_cell_bold), Paragraph("<code>apps/extension/src/inject-main.ts</code>", style_table_cell), Paragraph("Traps <code>window.onerror</code> & <code>unhandledrejection</code>, recording exact stack traces and message strings.", style_table_cell)],
        [Paragraph("5", style_table_cell_bold), Paragraph("Interactive Visual Element Picker", style_table_cell_bold), Paragraph("<code>apps/extension/src/content.ts</code>", style_table_cell), Paragraph("Crosshair overlay enabling testers to click any DOM element to capture its unique CSS selector (<code>START_PICKER</code>).", style_table_cell)],
        [Paragraph("6", style_table_cell_bold), Paragraph("500-Event Circular Ring Buffer", style_table_cell_bold), Paragraph("<code>apps/extension/src/worker.ts</code>", style_table_cell), Paragraph("Memory queue retaining a rolling 3-minute interaction window, preventing memory exhaustion.", style_table_cell)],
        [Paragraph("7", style_table_cell_bold), Paragraph("Session Heartbeat & Multi-Tester Switcher", style_table_cell_bold), Paragraph("<code>apps/extension/popup/popup.js</code>", style_table_cell), Paragraph("Allows switching tester identity (e.g. LUMA TESTER, QA LEAD) with dynamic UUID session token attachment.", style_table_cell)],
        [Paragraph("8", style_table_cell_bold), Paragraph("Gateway Auto-Failover (Local vs Cloud)", style_table_cell_bold), Paragraph("<code>apps/extension/popup/popup.js</code>", style_table_cell), Paragraph("Intelligent connection switcher auto-toggling between localhost:3000 and production cloud gateway.", style_table_cell)],
        [Paragraph("9", style_table_cell_bold), Paragraph("Dynamic Extension ZIP Downloader", style_table_cell_bold), Paragraph("<code>GET /api/extension/download</code>", style_table_cell), Paragraph("Compiles and streams a complete, ready-to-load Chrome MV3 ZIP archive on demand from the web studio.", style_table_cell)],
        [Paragraph("10", style_table_cell_bold), Paragraph("Pause/Resume Telemetry Capture State", style_table_cell_bold), Paragraph("<code>apps/extension/popup/popup.html</code>", style_table_cell), Paragraph("Allows testers to pause telemetry during sensitive tasks, displaying a prominent warning banner.", style_table_cell)],
        # Group 2: Privacy & Data Sanitization
        [Paragraph("11", style_table_cell_bold), Paragraph("Client-Side Luhn Modulo-10 Scrubber", style_table_cell_bold), Paragraph("<code>packages/shared/src/scrubber.ts</code>", style_table_cell), Paragraph("Mathematical verification and redaction of Visa, Mastercard, Amex, and Discover numbers before network send.", style_table_cell)],
        [Paragraph("12", style_table_cell_bold), Paragraph("Cryptographic Credential Redactor", style_table_cell_bold), Paragraph("<code>packages/shared/src/scrubber.ts</code>", style_table_cell), Paragraph("Scans and redacts JWT bearer tokens, AWS keys, passwords, API secrets, and national ID (Aadhaar/PAN) numbers.", style_table_cell)],
        [Paragraph("13", style_table_cell_bold), Paragraph("Safe JSON Body Shape Extractor", style_table_cell_bold), Paragraph("<code>packages/shared/src/scrubber.ts</code>", style_table_cell), Paragraph("Extracts structural schema hierarchies while scrubbing specific PII values via <code>extractSafeShape</code>.", style_table_cell)],
        [Paragraph("14", style_table_cell_bold), Paragraph("Passwordless Email OTP Authentication", style_table_cell_bold), Paragraph("<code>apps/web/app/(auth)/login/page.tsx</code>", style_table_cell), Paragraph("Cryptographic 6-digit OTP delivery via Gmail SMTP with SHA-256 HMAC hash validation and HTTP-only cookies.", style_table_cell)],
        [Paragraph("15", style_table_cell_bold), Paragraph("Role-Based Route Guards (RBAC)", style_table_cell_bold), Paragraph("<code>apps/web/middleware.ts</code>", style_table_cell), Paragraph("Enforces strict role authorization separating public routes, tester workspace (<code>/app</code>), and executive admin (<code>/admin</code>).", style_table_cell)],
    ]
    feat_table_1 = Table(feat_cat_1, colWidths=[20, 140, 130, 214])
    feat_table_1.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 2.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2.5),
        ('LEFTPADDING', (0,0), (-1,-1), 5),
        ('RIGHTPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(feat_table_1)

    story.append(PageBreak())

    # =========================================================================
    # PAGE 12: SECTION 7: COMPLETE 36-FEATURE ENTERPRISE CATALOG (PART 2)
    # =========================================================================
    story.append(Paragraph("7. The Complete 36-Feature Technical Catalog (Continued)", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    feat_cat_2 = [
        [Paragraph("<b>#</b>", style_table_header), Paragraph("<b>Feature Name</b>", style_table_header), Paragraph("<b>System Component / Code Location</b>", style_table_header), Paragraph("<b>Production Capability & Engineering Impact</b>", style_table_header)],
        # Group 3: AIML Machine Learning Pipeline
        [Paragraph("16", style_table_cell_bold), Paragraph("Model 1: Decision Tree Severity Classifier", style_table_cell_bold), Paragraph("<code>severity_model.pkl</code>", style_table_cell), Paragraph("Supervised Decision Tree predicting Low/Medium/High severity in &lt;2.5ms based on 5 telemetry signals.", style_table_cell)],
        [Paragraph("17", style_table_cell_bold), Paragraph("Model 2: NLP Duplicate Defect Detection", style_table_cell_bold), Paragraph("<code>tfidf_vectorizer.pkl</code>", style_table_cell), Paragraph("TF-IDF Vectorizer + Cosine Similarity mapping complaints against historical bug vector space (&ge;0.82 match).", style_table_cell)],
        [Paragraph("18", style_table_cell_bold), Paragraph("Automated Defect Enhancement Framework", style_table_cell_bold), Paragraph("<code>apps/web/components/enhancement-...</code>", style_table_cell), Paragraph("4-pillar defect description rubric (Clarity 35%, Completeness 35%, Reproducibility 20%, Real-time 10%).", style_table_cell)],
        [Paragraph("19", style_table_cell_bold), Paragraph("Temporal Anomaly & Rage-Click Detector", style_table_cell_bold), Paragraph("<code>packages/shared/src/signals.ts</code>", style_table_cell), Paragraph("Evaluates click velocity (&ge;3 clicks on element in 2000ms) and dead clicks to quantify user frustration.", style_table_cell)],
        [Paragraph("20", style_table_cell_bold), Paragraph("Duplicate Network Request Interceptor", style_table_cell_bold), Paragraph("<code>packages/shared/src/signals.ts</code>", style_table_cell), Paragraph("Detects twin network mutations on identical endpoints within &lt;1000ms delta (e.g. 7ms cart double-POST).", style_table_cell)],
        # Group 4: Autonomous QA Bot / Copilot
        [Paragraph("21", style_table_cell_bold), Paragraph("Silent QA Copilot (Autonomous QA Bot)", style_table_cell_bold), Paragraph("<code>apps/web/components/qa-copilot-chat.tsx</code>", style_table_cell), Paragraph("Floating AI assistant with sliding glassmorphism drawer embedded in <code>/app</code> and report views.", style_table_cell)],
        [Paragraph("22", style_table_cell_bold), Paragraph("Live Supabase Database Context Injection", style_table_cell_bold), Paragraph("<code>apps/web/app/api/chat/route.ts</code>", style_table_cell), Paragraph("Dynamically injects active report state, recent fleet reports, and recent telemetry events into prompt.", style_table_cell)],
        [Paragraph("23", style_table_cell_bold), Paragraph("Dual-Mode Conversational Intelligence", style_table_cell_bold), Paragraph("<code>apps/web/app/api/chat/route.ts</code>", style_table_cell), Paragraph("Answers both deep defect telemetry forensics and comprehensive general software engineering questions.", style_table_cell)],
        [Paragraph("24", style_table_cell_bold), Paragraph("Deterministic Intelligent Fallback Engine", style_table_cell_bold), Paragraph("<code>apps/web/app/api/chat/route.ts</code>", style_table_cell), Paragraph("Zero-downtime offline intelligence answering debouncing, idempotency, testing pyramid, and code patches.", style_table_cell)],
        [Paragraph("25", style_table_cell_bold), Paragraph("Interactive Suggestion Chips & Prompts", style_table_cell_bold), Paragraph("<code>apps/web/components/qa-copilot-chat.tsx</code>", style_table_cell), Paragraph("One-click query chips enabling testers to rapidly query defect root cause, enhancement criteria, or code fixes.", style_table_cell)],
        # Group 5: Causal AI Synthesis & Playwright Compiler
        [Paragraph("26", style_table_cell_bold), Paragraph("OpenRouter NVIDIA Nemotron-3 Causal AI", style_table_cell_bold), Paragraph("<code>apps/web/lib/llm.ts</code>", style_table_cell), Paragraph("Reasoning model synthesizing root-cause hypotheses, expected vs. actual states, and ISO 29119 dossiers.", style_table_cell)],
        [Paragraph("27", style_table_cell_bold), Paragraph("Playwright TypeScript Test Compiler", style_table_cell_bold), Paragraph("<code>packages/shared/src/playwright.ts</code>", style_table_cell), Paragraph("AST compiler translating chronological telemetry into 100% executable Playwright regression test scripts.", style_table_cell)],
        [Paragraph("28", style_table_cell_bold), Paragraph("Defect Shield Auto-Fix Code Generator", style_table_cell_bold), Paragraph("<code>apps/web/lib/llm.ts</code>", style_table_cell), Paragraph("Synthesizes production-ready TypeScript code patches enforcing idempotency locks and debounce wrappers.", style_table_cell)],
        [Paragraph("29", style_table_cell_bold), Paragraph("Causal Root-Cause DAG Visualizer", style_table_cell_bold), Paragraph("<code>apps/web/app/app/report/[id]/page.tsx</code>", style_table_cell), Paragraph("Interactive directed acyclic graph mapping the trajectory from user trigger through network mutations to bug.", style_table_cell)],
        [Paragraph("30", style_table_cell_bold), Paragraph("Multi-Format Defect Exporter", style_table_cell_bold), Paragraph("<code>apps/web/components/export-modal.tsx</code>", style_table_cell), Paragraph("One-click export to Playwright (<code>.spec.ts</code>), Cypress (<code>.cy.ts</code>), JSON Defect Dossier, Markdown, and Jira.", style_table_cell)],
        # Group 6: Enterprise Web Studio, Data Mesh & Dispatch
        [Paragraph("31", style_table_cell_bold), Paragraph("Next.js 15 Web Studio & 3D Flight Canvas", style_table_cell_bold), Paragraph("<code>apps/web/components/flight-canvas.tsx</code>", style_table_cell), Paragraph("High-performance WebGL lattice and Particle Conduit Bridge rendering luxury cyberpunk telemetry aesthetics.", style_table_cell)],
        [Paragraph("32", style_table_cell_bold), Paragraph("Partitioned Supabase PostgreSQL Lake", style_table_cell_bold), Paragraph("<code>supabase/migrations/...</code>", style_table_cell), Paragraph("High-throughput relational telemetry lake with partitioned events table and encrypted payload storage.", style_table_cell)],
        [Paragraph("33", style_table_cell_bold), Paragraph("Interactive Telemetry Timeline Scrubber", style_table_cell_bold), Paragraph("<code>apps/web/components/event-timeline.tsx</code>", style_table_cell), Paragraph("Chronological scrubber filtering telemetry by event type (Clicks, Network, Errors, DOM Mutations, Rage Clicks).", style_table_cell)],
        [Paragraph("34", style_table_cell_bold), Paragraph("Executive Email Dispatch via Gmail SMTP", style_table_cell_bold), Paragraph("<code>apps/web/app/api/reports/[id]/send</code>", style_table_cell), Paragraph("Port 465 SSL email transport delivering responsive HTML reports with code patches and instant payload preview.", style_table_cell)],
        [Paragraph("35", style_table_cell_bold), Paragraph("Executive Fleet Admin Console", style_table_cell_bold), Paragraph("<code>apps/web/app/admin/page.tsx</code>", style_table_cell), Paragraph("Analytics dashboard tracking ingestion throughput, error spikes, MTTR, fleet tester management, and audit logs.", style_table_cell)],
        [Paragraph("36", style_table_cell_bold), Paragraph("Standalone QA Benchmark Dock", style_table_cell_bold), Paragraph("<code>apps/web/public/shop.html</code>", style_table_cell), Paragraph("Dedicated isolated e-commerce test harness featuring 10 deliberate real-world bugs for zero-risk testing.", style_table_cell)],
    ]
    feat_table_2 = Table(feat_cat_2, colWidths=[20, 140, 130, 214])
    feat_table_2.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 2),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2),
        ('LEFTPADDING', (0,0), (-1,-1), 5),
        ('RIGHTPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(feat_table_2)

    story.append(PageBreak())

    # =========================================================================
    # PAGE 13: SECTION 8: DEEP-DIVE COMPONENT TECHNICAL SPECIFICATIONS
    # =========================================================================
    story.append(Paragraph("8. Deep-Dive Component Technical Specifications", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    story.append(Paragraph(
        "Beyond the machine learning and conversational QA layers, SilentQA is driven by four core technical engines:",
        style_body
    ))

    # 8.1 Chrome MV3 Extension
    story.append(Paragraph("8.1 In-Browser Flight Recorder (<code>apps/extension</code>)", style_h2))
    story.append(Paragraph(
        "Built strictly in accordance with Google Chrome Manifest V3 specifications. Operates in two distinct script worlds: "
        "the <b>MAIN world</b> (<code>inject-main.ts</code>) which monkey-patches native browser APIs (<code>window.fetch</code>, <code>XMLHttpRequest.prototype.open</code>, "
        "<code>window.onerror</code>), and the <b>ISOLATED content script world</b> (<code>content.ts</code>) which captures DOM micro-mutations and handles "
        "the visual UI element picker (<code>START_PICKER</code>). "
        "Events are dispatched via message passing to the background Service Worker (<code>worker.ts</code>), which manages a circular 500-event ring buffer. "
        "Execution overhead measures <b>under 0.15ms per interaction</b>, guaranteeing zero frame jank (60fps lock).",
        style_body
    ))

    # 8.2 PII Scrubber
    story.append(Paragraph("8.2 Zero-Trust Luhn Modulo-10 PII Scrubber (<code>packages/shared/src/scrubber.ts</code>)", style_h2))
    story.append(Paragraph(
        "Privacy is enforced client-side before any data crosses the network boundary. The scrubber executes a true <b>Luhn Modulo-10 algorithm</b> "
        "to detect and redact valid credit card numbers across all major networks (Visa, Mastercard, Amex, Discover). "
        "Simultaneously, high-performance regex scanners redact JWT authentication tokens (<code>Bearer eyJ...</code>), email addresses, AWS access keys, "
        "Aadhaar identification numbers, and passwords. Form field inputs are recursively masked via <code>extractSafeShape</code>, capturing schema "
        "structure while wiping actual user data.",
        style_body
    ))

    # 8.3 OpenRouter Nemotron-3 Causal AI
    story.append(Paragraph("8.3 OpenRouter Nemotron-3 Causal AI (<code>apps/web/lib/llm.ts</code>)", style_h2))
    story.append(Paragraph(
        "Once Model 1 classifies severity and Model 2 certifies uniqueness, the ranked telemetry stream is packaged into an AI prompt "
        "dispatched to NVIDIA's <b>Nemotron-3 Nano Omni 30B reasoning model</b> hosted on OpenRouter. The causal engine performs root-cause "
        "reconstruction, tracing backwards from downstream 500 exceptions or DOM anomalies to the root trigger event. "
        "The model formats its output into a canonical ISO/IEC 29119 defect dossier containing Title, Severity, Step-by-Step Reproduction Trail, "
        "Expected vs. Actual Outcome, Confidence Metric, and an actionable <b>Defect Shield auto-fix code snippet</b>.",
        style_body
    ))

    # 8.4 Playwright Test Synthesizer
    story.append(Paragraph("8.4 Automated Playwright Reproduction Compiler (<code>packages/shared/src/playwright.ts</code>)", style_h2))
    story.append(Paragraph(
        "Rather than forcing developers to read prose bug reports, SilentQA compiles an executable, deterministic Playwright test script. "
        "The compiler takes the ranked event sequence, isolates exact DOM selectors (<code>#heroAddAuraBtn</code>, "
        "<code>input#postal-code</code>), injects navigation setup, and formulates strict assertions reflecting the observed defect:",
        style_body
    ))

    pw_code = (
        "import { test, expect } from '@playwright/test';\n\n"
        "test('Reproduction: Duplicate HTTP POST on #heroAddAuraBtn Increments Cart Twice', async ({ page }) => {\n"
        "  // Step 1: Navigate to target application host\n"
        "  await page.goto('https://hhhcct.vercel.app');\n\n"
        "  // Step 2: Replay exact causal interaction sequence\n"
        "  const cartButton = page.locator('#heroAddAuraBtn');\n"
        "  await cartButton.click(); // Trigger initial mutation\n"
        "  await cartButton.click(); // Replay duplicate trigger (7ms delta)\n\n"
        "  // Step 3: Assert expected vs actual condition\n"
        "  const badge = page.locator('#cart-badge-count');\n"
        "  // Expected: 1 item | Actual observed in telemetry: 2 items\n"
        "  await expect(badge).toHaveText('1');\n"
        "});"
    )
    pw_box = Table([[Paragraph(fmt_pre(pw_code), style_code_light)]], colWidths=[504])
    pw_box.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#0F172A")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#334155")),
        ('LEFTPADDING', (0,0), (-1,-1), 9),
        ('RIGHTPADDING', (0,0), (-1,-1), 9),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(pw_box)

    story.append(PageBreak())

    # =========================================================================
    # PAGE 14: SECTION 9: NEXT.JS 15 WEB PLATFORM & SUPABASE DATA MESH
    # =========================================================================
    story.append(Paragraph("9. Next.js 15 Web Platform & Supabase Data Mesh", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    story.append(Paragraph(
        "The web studio is constructed with <b>Next.js 15 App Router</b>, React 19, and Tailwind CSS, featuring a luxury cyber-engineering aesthetic "
        "tailored for enterprise QA and developer workstations:",
        style_body
    ))

    ui_data = [
        [Paragraph("<b>Web Studio Surface</b>", style_table_header), Paragraph("<b>Route</b>", style_table_header), Paragraph("<b>Key Architectural Capabilities & UX Design</b>", style_table_header)],
        [
            Paragraph("<b>Landing Page</b>", style_table_cell_bold),
            Paragraph("<code>GET /</code>", style_table_cell),
            Paragraph("Features 3D WebGL Flight Lattice (<code>FlightCanvas</code>), interactive Canvas particle conduit bridge (<code>ParticleConduitBridge</code>), luxury glassmorphism cards, interactive playground presets, and extension download trigger.", style_table_cell)
        ],
        [
            Paragraph("<b>Tester Workspace</b>", style_table_cell_bold),
            Paragraph("<code>GET /app</code>", style_table_cell),
            Paragraph("Real-time telemetry event timeline scrubber, multi-session switcher, one-sentence complaint synthesis box, canonical defect card, and floating QA Copilot Bot chat assistant.", style_table_cell)
        ],
        [
            Paragraph("<b>Single Report View</b>", style_table_cell_bold),
            Paragraph("<code>GET /app/report/[id]</code>", style_table_cell),
            Paragraph("Deep-linkable canonical defect dossier, causal DAG visualizer, Playwright reproduction script viewer, Defect Shield auto-fix code snippet, and Gmail SMTP approval dispatch modal.", style_table_cell)
        ],
        [
            Paragraph("<b>Executive Admin Console</b>", style_table_cell_bold),
            Paragraph("<code>GET /admin</code>", style_table_cell),
            Paragraph("Fleet telemetry analytics, live ingestion rate monitor, multi-tester user management table, full cryptographic audit trail, and database backup tools.", style_table_cell)
        ],
        [
            Paragraph("<b>Passwordless Auth Portal</b>", style_table_cell_bold),
            Paragraph("<code>GET /login</code>", style_table_cell),
            Paragraph("Zero-friction email OTP verification portal powered by real Gmail SMTP transport, SHA-256 HMAC code hashing, and secure HTTP-only cookies (<code>sqa_session</code>).", style_table_cell)
        ],
    ]
    ui_table = Table(ui_data, colWidths=[120, 100, 284])
    ui_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(ui_table)
    story.append(Spacer(1, 6))

    story.append(Paragraph("Database Architecture & Supabase Telemetry Lake", style_h2))

    db_data = [
        [Paragraph("<b>Table Identifier</b>", style_table_header), Paragraph("<b>Primary Schema Fields</b>", style_table_header), Paragraph("<b>Partitioning & Operational Purpose</b>", style_table_header)],
        [Paragraph("<code>public.events</code>", style_table_cell_bold), Paragraph("<code>id (UUID), session_id, type, target, payload, url, ts, tenant_id</code>", style_table_cell), Paragraph("Partitioned telemetry lake storing high-frequency DOM/XHR events; auto-pruned via TTL policy.", style_table_cell)],
        [Paragraph("<code>public.complaints</code>", style_table_cell_bold), Paragraph("<code>id, session_id, note, target_selector, user_impact, created_at</code>", style_table_cell), Paragraph("Stores raw 1-sentence tester notes acting as temporal telemetry anchors.", style_table_cell)],
        [Paragraph("<code>public.reports</code>", style_table_cell_bold), Paragraph("<code>id, complaint_id, title, severity, status, steps, expected, actual, root_cause, playwright_script</code>", style_table_cell), Paragraph("Canonical defect dossiers adhering to ISO/IEC 29119 standards; syncs via Supabase Realtime.", style_table_cell)],
        [Paragraph("<code>public.audit_logs</code>", style_table_cell_bold), Paragraph("<code>id, actor_email, action, resource_id, diff, ip_hash, ts</code>", style_table_cell), Paragraph("Append-only cryptographic audit ledger tracking all report dispatches, exports, and status transitions.", style_table_cell)],
    ]
    db_table = Table(db_data, colWidths=[120, 180, 204])
    db_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(db_table)

    story.append(PageBreak())

    # =========================================================================
    # PAGE 15: SECTION 10: STEP-BY-STEP LIFECYCLE WALKTHROUGH
    # =========================================================================
    story.append(Paragraph("10. Step-by-Step Lifecycle Walkthrough (Real-World Case Study)", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    story.append(Paragraph(
        "To illustrate the end-to-end synergy across browser telemetry, Machine Learning, Causal AI, and Playwright compilation, "
        "the following case study traces the resolution of an actual production defect: <b>The Cart Double-Add Race Condition</b>.",
        style_body
    ))

    case_steps_data = [
        [Paragraph("<b>Lifecycle Phase</b>", style_table_header), Paragraph("<b>Telemetry Data, ML Inference & Execution Details</b>", style_table_header)],
        [
            Paragraph("<b>Phase 1: Tester Interaction</b>", style_table_cell_bold),
            Paragraph("A QA tester on a live e-commerce site clicks the 'Add to Cart' button. The button appears sluggish; the tester clicks it a second time. The cart counter unexpectedly increments from 0 to 2 items. The tester opens the SilentQA extension and types: <i>'clicked add to cart once and counter showed 2 items'</i>.", style_table_cell)
        ],
        [
            Paragraph("<b>Phase 2: Telemetry Capture & PII Scrubbing</b>", style_table_cell_bold),
            Paragraph("The extension flushes its ring buffer to <code>POST /api/complaints</code>. Telemetry records: (1) <code>CLICK button#heroAddAuraBtn</code> at t=0ms, (2) <code>POST /api/cart/add</code> at t=+2ms, (3) duplicate <code>POST /api/cart/add</code> at t=+9ms (7ms delta!), (4) DOM text mutation <code>#cart-badge-count</code> &rarr; '2' at t=+92ms. All session cookies and user IDs are scrubbed via Luhn/regex filters.", style_table_cell)
        ],
        [
            Paragraph("<b>Phase 3: Model 2 (Duplicate Check)</b>", style_table_cell_bold),
            Paragraph("<code>tfidf_vectorizer.pkl</code> vectorizes the complaint. Cosine similarity compared against 17 existing reports in Supabase returns a maximum similarity of <b>0.312</b> (well below 0.82 threshold). Status: <b>Unique Defect</b> &rarr; proceeds to synthesis.", style_table_cell)
        ],
        [
            Paragraph("<b>Phase 4: Model 1 (Severity Prediction)</b>", style_table_cell_bold),
            Paragraph("<code>severity_model.pkl</code> evaluates features: <code>num_js_errors = 0</code>, <code>http_status = 200</code>, <code>latency = 85ms</code>, <code>failed_requests = 0</code>, <code>user_impact = 0.80</code> (Cart route). Decision Tree classifies bug as <b>HIGH SEVERITY</b> due to financial transaction and cart state corruption.", style_table_cell)
        ],
        [
            Paragraph("<b>Phase 5: Causal AI Inference</b>", style_table_cell_bold),
            Paragraph("OpenRouter Nemotron-3 receives the signal summary. Identifies the root cause: <i>'Missing client-side debounce and idempotency lock allows rapid twin clicks to trigger parallel server mutations'</i>. Generates Defect Shield fix enforcing <code>X-Idempotency-Key</code> and button disablement.", style_table_cell)
        ],
        [
            Paragraph("<b>Phase 6: Playwright Test Synthesis</b>", style_table_cell_bold),
            Paragraph("Compiler generates a 100% executable Playwright test script replicating the dual-click sequence and asserting that <code>#cart-badge-count</code> must equal '1'.", style_table_cell)
        ],
        [
            Paragraph("<b>Phase 7: Multi-Channel Dispatch</b>", style_table_cell_bold),
            Paragraph("Defect report is saved to Supabase (<code>id = 6f27fb50-...</code>), synchronized across all active tester screens via WebSockets, and dispatched directly to the engineering team via Gmail SMTP.", style_table_cell)
        ],
    ]
    case_table = Table(case_steps_data, colWidths=[140, 364])
    case_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 3.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3.5),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(case_table)

    story.append(PageBreak())

    # =========================================================================
    # PAGE 16: SECTION 11: QUALITY ASSURANCE AUDIT & CONCLUSION
    # =========================================================================
    story.append(Paragraph("11. Quality Assurance Audit, Roadmap & Approval", style_h1))
    story.append(HRFlowable(width="100%", thickness=1, color=c_red, spaceBefore=2, spaceAfter=5))

    story.append(Paragraph(
        "SilentQA is verified through a dual-suite automated testing harness with <b>17 / 17 tests passing</b> across core shared packages and full-stack services:",
        style_body
    ))

    test_data = [
        [Paragraph("<b>Test Suite Workspace</b>", style_table_header), Paragraph("<b>Test Case Description</b>", style_table_header), Paragraph("<b>Execution Time</b>", style_table_header), Paragraph("<b>Verification Status</b>", style_table_header)],
        [Paragraph("<code>@silent-qa/shared</code>", style_table_cell), Paragraph("Luhn Modulo-10 Credit Card Verification Algorithm", style_table_cell), Paragraph("1.0 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/shared</code>", style_table_cell), Paragraph("PII Redaction: Emails, JWTs, PAN, Aadhaar, Secrets", style_table_cell), Paragraph("0.6 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/shared</code>", style_table_cell), Paragraph("Safe Body Shape Extraction & Sensitive Key Masking", style_table_cell), Paragraph("0.2 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/shared</code>", style_table_cell), Paragraph("Duplicate Request Interception (&lt;1000ms delta)", style_table_cell), Paragraph("0.2 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/shared</code>", style_table_cell), Paragraph("Heuristic Rage-Click Pattern Detection (&gt;=3 in 2000ms)", style_table_cell), Paragraph("0.1 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/shared</code>", style_table_cell), Paragraph("Full Cart Fixture (Twin POST, 7ms delta, count 0 &rarr; 2)", style_table_cell), Paragraph("0.5 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/shared</code>", style_table_cell), Paragraph("Playwright Reproduction Script Synthesis from Telemetry", style_table_cell), Paragraph("0.2 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/shared</code>", style_table_cell), Paragraph("Signal Summarizer: Dead clicks, rage clicks, anomaly ranking", style_table_cell), Paragraph("0.8 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/web</code>", style_table_cell), Paragraph("API Ingest: Event batch validation & telemetry enrichment", style_table_cell), Paragraph("2.3 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/web</code>", style_table_cell), Paragraph("API Complaints & Adaptive Mapper: Note-to-event ranking", style_table_cell), Paragraph("0.6 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/web</code>", style_table_cell), Paragraph("Mail: Responsive HTML report rendering with code patches", style_table_cell), Paragraph("1.3 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/web</code>", style_table_cell), Paragraph("Report Schema & RFC-4122 UUID Validation", style_table_cell), Paragraph("1.9 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/web</code>", style_table_cell), Paragraph("Passwordless Auth OTP: Hash validation & email delivery", style_table_cell), Paragraph("0.3 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/web</code>", style_table_cell), Paragraph("Executive Admin Role & Route Authorization Guards", style_table_cell), Paragraph("0.2 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/web</code>", style_table_cell), Paragraph("Multi-Tester Fleet Isolation & Concurrent Telemetry Streams", style_table_cell), Paragraph("0.3 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/web</code>", style_table_cell), Paragraph("Flight Session Telemetry Dynamic Scenario Extraction", style_table_cell), Paragraph("0.2 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
        [Paragraph("<code>@silent-qa/web</code>", style_table_cell), Paragraph("Session Selection Stability: Locks selection during sync", style_table_cell), Paragraph("0.2 ms", style_table_cell), Paragraph("<b>PASS</b>", style_table_cell_bold)],
    ]
    test_table = Table(test_data, colWidths=[100, 240, 84, 80])
    test_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TEXTCOLOR', (3,1), (3,-1), colors.HexColor("#16A34A")),
        ('ALIGN', (2,0), (3,-1), 'CENTER'),
        ('TOPPADDING', (0,0), (-1,-1), 2.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2.5),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(test_table)
    story.append(Spacer(1, 6))

    # Strategic Roadmap Table
    roadmap_data = [
        [Paragraph("<b>Milestone / Horizon</b>", style_table_header), Paragraph("<b>Target Capability</b>", style_table_header), Paragraph("<b>Engineering Impact & Architecture</b>", style_table_header)],
        [Paragraph("<b>Phase 1 (Completed)</b>", style_table_cell_bold), Paragraph("Core Flight Telemetry & Causal AI", style_table_cell), Paragraph("Manifest V3 extension, Luhn PII scrubber, Nemotron-3 Causal AI, Playwright synthesizer, Supabase PostgreSQL lake, and Gmail SMTP integration.", style_table_cell)],
        [Paragraph("<b>Phase 2 (Completed)</b>", style_table_cell_bold), Paragraph("Two-Model AIML Pipeline", style_table_cell), Paragraph("Decision Tree severity model (<code>severity_model.pkl</code>) + TF-IDF duplicate engine (<code>tfidf_vectorizer.pkl</code>) integrated prior to LLM.", style_table_cell)],
        [Paragraph("<b>Phase 3 (Completed)</b>", style_table_cell_bold), Paragraph("Silent QA Copilot & Context Engine", style_table_cell), Paragraph("Autonomous QA Bot with live Supabase context injection (active report, fleet defects, telemetry), 4-pillar enhancement rubric, and fallback.", style_table_cell)],
        [Paragraph("<b>Phase 4 (Next)</b>", style_table_cell_bold), Paragraph("On-Device WebGPU Local LLM", style_table_cell), Paragraph("Zero-cloud on-device causal inference using WebLLM / Llama 3 8B running directly inside tester browser via WebGPU.", style_table_cell)],
        [Paragraph("<b>Phase 5 (Future)</b>", style_table_cell_bold), Paragraph("Autonomous GitHub PR Auto-Fix Bot", style_table_cell), Paragraph("Directly compiling synthesized Defect Shield patches into git pull requests with passing Playwright regression checks attached.", style_table_cell)],
    ]
    roadmap_table = Table(roadmap_data, colWidths=[110, 140, 254])
    roadmap_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(roadmap_table)
    story.append(Spacer(1, 8))

    # Official Sign-off Box
    signoff_data = [[
        Paragraph(
            "<b>OFFICIAL REPORT APPROVAL & RELEASE:</b><br/>"
            "This document constitutes the authoritative system architecture, machine learning specification, QA Copilot context engine documentation, "
            "flowcharts, HTTP request-response cycles, and 36-feature production verification dossier for the <b>SilentQA Autonomous Defect Flight Recorder</b>.<br/>"
            "<b>Platform Version:</b> 2.5.0 Production &nbsp;|&nbsp; <b>Live URL:</b> https://hhhcct.vercel.app &nbsp;|&nbsp; <b>Status:</b> Fully Operational.",
            style_callout
        )
    ]]
    signoff_box = Table(signoff_data, colWidths=[504])
    signoff_box.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#ECFDF5")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#10B981")),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(signoff_box)

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"[SUCCESS] PDF successfully generated: {filename}")


if __name__ == '__main__':
    target_pdf = "SilentQA_Complete_End_to_End_Project_Report.pdf"
    if len(sys.argv) > 1:
        target_pdf = sys.argv[1]
    build_pdf(target_pdf)
