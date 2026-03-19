"""
Generate Document 2: Architecture Diagram Prompt
Contains all information an AI needs to create:
- Functional Architecture diagram
- Infrastructure Architecture diagram
- Security Architecture diagram
- Workflow diagram for the cadrage process
Includes draw.io XML codes for diagrams that need to be created.
"""
import sys, os
sys.stdout.reconfigure(encoding='utf-8')
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

doc = Document()
for section in doc.sections:
    section.top_margin = Cm(2.54)
    section.bottom_margin = Cm(2.54)
    section.left_margin = Cm(2.54)
    section.right_margin = Cm(2.54)

style = doc.styles['Normal']
style.font.name = 'Times New Roman'
style.font.size = Pt(12)
style.paragraph_format.line_spacing = 1.15
style.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

for lvl, sz in [('Heading 1', 16), ('Heading 2', 14), ('Heading 3', 13)]:
    s = doc.styles[lvl]
    s.font.name = 'Times New Roman'
    s.font.size = Pt(sz)
    s.font.bold = True
    s.font.color.rgb = RGBColor(0, 0, 0)

def nrm(text, bold=False, italic=False):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.line_spacing = 1.15
    r = p.add_run(text); r.bold = bold; r.italic = italic
    r.font.name = 'Times New Roman'; r.font.size = Pt(12)
    return p

def blt(text):
    p = doc.add_paragraph(text, style='List Bullet')
    p.paragraph_format.left_indent = Cm(1.27)
    p.paragraph_format.line_spacing = 1.15
    for r in p.runs: r.font.name = 'Times New Roman'; r.font.size = Pt(12)

def code(text):
    for line in text.strip().split('\n'):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Cm(0.5)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.line_spacing = 1.0
        r = p.add_run(line); r.font.name = 'Consolas'; r.font.size = Pt(8)

pb = doc.add_page_break

# ═══════════════════════════════════════════════════════
# COVER
# ═══════════════════════════════════════════════════════
for _ in range(4): doc.add_paragraph()
p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('ARCHITECTURE DIAGRAM PROMPT DOCUMENT'); r.bold = True; r.font.size = Pt(18); r.font.name = 'Times New Roman'
doc.add_paragraph()
p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('Budget Revenue Projection System Using AI\nDSIB / DGBF \u2014 March 2026'); r.font.size = Pt(13); r.font.name = 'Times New Roman'
doc.add_paragraph()
nrm('This document provides all the information a diagram-generation AI needs to create the following architectural diagrams for the Capstone report. It also contains draw.io XML code for diagrams ready to import.', italic=True)

# ═══════════════════════════════════════════════════════
# 1. CADRAGE BUDGETAIRE WORKFLOW DIAGRAM
# ═══════════════════════════════════════════════════════
pb(); doc.add_heading('1. CADRAGE BUDG\u00c9TAIRE WORKFLOW DIAGRAM', level=1)

nrm('Purpose: Show the step-by-step budget framework process as a flowchart.', bold=True)
nrm('Style: Professional flowchart with rounded rectangles for processes, arrows with labels.')

nrm('Steps to represent:', bold=True)
blt('Step 1 \u2014 Minist\u00e8re de l\u2019\u00c9conomie et des Finances sends macroeconomic framework document (containing GDP, inflation, exchange rates) to the DGBF/DPSB.')
blt('Step 2 \u2014 The DPSB (Direction des Politiques Budg\u00e9taires et de Synth\u00e8se) creates a cadrage budg\u00e9taire. It includes: name (e.g., "Cadrage DPBEP 2026\u20132030"), period/horizon (5 years), calendar with deadlines, status = EN_ELABORATION.')
blt('Step 3 \u2014 The DPSB distributes the cadrage to the R\u00e9gies Financi\u00e8res: DGI (Direction G\u00e9n\u00e9rale des Imp\u00f4ts), DGD (Direction G\u00e9n\u00e9rale des Douanes), DGT (Direction G\u00e9n\u00e9rale du Tr\u00e9sor). Each r\u00e9gie must fill in: historical data (previous years), current year data, projected values for future years.')
blt('Step 4 \u2014 Each r\u00e9gie fills in the framework document and sends back the completed document to the DPSB.')
blt('Step 5 \u2014 The DPSB consolidates all received documents into one unified document \u2192 the DPBEP (Document de Programmation Budg\u00e9taire et \u00c9conomique Pluriannuelle).')

