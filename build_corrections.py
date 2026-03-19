"""
Generate a Word document containing ONLY the correction sections
that the advisor asked for. Each section is clearly labeled so the
student can copy-paste into the existing Capstone report.
"""
import sys, os
sys.stdout.reconfigure(encoding='utf-8')
from docx import Document
from docx.shared import Pt, Cm, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn

doc = Document()
for section in doc.sections:
    section.top_margin = Cm(2.54)
    section.bottom_margin = Cm(2.54)
    section.left_margin = Cm(2.54)
    section.right_margin = Cm(2.54)

# Default style: Times New Roman 12pt, 1.15 spacing, justified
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
    s.paragraph_format.space_before = Pt(12)
    s.paragraph_format.space_after = Pt(6)

def para(text, bold=False, italic=False, size=12):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.line_spacing = 1.15
    r = p.add_run(text)
    r.bold = bold
    r.italic = italic
    r.font.name = 'Times New Roman'
    r.font.size = Pt(size)
    return p

def blt(text, level=0):
    p = doc.add_paragraph(style='List Bullet')
    p.clear()
    r = p.add_run(text)
    r.font.name = 'Times New Roman'
    r.font.size = Pt(12)
    p.paragraph_format.left_indent = Cm(1.27 + level * 0.63)
    p.paragraph_format.line_spacing = 1.15
    return p