nrm('Draw.io XML:', bold=True)
code('''<mxfile host="app.diagrams.net">
  <diagram name="Cadrage Workflow" id="wf1">
    <mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1200" pageHeight="700" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />

        <mxCell id="s1" value="Ministere de l'Economie&#xa;et des Finances&#xa;(Macroeconomic Framework)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontSize=11;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="40" y="240" width="180" height="80" as="geometry" />
        </mxCell>

        <mxCell id="s2" value="DPSB&#xa;Creates Cadrage Budgetaire&#xa;(Name, Period, Calendar, Status)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=11;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="280" y="240" width="200" height="80" as="geometry" />
        </mxCell>

        <mxCell id="s3a" value="DGI&#xa;(Direction Generale&#xa;des Impots)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="550" y="120" width="150" height="60" as="geometry" />
        </mxCell>
        <mxCell id="s3b" value="DGD&#xa;(Direction Generale&#xa;des Douanes)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="550" y="240" width="150" height="60" as="geometry" />
        </mxCell>
        <mxCell id="s3c" value="DGT&#xa;(Direction Generale&#xa;du Tresor)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="550" y="360" width="150" height="60" as="geometry" />
        </mxCell>

        <mxCell id="s4" value="Regies fill in&#xa;Previous + Current Data&#xa;+ Projections" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;fontSize=11;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="770" y="220" width="170" height="80" as="geometry" />
        </mxCell>

        <mxCell id="s5" value="DPSB Consolidates&#xa;All Data into DPBEP" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;fontSize=12;fontFamily=Times New Roman;fontStyle=1;" vertex="1" parent="1">
          <mxGeometry x="1000" y="240" width="170" height="80" as="geometry" />
        </mxCell>

        <mxCell id="e12" edge="1" source="s1" target="s2" style="endArrow=block;endFill=1;strokeColor=#333333;fontSize=10;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e2a" edge="1" source="s2" target="s3a" style="endArrow=block;endFill=1;strokeColor=#333333;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e2b" edge="1" source="s2" target="s3b" style="endArrow=block;endFill=1;strokeColor=#333333;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e2c" edge="1" source="s2" target="s3c" style="endArrow=block;endFill=1;strokeColor=#333333;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e3a" edge="1" source="s3a" target="s4" style="endArrow=block;endFill=1;strokeColor=#333333;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e3b" edge="1" source="s3b" target="s4" style="endArrow=block;endFill=1;strokeColor=#333333;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e3c" edge="1" source="s3c" target="s4" style="endArrow=block;endFill=1;strokeColor=#333333;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e45" edge="1" source="s4" target="s5" style="endArrow=block;endFill=1;strokeColor=#333333;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>''')

# ═══════════════════════════════════════════════════════
# 2. FUNCTIONAL ARCHITECTURE DIAGRAM
# ═══════════════════════════════════════════════════════
pb(); doc.add_heading('2. FUNCTIONAL ARCHITECTURE DIAGRAM', level=1)

nrm('Purpose: Show the system\'s functional modules and how they interact.', bold=True)
nrm('Style: Block diagram with large colored rectangles for each module, arrows showing data flow.')