def note(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r = p.add_run('\u2794 ADVISOR NOTE: ')
    r.bold = True
    r.font.name = 'Times New Roman'
    r.font.size = Pt(11)
    r.font.color.rgb = RGBColor(180, 0, 0)
    r2 = p.add_run(text)
    r2.italic = True
    r2.font.name = 'Times New Roman'
    r2.font.size = Pt(11)
    r2.font.color.rgb = RGBColor(180, 0, 0)
    p.paragraph_format.line_spacing = 1.15
    return p

def tbl(headers, rows, col_widths=None):
    t = doc.add_table(rows=1 + len(rows), cols=len(headers))
    t.style = 'Table Grid'
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(headers):
        c = t.rows[0].cells[i]
        c.text = h
        for p in c.paragraphs:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for r in p.runs:
                r.bold = True
                r.font.size = Pt(10)
                r.font.name = 'Times New Roman'
    for ri, row in enumerate(rows):
        for ci, val in enumerate(row):
            c = t.rows[ri + 1].cells[ci]
            c.text = str(val)
            for p in c.paragraphs:
                for r in p.runs:
                    r.font.size = Pt(10)
                    r.font.name = 'Times New Roman'
    return t

def section_break():
    doc.add_page_break()

# ============================================================
# TITLE PAGE
# ============================================================
doc.add_paragraph()
doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('CAPSTONE REPORT \u2014 CORRECTIONS DOCUMENT')
r.font.size = Pt(20)
r.bold = True
r.font.name = 'Times New Roman'

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('Based on Faculty Advisor Remarks')
r.font.size = Pt(14)
r.font.name = 'Times New Roman'

doc.add_paragraph()
para('This document contains ONLY the corrected and new sections requested by the faculty advisor. Each correction is labeled with the advisor\'s original remark and the corrected content follows. These sections should be copy-pasted into the existing Capstone Report at the appropriate locations.', italic=True)

doc.add_paragraph()
para('Formatting corrections to apply globally:', bold=True)
blt('Line spacing: change from 1.5 to 1.15 throughout the document')
blt('Text alignment: change to JUSTIFIED throughout the document')
blt('Numbering style: use 1.1, 1.2, 2.1, 2.2 format instead of a), b), c)')
blt('Each major section must start on a NEW PAGE (insert page breaks)')

# ============================================================
# CORRECTION 1: Define DSIB + Introduce AI usage (Introduction)
# ============================================================
section_break()
doc.add_heading('CORRECTION 1: Revised Introduction', level=1)
note('Define DSIB. Introduce the AI usage.')

doc.add_heading('1.1 Purpose of the Capstone', level=2)
para('This Capstone report presents the design, development, and implementation of a Budget Revenue Projection System Using Artificial Intelligence, developed during an internship at the Direction des Syst\u00e8mes d\'Information Budg\u00e9taire (DSIB) of the Direction G\u00e9n\u00e9rale du Budget et des Finances (DGBF), Republic of C\u00f4te d\'Ivoire.')

doc.add_paragraph()
para('The DSIB (Direction des Syst\u00e8mes d\'Information Budg\u00e9taire) is the department responsible for all information systems related to the national budget process. It designs, develops, deploys, and maintains the IT solutions used across the DGBF. The DSIB ensures that budget data flows securely between the various directorates and external agencies, and supports the modernization of budget management through digital transformation.', bold=False)

doc.add_paragraph()
para('The system leverages Artificial Intelligence (AI), specifically time series forecasting models, to automatically project future budget revenues. Two AI models are employed: SARIMAX (Seasonal AutoRegressive Integrated Moving Average with eXogenous variables) from the Statsmodels library, and Prophet, developed by Meta (Facebook). These models analyze historical revenue data (2015\u20132025) along with exogenous factors (such as GDP growth, inflation rates, or rainfall indices) to generate statistically grounded projections for future years (2026\u20132030). The AI provides each projection with a reliability score (as a percentage) and automatically generated observations, enabling analysts to make informed, data-driven decisions rather than relying solely on manual estimation.', bold=False)

# ============================================================
# CORRECTION 2: DPSB translation
# ============================================================
section_break()
doc.add_heading('CORRECTION 2: DPSB Full Translation', level=1)
note('DPSB traduction \u2014 Provide the full English translation of DPSB.')

para('Everywhere the acronym DPSB appears in the report, ensure it is introduced with its full form:')
para('DPSB: Direction des Politiques Budg\u00e9taires et de Synth\u00e8se (Directorate of Budgetary Policies and Synthesis)', bold=True)
para('The DPSB is the directorate within the DGBF responsible for formulating budgetary policy, coordinating the revenue projection process with the revenue collection agencies (r\u00e9gies financi\u00e8res), and consolidating all projections into the DPBEP (Document de Programmation Budg\u00e9taire et \u00c9conomique Pluriannuelle \u2014 Multi-Year Budget and Economic Programming Document).')

# ============================================================
# CORRECTION 3: Framework Workflow (Cadrage process)
# ============================================================
section_break()
doc.add_heading('CORRECTION 3: Budget Framework Workflow', level=1)
note('Nom du cadrage. Specify the framework period, the calendar. To the revenue authorities that they must fill previous and current data to determine future data. Send back the filled framework document. The DPSB will consolidate all they receive in one document. Make a workflow of the framework.')

doc.add_heading('1.2 The Budget Framework (Cadrage) Process', level=2)
para('The budget framework process, known as "cadrage budg\u00e9taire," is the central mechanism through which the Government of C\u00f4te d\'Ivoire plans its future revenue projections. The process follows a well-defined workflow described below.')

doc.add_heading('1.2.1 Workflow Description', level=3)
para('Step 1: Macroeconomic Framework Transmission', bold=True)
para('The Ministry of Economy and Finance produces a macroeconomic framework document containing key indicators such as GDP growth forecasts, inflation projections, exchange rates, and other economic variables for the upcoming budget period. This document is transmitted to the DGBF and specifically to the DPSB.')

para('Step 2: Framework Creation (Cadrage)', bold=True)
para('The DPSB creates a budget framework (cadrage) with the following characteristics:')
blt('Name: The cadrage is named according to the budget exercise and period it covers (e.g., "Cadrage DPBEP 2026\u20132030")')
blt('Period: The cadrage specifies the projection horizon, typically 5 years (e.g., 2026 to 2030)')
blt('Calendar: The cadrage includes a timeline with deadlines for each phase: data submission by the r\u00e9gies, review period, consolidation, and final validation')
blt('Status: Initially set to EN_ELABORATION (under development)')

para('Step 3: Distribution to Revenue Authorities (R\u00e9gies Financi\u00e8res)', bold=True)
para('The DPSB distributes the cadrage document to the revenue collection agencies (r\u00e9gies financi\u00e8res), which include:')
blt('DGI \u2014 Direction G\u00e9n\u00e9rale des Imp\u00f4ts (General Directorate of Taxes)')
blt('DGD \u2014 Direction G\u00e9n\u00e9rale des Douanes (General Directorate of Customs)')
blt('DGT \u2014 Direction G\u00e9n\u00e9rale du Tr\u00e9sor (General Directorate of Treasury)')
blt('Other revenue agencies as applicable')

para('Each r\u00e9gie is instructed to:')
blt('Fill in the previous (historical) revenue data for their respective budget categories (rubriques)')
blt('Fill in the current year actual data available to date')
blt('Provide their projections for future years based on the macroeconomic assumptions and their own analysis')
blt('Identify the exogenous factors that influence their revenue categories')

para('Step 4: Data Submission', bold=True)
para('Each r\u00e9gie fills in the framework document with their historical data, current data, and projected values, and sends back the completed framework document to the DPSB within the specified deadline.')

para('Step 5: Consolidation', bold=True)
para('The DPSB receives the filled framework documents from all r\u00e9gies and consolidates them into a single unified document. This consolidated document forms the basis for the DPBEP (Multi-Year Budget and Economic Programming Document), which is presented to the Government and Parliament.')

doc.add_heading('1.2.2 Workflow Diagram', level=3)
para('[INSERT WORKFLOW DIAGRAM HERE \u2014 A flowchart showing the 5 steps described above: Ministry \u2192 DPSB creates cadrage \u2192 Distribution to R\u00e9gies \u2192 R\u00e9gies fill & return \u2192 DPSB consolidates]', italic=True)

# ============================================================
# CORRECTION 4: Offered Service (before Functional Requirements)
# ============================================================
section_break()
doc.add_heading('CORRECTION 4: Offered Service', level=1)
note('The offered service before functional requirements.')

doc.add_heading('3.1 Offered Service', level=2)
para('The system offers the following services to its users:')

para('For the DPSB (Central Administration):', bold=True)
blt('Centralized management of budget exercises and frameworks (cadrage)')
blt('Automated consolidation of revenue projections from all r\u00e9gies into a single view')
blt('Interactive dashboards with graphs and KPIs showing historical trends and future projections')
blt('Configuration of projection horizons and framework parameters')
blt('User account management with role-based access control')

para('For the R\u00e9gies Financi\u00e8res (Revenue Authorities):', bold=True)
blt('AI-powered automatic projection of future revenues using historical data and exogenous factors')
blt('Ability to define and manage exogenous factors (e.g., GDP, inflation, rainfall) that influence revenue categories')
blt('Manual override capability: analysts can enter their own projected values when they disagree with the AI estimate')
blt('Reliability scoring: each AI projection comes with a confidence percentage and auto-generated observations')
blt('Historical data management for past revenue records')

para('For All Users:', bold=True)
blt('Secure authentication with role-based access (Administrator, Analyste R\u00e9gie, Agent Central)')
blt('Interactive dashboard with Chart.js visualizations: bar charts for historical data, line charts for projections, pie charts for r\u00e9gie distribution')
blt('Data export capabilities for reporting purposes')

# ============================================================
# CORRECTION 5: Data Visualizations before Technologies
# ============================================================
section_break()
doc.add_heading('CORRECTION 5: Data Visualizations Section', level=1)
note('Make the data visualizations before showing technologies.')

doc.add_heading('4.1 Data Visualizations', level=2)
para('The system provides the following data visualization capabilities to support decision-making:')

para('4.1.1 Dashboard Overview', bold=True)
para('The main dashboard presents a comprehensive view of budget revenue data through multiple chart types:')
blt('Combined Bar + Line Chart: Displays historical revenue amounts as bars (2015\u20132025) alongside projected revenues as a line (2026\u20132030) for the selected budget rubrique. This allows analysts to visually compare past performance with AI-generated forecasts.')
blt('Pie Chart (R\u00e9gie Distribution): Shows the proportional distribution of projected revenues across all r\u00e9gies (DGI, DGD, DGT, etc.) for a selected projection year.')
blt('Trend Analysis Chart: Displays year-over-year growth rates for selected rubriques, enabling identification of acceleration or deceleration in revenue trends.')
blt('KPI Cards: Total projected revenue, average annual growth rate, number of rubriques with high reliability scores (\u226580%), and number of rubriques pending manual review.')

para('4.1.2 Projection Detail View', bold=True)
para('When an analyst views a specific rubrique\'s projections, the following visualizations are available:')
blt('Historical vs. Projected comparison chart with confidence intervals')
blt('Reliability score gauge showing the AI confidence level (0\u2013100%)')
blt('Factor influence visualization showing how each exogenous factor impacts the projection')

para('4.1.3 Consolidation View', bold=True)
para('The Agent Central\'s consolidation interface provides:')
blt('A summary table with all r\u00e9gies and their projected totals per year')
blt('A stacked bar chart comparing contributions from each r\u00e9gie to the total revenue per year')

# ============================================================
# CORRECTION 6: Access Role Tables
# ============================================================
section_break()
doc.add_heading('CORRECTION 6: Access Role Tables', level=1)
note('Access role tables.')

doc.add_heading('3.3 Access Role Matrix', level=2)
para('The following table defines the access permissions for each user role across the system\'s functional modules:')

tbl(['Module / Feature', 'ADMINISTRATEUR', 'ANALYSTE R\u00c9GIE', 'AGENT CENTRAL'],
[
    ['Dashboard', 'No', 'Yes (own r\u00e9gie)', 'Yes (all r\u00e9gies)'],
    ['Budget Exercises (CRUD)', 'Yes', 'No', 'No'],
    ['Cadrage (CRUD)', 'Yes', 'Read only', 'Read only'],
    ['Type Rubrique (CRUD)', 'Yes', 'Read only', 'Read only'],
    ['R\u00e9gie (CRUD)', 'Yes', 'Read only', 'Read only'],
    ['Rubrique (CRUD)', 'Yes', 'Read only', 'Read only'],
    ['Facteur (CRUD)', 'Yes', 'Yes (own r\u00e9gie)', 'Read only'],
    ['Facteur Valeur (CRUD)', 'Yes', 'Yes (own r\u00e9gie)', 'Read only'],
    ['Recette Historique', 'Yes', 'Yes (own r\u00e9gie)', 'No'],
    ['Generate AI Projection', 'No', 'Yes (own r\u00e9gie)', 'No'],
    ['Manual Override (Saisie)', 'No', 'Yes (own r\u00e9gie)', 'No'],
    ['Consolidation View', 'No', 'No', 'Yes'],
    ['User Management (CRUD)', 'Yes', 'No', 'No'],
    ['Set Projection Horizon', 'Yes', 'No', 'No'],
])

# ============================================================
# CORRECTION 7: Security Requirements (Encryption, etc.)
# ============================================================
section_break()
doc.add_heading('CORRECTION 7: Security Requirements (Expanded)', level=1)
note('Specify the Encryption level. Specify all the security requirements.')

doc.add_heading('3.4 Security Requirements', level=2)

para('3.4.1 Authentication', bold=True)
blt('Users authenticate via email and password through a secure login endpoint (/api/auth/login)')
blt('Passwords are hashed using BCrypt (cost factor 10) before storage in the database')
blt('Session management is handled through JWT (JSON Web Token) tokens')
blt('JWT tokens expire after a configurable duration (default: 24 hours)')
blt('Failed login attempts return a generic error message to prevent user enumeration')

para('3.4.2 Authorization', bold=True)
blt('Role-Based Access Control (RBAC) with three roles: ADMINISTRATEUR, ANALYSTE_REGIE, AGENT_CENTRAL')
blt('Each API endpoint is protected with role checks at the backend level')
blt('Frontend routes are protected using ProtectedRoute and RoleProtectedRoute components')
blt('An Analyste R\u00e9gie can only access data belonging to their assigned r\u00e9gie (data isolation)')

para('3.4.3 Encryption', bold=True)
blt('Passwords at rest: BCrypt hash (one-way encryption, 60-character hash output)')
blt('Data in transit: HTTPS (TLS 1.2+) should be configured for production deployment')
blt('JWT tokens: Signed using HMAC-SHA256 algorithm with a secret key stored server-side')
blt('Database connection: The MySQL connection uses an internal Docker network, not exposed to external access')

para('3.4.4 Data Integrity', bold=True)
blt('Input validation at both frontend (form validation) and backend (javax.validation annotations: @NotNull, @NotBlank, @Size, @Email)')
blt('Required fields enforce non-null values in the database (nullable = false)')
blt('Optional fields accept null values (nullable = true)')
blt('Foreign key constraints ensure referential integrity between related tables')
blt('Unique constraints on critical fields (email for users, code for factors)')

para('3.4.5 Availability and Infrastructure', bold=True)
blt('The database runs in a Docker container, ensuring consistent and reproducible deployment')
blt('Quarkus backend supports hot reload during development and native compilation for production')
blt('The AI service runs as an independent microservice (FastAPI), decoupled from the main backend')

# ============================================================
# CORRECTION 8: Updated Data Dictionary
# ============================================================
section_break()
doc.add_heading('CORRECTION 8: Updated Data Dictionary', level=1)
note('Data dictionary is how we can use things. The field, the description of the field. Required should be non null value. And optional null is accepted.')

doc.add_heading('5.1 Data Dictionary', level=2)
para('The data dictionary describes each field in the database, its data type, whether it is required (non-null) or optional (nullable), and its purpose.')

tables_data = [
    ('EXERCICE_BUDGETAIRE (Budget Exercise)', [
        ['id', 'VARCHAR(36)', 'Required', 'Unique identifier (UUID auto-generated)'],
        ['code', 'VARCHAR(10)', 'Required', 'Short code for the exercise (e.g., "EX-2026")'],
        ['libelle', 'INTEGER', 'Required', 'Year label of the exercise (e.g., 2026)'],
        ['statut', 'VARCHAR(20)', 'Required', 'Status of the exercise: ELABORATION or FERME'],
    ]),
    ('CADRAGE (Budget Framework)', [
        ['id', 'VARCHAR(36)', 'Required', 'Unique identifier (UUID auto-generated)'],
        ['code', 'VARCHAR(10)', 'Required', 'Short code for the framework'],
        ['libelle', 'VARCHAR(255)', 'Required', 'Full name of the framework (e.g., "Cadrage DPBEP 2026-2030")'],
        ['statut', 'VARCHAR(20)', 'Required', 'Status: EN_ELABORATION or FERME'],
        ['horizon', 'INTEGER', 'Optional', 'Number of projection years (default: 5)'],
        ['id_exercice', 'VARCHAR(36)', 'Required', 'Foreign key referencing EXERCICE_BUDGETAIRE'],
    ]),
    ('RUBRIQUE (Revenue Category)', [
        ['id', 'VARCHAR(36)', 'Required', 'Unique identifier (UUID auto-generated)'],
        ['code', 'VARCHAR(10)', 'Required', 'Short code for the category'],
        ['libelle', 'VARCHAR(255)', 'Required', 'Full label of the revenue category'],
        ['parent', 'VARCHAR(36)', 'Optional', 'FK to RUBRIQUE (self-referencing for hierarchy, null if root)'],
        ['id_cadrage', 'VARCHAR(36)', 'Required', 'FK referencing CADRAGE'],
        ['id_type_rubrique', 'VARCHAR(36)', 'Required', 'FK referencing TYPE_RUBRIQUE'],
        ['id_regie', 'VARCHAR(36)', 'Required', 'FK referencing REGIE'],
    ]),
    ('HYPOTHESE (Projection Hypothesis)', [
        ['id', 'VARCHAR(36)', 'Required', 'Unique identifier (UUID auto-generated)'],
        ['valeur_projetee', 'DECIMAL(50,0)', 'Required', 'AI-computed projected revenue amount'],
        ['valeur_projetee_saisie', 'DECIMAL(50,0)', 'Optional', 'Manually entered value by analyst (overrides AI)'],
        ['valeur_realisee', 'DECIMAL(50,0)', 'Optional', 'Actual realized revenue (null until year ends)'],
        ['ecart', 'DECIMAL(50,0)', 'Optional', 'Deviation between projected and realized values'],
        ['index_annee', 'INTEGER', 'Required', 'Year index within the projection (1, 2, 3...)'],
        ['annee', 'INTEGER', 'Optional', 'Absolute year (e.g., 2027)'],
        ['statut', 'VARCHAR(36)', 'Required', 'Status: PROJETE, SAISIE, EN_ATTENTE'],
        ['fiabilite', 'DOUBLE', 'Optional', 'Reliability score as percentage (0-100), computed by AI'],
        ['observations', 'VARCHAR(500)', 'Optional', 'AI-generated observations (e.g., "High reliability", "Growth expected +8.3%")'],
        ['montant_consolide', 'DECIMAL(50,0)', 'Optional', 'Final consolidated amount'],
        ['id_rubrique', 'VARCHAR(36)', 'Required', 'FK referencing RUBRIQUE'],
    ]),
    ('FACTEUR (Exogenous Factor)', [
        ['id', 'VARCHAR(36)', 'Required', 'Unique identifier (UUID auto-generated)'],
        ['code', 'VARCHAR(10)', 'Required', 'Unique factor code'],
        ['libelle', 'VARCHAR(255)', 'Required', 'Factor label (e.g., "PIB nominal")'],
        ['unite_de_mesure', 'VARCHAR(255)', 'Required', 'Measurement unit (e.g., "Milliards FCFA", "Pourcentage")'],
    ]),
    ('FACTEUR_VALEUR (Factor Value)', [
        ['id', 'VARCHAR(36)', 'Required', 'Unique identifier (UUID auto-generated)'],
        ['id_facteur', 'VARCHAR(36)', 'Required', 'FK referencing FACTEUR'],
        ['id_rubrique', 'VARCHAR(36)', 'Optional', 'FK referencing RUBRIQUE (null if global factor)'],
        ['id_annee', 'VARCHAR(36)', 'Optional', 'FK referencing EXERCICE_BUDGETAIRE'],
        ['index_annee', 'INTEGER', 'Optional', 'Year index within the framework'],
        ['annee', 'INTEGER', 'Optional', 'Absolute year value'],
        ['valeur', 'DECIMAL(50,0)', 'Required', 'Numeric value of the factor for the given year'],
    ]),
    ('RECETTE_HISTORIQUE (Historical Revenue)', [
        ['id', 'VARCHAR(36)', 'Required', 'Unique identifier (UUID auto-generated)'],
        ['id_rubrique', 'VARCHAR(36)', 'Required', 'FK referencing RUBRIQUE'],
        ['annee', 'INTEGER', 'Required', 'Year of the historical revenue (e.g., 2020)'],
        ['montant', 'DECIMAL(50,0)', 'Required', 'Revenue amount in FCFA'],
    ]),
    ('UTILISATEUR (System User)', [
        ['id', 'VARCHAR(36)', 'Required', 'Unique identifier (UUID auto-generated)'],
        ['nom', 'VARCHAR(100)', 'Required', 'Last name of the user'],
        ['prenoms', 'VARCHAR(150)', 'Required', 'First name(s) of the user'],
        ['email', 'VARCHAR(255)', 'Required', 'Email address (unique, used for login)'],
        ['password', 'VARCHAR(255)', 'Required', 'BCrypt-hashed password'],
        ['role', 'VARCHAR(50)', 'Required', 'User role: ADMINISTRATEUR, ANALYSTE_REGIE, or AGENT_CENTRAL'],
        ['created_at', 'DATETIME', 'Optional', 'Account creation timestamp (auto-generated)'],
        ['id_regie', 'VARCHAR(36)', 'Optional', 'FK referencing REGIE (null for administrators)'],
    ]),
    ('TYPE_RUBRIQUE (Category Type)', [
        ['id', 'VARCHAR(36)', 'Required', 'Unique identifier (UUID auto-generated)'],
        ['code', 'VARCHAR(36)', 'Required', 'Type code'],
        ['libelle', 'VARCHAR(255)', 'Required', 'Type label (e.g., "Recettes fiscales")'],
    ]),
    ('REGIE (Financial Agency)', [
        ['id', 'VARCHAR(36)', 'Required', 'Unique identifier (UUID auto-generated)'],
        ['code', 'VARCHAR(10)', 'Required', 'Agency code (e.g., "DGI")'],
        ['libelle', 'VARCHAR(255)', 'Required', 'Full name of the agency'],
    ]),
]

for title, rows in tables_data:
    doc.add_paragraph()
    para(title, bold=True)
    tbl(['Field', 'Data Type', 'Required/Optional', 'Description'], rows)

# ============================================================
# CORRECTION 9: Functional Architecture
# ============================================================
section_break()
doc.add_heading('CORRECTION 9: Functional Architecture', level=1)
note('Make functional architecture.')

doc.add_heading('5.2 Functional Architecture', level=2)
para('The functional architecture describes the system\'s capabilities organized by functional domain. The system is divided into the following functional modules:')

para('Module 1: Authentication and User Management', bold=True)
blt('User login via email/password with JWT token generation')
blt('User registration and management (CRUD) by the administrator')
blt('Role assignment (ADMINISTRATEUR, ANALYSTE_REGIE, AGENT_CENTRAL)')
blt('R\u00e9gie assignment for analysts')

para('Module 2: Reference Data Management', bold=True)
blt('Budget Exercise management (create, read, update, delete)')
blt('Budget Framework (Cadrage) management with status and horizon configuration')
blt('Revenue Category (Rubrique) management with hierarchical parent-child structure')
blt('Category Type (Type Rubrique) management')
blt('Financial Agency (R\u00e9gie) management')

para('Module 3: Projection Data Management', bold=True)
blt('Exogenous Factor definition and management')
blt('Factor Value entry (historical and future hypotheses per factor per rubrique)')
blt('Historical Revenue (Recette Historique) data entry and management')

para('Module 4: AI Projection Engine', bold=True)
blt('Automatic projection generation using SARIMAX or Prophet models')
blt('Exogenous variable integration (factors influence projections)')
blt('Reliability score computation (confidence interval-based)')
blt('Auto-generated observations (textual analysis of predictions)')
blt('Model fallback mechanism (if SARIMAX diverges, falls back to simpler model)')

para('Module 5: Analyst Workspace', bold=True)
blt('View projections per rubrique with AI-generated values')
blt('Manual override (saisie): enter custom projected values')
blt('Validate or clear manual entries')
blt('View reliability scores and AI observations')

para('Module 6: Consolidation', bold=True)
blt('Aggregated view of all projections across all r\u00e9gies')
blt('Summary tables by r\u00e9gie and by year')
blt('Status tracking: PROJETE / SAISIE / EN_ATTENTE')

para('Module 7: Dashboard and Visualization', bold=True)
blt('Interactive charts (bar, line, pie) using Chart.js')
blt('KPI cards (total revenue, growth rate, reliability averages)')
blt('Filtering by rubrique, r\u00e9gie, and year range')

para('[INSERT FUNCTIONAL ARCHITECTURE DIAGRAM HERE \u2014 A block diagram showing the 7 modules above with arrows indicating data flow between them]', italic=True)

# ============================================================
# CORRECTION 10: Modified Infrastructure Architecture
# ============================================================
section_break()
doc.add_heading('CORRECTION 10: Infrastructure Architecture', level=1)
note('Modify the infrastructure architecture.')

doc.add_heading('5.3 Infrastructure Architecture', level=2)
para('The infrastructure architecture describes the physical and logical deployment of the system components:')

para('The system is composed of four independent services communicating over HTTP and JDBC protocols:')

tbl(['Component', 'Technology', 'Port', 'Deployment', 'Role'],
[
    ['Frontend', 'React 18 + Vite', '5173', 'Node.js dev server', 'User interface (SPA)'],
    ['Backend API', 'Java 17 + Quarkus 3.x', '8081', 'JVM / Native', 'Business logic, REST API, JWT auth'],
    ['AI Service', 'Python 3 + FastAPI', '8000', 'Standalone process', 'Revenue projection (SARIMAX/Prophet)'],
    ['Database', 'MySQL 8.0', '3307', 'Docker container', 'Data persistence'],
    ['DB Admin', 'Adminer', '8080', 'Docker container', 'Database administration interface'],
])

doc.add_paragraph()
para('Communication Flow:', bold=True)
blt('The Frontend communicates with the Backend API via HTTP REST calls (Axios library)')
blt('The Backend API communicates with the Database via JDBC (Hibernate ORM / Panache)')
blt('The Backend API communicates with the AI Service via HTTP POST requests to /predict endpoint')
blt('The AI Service is stateless: it receives data, computes projections, and returns results')
blt('The Database is containerized using Docker Compose, with persistent volume mapping')

para('[INSERT INFRASTRUCTURE ARCHITECTURE DIAGRAM HERE \u2014 Show the 4 services with their ports and communication protocols: Browser \u2194 Frontend:5173 \u2194 Backend:8081 \u2194 MySQL:3307 + AI:8000]', italic=True)

# ============================================================
# CORRECTION 11: Data Solutions Section (after Use Cases)
# ============================================================
section_break()
doc.add_heading('CORRECTION 11: Data Solutions Section', level=1)
note('Data solutions after use case part and contain the data dictionary, requirement solution and the data model.')

para('The advisor requests that a "Data Solutions" section be placed AFTER the Use Cases section. This section should contain:', bold=True)
blt('5.1 Data Dictionary \u2014 Already provided in Correction 8 above')
blt('5.2 Functional Architecture \u2014 Already provided in Correction 9 above')
blt('5.3 Infrastructure Architecture \u2014 Already provided in Correction 10 above')
blt('5.4 Data Model \u2014 Include the MCD (Conceptual Data Model) diagram, the SAT (Theoretical Access Structure) diagram, and the MLDR (Relational Logical Data Model) that were generated in the separate data model document')

para('Suggested section structure:', bold=True)
para('Section 5: Data Solutions', bold=True)
blt('5.1 Data Dictionary (tables with Field, Type, Required/Optional, Description)')
blt('5.2 Functional Architecture (module breakdown diagram)')
blt('5.3 Infrastructure Architecture (deployment diagram)')
blt('5.4 Conceptual Data Model (MCD) \u2014 insert the draw.io diagram from mcd_budget.xml')
blt('5.5 Theoretical Access Structure (SAT) \u2014 insert the draw.io diagram from sat_budget.xml')
blt('5.6 Relational Logical Data Model (MLDR) \u2014 include the textual representation with underlined PKs and #FK notation')

# ============================================================
# SAVE
# ============================================================
OUT = r'C:\Users\hp\Documents\Stage\Rapport\Capstone_Corrections.docx'
os.makedirs(os.path.dirname(OUT), exist_ok=True)
doc.save(OUT)
print(f"Corrections document saved to: {OUT}")
print(f"Total paragraphs: {len(doc.paragraphs)}")