nrm('Modules to represent:', bold=True)
blt('Module 1 \u2014 Authentication & User Management: Login, JWT token, user CRUD, role assignment')
blt('Module 2 \u2014 Reference Data Management: Budget Exercise, Cadrage, Rubrique, Type Rubrique, R\u00e9gie CRUD')
blt('Module 3 \u2014 Projection Data Management: Factor definition, Factor Value entry, Historical Revenue')
blt('Module 4 \u2014 AI Projection Engine: SARIMAX/Prophet models, reliability scoring, observations generation')
blt('Module 5 \u2014 Analyst Workspace: View projections, manual override (saisie), validate/clear')
blt('Module 6 \u2014 Consolidation: Cross-r\u00e9gie aggregation, summary tables, status tracking')
blt('Module 7 \u2014 Dashboard & Visualization: Chart.js charts (bar, line, pie), KPI cards, filtering')

nrm('Data flow arrows:', bold=True)
blt('Module 1 \u2192 All modules (authentication required)')
blt('Module 2 \u2192 Module 3 (reference data feeds projection data)')
blt('Module 3 \u2192 Module 4 (historical data + factors feed AI engine)')
blt('Module 4 \u2192 Module 5 (AI results displayed in analyst workspace)')
blt('Module 5 \u2192 Module 6 (validated projections feed consolidation)')
blt('All modules \u2192 Module 7 (data feeds dashboard)')

nrm('Draw.io XML:', bold=True)
code('''<mxfile host="app.diagrams.net">
  <diagram name="Functional Architecture" id="fa1">
    <mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1200" pageHeight="900" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />

        <mxCell id="title" value="FUNCTIONAL ARCHITECTURE" style="text;html=1;align=center;verticalAlign=middle;fontSize=16;fontStyle=1;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="350" y="10" width="400" height="40" as="geometry" />
        </mxCell>

        <mxCell id="m1" value="Module 1&#xa;Authentication &amp;&#xa;User Management&#xa;&#xa;Login / JWT Token&#xa;User CRUD / Roles" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontSize=11;fontFamily=Times New Roman;verticalAlign=top;fontStyle=1;" vertex="1" parent="1">
          <mxGeometry x="440" y="60" width="200" height="120" as="geometry" />
        </mxCell>

        <mxCell id="m2" value="Module 2&#xa;Reference Data Management&#xa;&#xa;Exercise / Cadrage / Rubrique&#xa;Type Rubrique / Regie" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=11;fontFamily=Times New Roman;verticalAlign=top;fontStyle=1;" vertex="1" parent="1">
          <mxGeometry x="40" y="240" width="220" height="110" as="geometry" />
        </mxCell>

        <mxCell id="m3" value="Module 3&#xa;Projection Data Management&#xa;&#xa;Factor Definition&#xa;Factor Values / Historical Revenue" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=11;fontFamily=Times New Roman;verticalAlign=top;fontStyle=1;" vertex="1" parent="1">
          <mxGeometry x="310" y="240" width="230" height="110" as="geometry" />
        </mxCell>

        <mxCell id="m4" value="Module 4&#xa;AI Projection Engine&#xa;&#xa;SARIMAX / Prophet&#xa;Reliability &amp; Observations" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;fontSize=11;fontFamily=Times New Roman;verticalAlign=top;fontStyle=1;" vertex="1" parent="1">
          <mxGeometry x="590" y="240" width="220" height="110" as="geometry" />
        </mxCell>

        <mxCell id="m5" value="Module 5&#xa;Analyst Workspace&#xa;&#xa;View Projections / Manual Override&#xa;Validate / Clear Entries" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;fontSize=11;fontFamily=Times New Roman;verticalAlign=top;fontStyle=1;" vertex="1" parent="1">
          <mxGeometry x="860" y="240" width="220" height="110" as="geometry" />
        </mxCell>

        <mxCell id="m6" value="Module 6&#xa;Consolidation&#xa;&#xa;Cross-Regie Aggregation&#xa;Summary Tables / Status" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontSize=11;fontFamily=Times New Roman;verticalAlign=top;fontStyle=1;" vertex="1" parent="1">
          <mxGeometry x="220" y="440" width="220" height="110" as="geometry" />
        </mxCell>

        <mxCell id="m7" value="Module 7&#xa;Dashboard &amp; Visualization&#xa;&#xa;Chart.js (Bar/Line/Pie)&#xa;KPI Cards / Filtering" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffe6cc;strokeColor=#d79b00;fontSize=11;fontFamily=Times New Roman;verticalAlign=top;fontStyle=1;" vertex="1" parent="1">
          <mxGeometry x="550" y="440" width="220" height="110" as="geometry" />
        </mxCell>

        <mxCell id="e_m2_m3" edge="1" source="m2" target="m3" style="endArrow=block;endFill=1;strokeColor=#333333;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_m3_m4" edge="1" source="m3" target="m4" style="endArrow=block;endFill=1;strokeColor=#333333;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_m4_m5" edge="1" source="m4" target="m5" style="endArrow=block;endFill=1;strokeColor=#333333;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_m5_m6" edge="1" source="m5" target="m6" style="endArrow=block;endFill=1;strokeColor=#333333;curved=1;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_m5_m7" edge="1" source="m5" target="m7" style="endArrow=block;endFill=1;strokeColor=#999999;dashed=1;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_m6_m7" edge="1" source="m6" target="m7" style="endArrow=block;endFill=1;strokeColor=#999999;dashed=1;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e_m1_all" edge="1" source="m1" target="m3" style="endArrow=block;endFill=1;strokeColor=#6c8ebf;dashed=1;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>''')

# ═══════════════════════════════════════════════════════
# 3. INFRASTRUCTURE ARCHITECTURE DIAGRAM
# ═══════════════════════════════════════════════════════
pb(); doc.add_heading('3. INFRASTRUCTURE ARCHITECTURE DIAGRAM', level=1)

nrm('Purpose: Show the physical/logical deployment of system components and how they communicate.', bold=True)
nrm('Style: Component diagram with clear boxes for each service, ports labeled, protocol arrows.')

nrm('Components to represent:', bold=True)
blt('Browser (Client) \u2014 User\'s web browser running the React SPA')
blt('Frontend Server \u2014 React 18 + TypeScript + Vite, port 5173')
blt('Backend API Server \u2014 Java 17 + Quarkus 3.x, port 8081')
blt('AI Microservice \u2014 Python 3 + FastAPI, port 8000')
blt('Database \u2014 MySQL 8.0 (Docker container), port 3307')
blt('Database Admin \u2014 Adminer (Docker container), port 8080')

nrm('Communications:', bold=True)
blt('Browser \u2194 Frontend: HTTP (serves React SPA)')
blt('Frontend \u2192 Backend: HTTP REST (Axios, JSON payloads, JWT in header)')
blt('Backend \u2192 Database: JDBC (Hibernate ORM / Panache)')
blt('Backend \u2192 AI Service: HTTP POST /predict (JSON request/response)')
blt('Adminer \u2192 Database: JDBC (administration only)')

nrm('Draw.io XML:', bold=True)
code('''<mxfile host="app.diagrams.net">
  <diagram name="Infrastructure Architecture" id="ia1">
    <mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1200" pageHeight="700" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />

        <mxCell id="title" value="INFRASTRUCTURE ARCHITECTURE" style="text;html=1;align=center;fontSize=16;fontStyle=1;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="350" y="10" width="400" height="40" as="geometry" />
        </mxCell>

        <mxCell id="browser" value="Browser&#xa;(Client)" style="shape=mxgraph.basic.cloud;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontSize=12;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="40" y="240" width="140" height="80" as="geometry" />
        </mxCell>

        <mxCell id="frontend" value="FRONTEND&#xa;React 18 + TypeScript&#xa;Vite Dev Server&#xa;Port: 5173" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontSize=11;fontFamily=Times New Roman;fontStyle=1;verticalAlign=top;" vertex="1" parent="1">
          <mxGeometry x="250" y="220" width="180" height="110" as="geometry" />
        </mxCell>

        <mxCell id="backend" value="BACKEND API&#xa;Java 17 + Quarkus 3.x&#xa;RESTEasy + Hibernate&#xa;Port: 8081" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=11;fontFamily=Times New Roman;fontStyle=1;verticalAlign=top;" vertex="1" parent="1">
          <mxGeometry x="510" y="220" width="190" height="110" as="geometry" />
        </mxCell>

        <mxCell id="ai" value="AI SERVICE&#xa;Python 3 + FastAPI&#xa;SARIMAX + Prophet&#xa;Port: 8000" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;fontSize=11;fontFamily=Times New Roman;fontStyle=1;verticalAlign=top;" vertex="1" parent="1">
          <mxGeometry x="780" y="80" width="180" height="110" as="geometry" />
        </mxCell>

        <mxCell id="db" value="DATABASE&#xa;MySQL 8.0&#xa;(Docker Container)&#xa;Port: 3307" style="shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;size=15;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=11;fontFamily=Times New Roman;fontStyle=1;verticalAlign=top;" vertex="1" parent="1">
          <mxGeometry x="800" y="340" width="160" height="120" as="geometry" />
        </mxCell>

        <mxCell id="adminer" value="Adminer&#xa;Port: 8080" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;fontSize=11;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="1020" y="370" width="120" height="60" as="geometry" />
        </mxCell>

        <mxCell id="e_br_fe" edge="1" source="browser" target="frontend" style="endArrow=block;endFill=1;strokeColor=#333333;" parent="1">
          <mxGeometry relative="1" as="geometry" />
          <mxCell value="HTTP" style="edgeLabel;fontSize=10;" vertex="1" connectable="0" parent="e_br_fe">
            <mxGeometry relative="1" as="geometry" />
          </mxCell>
        </mxCell>
        <mxCell id="e_fe_be" edge="1" source="frontend" target="backend" style="endArrow=block;endFill=1;strokeColor=#333333;" parent="1">
          <mxGeometry relative="1" as="geometry" />
          <mxCell value="REST/JSON&#xa;(Axios + JWT)" style="edgeLabel;fontSize=9;" vertex="1" connectable="0" parent="e_fe_be">
            <mxGeometry relative="1" as="geometry" />
          </mxCell>
        </mxCell>
        <mxCell id="e_be_ai" edge="1" source="backend" target="ai" style="endArrow=block;endFill=1;strokeColor=#b85450;" parent="1">
          <mxGeometry relative="1" as="geometry" />
          <mxCell value="HTTP POST /predict&#xa;(JSON)" style="edgeLabel;fontSize=9;" vertex="1" connectable="0" parent="e_be_ai">
            <mxGeometry relative="1" as="geometry" />
          </mxCell>
        </mxCell>
        <mxCell id="e_be_db" edge="1" source="backend" target="db" style="endArrow=block;endFill=1;strokeColor=#d6b656;" parent="1">
          <mxGeometry relative="1" as="geometry" />
          <mxCell value="JDBC&#xa;(Hibernate)" style="edgeLabel;fontSize=9;" vertex="1" connectable="0" parent="e_be_db">
            <mxGeometry relative="1" as="geometry" />
          </mxCell>
        </mxCell>
        <mxCell id="e_adm_db" edge="1" source="adminer" target="db" style="endArrow=block;endFill=1;strokeColor=#9673a6;dashed=1;" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>''')

# ═══════════════════════════════════════════════════════
# 4. SECURITY ARCHITECTURE DIAGRAM
# ═══════════════════════════════════════════════════════
pb(); doc.add_heading('4. SECURITY ARCHITECTURE DIAGRAM', level=1)

nrm('Purpose: Show security layers, authentication flow, encryption, and role-based access.', bold=True)
nrm('Style: Layered diagram with security boundaries.')

nrm('Elements to represent:', bold=True)
nrm('Authentication Flow:', bold=True)
blt('1. User enters email + password on Login page')
blt('2. Frontend sends POST /api/auth/login to Backend')
blt('3. Backend verifies password using BCrypt hash comparison (cost factor 10)')
blt('4. Backend generates JWT token signed with HMAC-SHA256')
blt('5. Frontend stores JWT token and includes it in Authorization header for all subsequent requests')
blt('6. Backend validates JWT on every API request')

nrm('Encryption Layers:', bold=True)
blt('Passwords at rest: BCrypt hash (one-way, 60-character output)')
blt('Data in transit: HTTPS / TLS 1.2+ (production)')
blt('JWT tokens: HMAC-SHA256 signature with server-side secret key')
blt('Database: Internal Docker network, not externally exposed')

nrm('Role-Based Access Control:', bold=True)
blt('ADMINISTRATEUR: Full access to reference data, user management')
blt('ANALYSTE_REGIE: Limited to own r\u00e9gie data, can generate projections')
blt('AGENT_CENTRAL: Read-only consolidation view across all r\u00e9gies')
blt('Frontend: ProtectedRoute + RoleProtectedRoute components prevent unauthorized navigation')
blt('Backend: Role checks on every REST endpoint')

nrm('Data Integrity:', bold=True)
blt('Input validation: @NotNull, @NotBlank, @Size, @Email annotations on backend')
blt('Required fields: non-null database constraints')
blt('Optional fields: nullable database columns')
blt('Foreign key constraints for referential integrity')
blt('Unique constraints on email and entity codes')

nrm('Draw.io XML:', bold=True)
code('''<mxfile host="app.diagrams.net">
  <diagram name="Security Architecture" id="sec1">
    <mxGraphModel dx="1200" dy="900" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1200" pageHeight="900" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />

        <mxCell id="title" value="SECURITY ARCHITECTURE" style="text;html=1;align=center;fontSize=16;fontStyle=1;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="400" y="10" width="300" height="40" as="geometry" />
        </mxCell>

        <mxCell id="layer1" value="PRESENTATION LAYER (Browser)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontSize=13;fontStyle=1;fontFamily=Times New Roman;verticalAlign=top;dashed=1;dashPattern=8 8;" vertex="1" parent="1">
          <mxGeometry x="40" y="60" width="1080" height="120" as="geometry" />
        </mxCell>
        <mxCell id="login" value="Login Form&#xa;(email + password)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="70" y="95" width="160" height="60" as="geometry" />
        </mxCell>
        <mxCell id="route_prot" value="ProtectedRoute&#xa;RoleProtectedRoute&#xa;(Frontend Guards)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="290" y="95" width="180" height="60" as="geometry" />
        </mxCell>
        <mxCell id="jwt_store" value="JWT Token Storage&#xa;(Authorization Header)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="530" y="95" width="180" height="60" as="geometry" />
        </mxCell>
        <mxCell id="tls" value="HTTPS / TLS 1.2+&#xa;(In Production)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#ffe6cc;strokeColor=#d79b00;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="780" y="95" width="150" height="60" as="geometry" />
        </mxCell>

        <mxCell id="layer2" value="APPLICATION LAYER (Backend - Quarkus)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontSize=13;fontStyle=1;fontFamily=Times New Roman;verticalAlign=top;dashed=1;dashPattern=8 8;" vertex="1" parent="1">
          <mxGeometry x="40" y="220" width="1080" height="130" as="geometry" />
        </mxCell>
        <mxCell id="auth_ep" value="POST /api/auth/login&#xa;BCrypt Verify&#xa;JWT Generate (HMAC-SHA256)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="70" y="260" width="220" height="70" as="geometry" />
        </mxCell>
        <mxCell id="role_check" value="Role-Based Endpoint Protection&#xa;ADMINISTRATEUR / ANALYSTE_REGIE&#xa;AGENT_CENTRAL" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="350" y="260" width="250" height="70" as="geometry" />
        </mxCell>
        <mxCell id="validation" value="Input Validation&#xa;@NotNull @NotBlank&#xa;@Size @Email" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="660" y="260" width="180" height="70" as="geometry" />
        </mxCell>
        <mxCell id="data_iso" value="Data Isolation&#xa;(Regie Scoping)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="900" y="260" width="150" height="70" as="geometry" />
        </mxCell>

        <mxCell id="layer3" value="DATA LAYER (MySQL - Docker)" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontSize=13;fontStyle=1;fontFamily=Times New Roman;verticalAlign=top;dashed=1;dashPattern=8 8;" vertex="1" parent="1">
          <mxGeometry x="40" y="400" width="1080" height="120" as="geometry" />
        </mxCell>
        <mxCell id="bcrypt" value="BCrypt Hashed&#xa;Passwords" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="70" y="440" width="160" height="60" as="geometry" />
        </mxCell>
        <mxCell id="fk_const" value="Foreign Key Constraints&#xa;Referential Integrity" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="290" y="440" width="180" height="60" as="geometry" />
        </mxCell>
        <mxCell id="nn_const" value="NOT NULL / NULLABLE&#xa;Constraints" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="530" y="440" width="160" height="60" as="geometry" />
        </mxCell>
        <mxCell id="docker_net" value="Internal Docker Network&#xa;Not Externally Exposed" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=10;fontFamily=Times New Roman;" vertex="1" parent="1">
          <mxGeometry x="750" y="440" width="180" height="60" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>''')

# ═══════════════════════════════════════════════════════
# 5. EXISTING DIAGRAMS (already generated)
# ═══════════════════════════════════════════════════════
pb(); doc.add_heading('5. EXISTING DIAGRAMS (Already Generated)', level=1)

nrm('The following diagrams have already been generated as draw.io XML files and do NOT need to be recreated:', bold=True)
doc.add_paragraph()
nrm('5.1 Conceptual Data Model (MCD)', bold=True)
blt('File: mcd_budget.xml')
blt('Location: c:\\Users\\hp\\OneDrive\\Stage DSIB\\mcd_budget.xml')
blt('Content: MERISE-style MCD with 10 entities (rectangles), relationships (ovals), and cardinalities')
blt('Action: Open in draw.io, export as PNG, insert into Capstone report Section 5.2')

nrm('5.2 Theoretical Access Structure (SAT)', bold=True)
blt('File: sat_budget.xml')
blt('Location: c:\\Users\\hp\\OneDrive\\Stage DSIB\\sat_budget.xml')
blt('Content: MERISE-style SAT with filled dots for identifiers, text attributes, and directed access path arrows')
blt('Action: Open in draw.io, export as PNG, insert into Capstone report Section 5.3')

# ═══════════════════════════════════════════════════════
# 6. INSTRUCTIONS FOR SAVING DRAW.IO FILES
# ═══════════════════════════════════════════════════════
pb(); doc.add_heading('6. HOW TO USE THE XML CODES', level=1)

nrm('For each XML code block in this document:', bold=True)
blt('1. Copy the XML code between <mxfile> and </mxfile> tags')
blt('2. Open a text editor (Notepad, VS Code, etc.)')
blt('3. Paste the XML code and save the file as .xml (e.g., workflow_cadrage.xml)')
blt('4. Open draw.io (https://app.diagrams.net) or the desktop application')
blt('5. Go to File > Open and select your .xml file')
blt('6. The diagram will load. Adjust positions/colors as needed')
blt('7. Export as PNG (File > Export As > PNG) with a resolution of at least 200 DPI')
blt('8. Insert the PNG image into the Capstone report at the placeholder location')

nrm('Files to create from this document:', bold=True)
blt('workflow_cadrage.xml \u2192 Insert in Section 1.4 of the Capstone report')
blt('functional_architecture.xml \u2192 Insert in Section 6.1 of the Capstone report')
blt('infrastructure_architecture.xml \u2192 Insert in Section 6.2 of the Capstone report')
blt('security_architecture.xml \u2192 Insert in Section 4.5 of the Capstone report')

# ── SAVE ──
out = r'C:\Users\hp\Documents\Stage\Rapport\Architecture_Diagram_Prompt.docx'
os.makedirs(os.path.dirname(out), exist_ok=True)
doc.save(out)
print(f"Architecture diagram prompt saved to: {out}")
print(f"Total paragraphs: {len(doc.paragraphs)}")
