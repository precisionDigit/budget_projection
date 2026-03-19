"""
Updated Capstone Report Generator — Part 1: Front matter + build_capstone
All advisor corrections applied:
- 1.15 spacing, Justified alignment
- 1.1/1.2 numbering instead of a/b
- Acronyms in French first then English
- AI usage explained before models
- Data dict without PK/FK/solution
- New sections: cadrage workflow, offered service, data viz, access roles, security, architecture
"""
import sys, os
sys.stdout.reconfigure(encoding='utf-8')

from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT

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
    s.paragraph_format.space_before = Pt(12)
    s.paragraph_format.space_after = Pt(6)

def ctr(text, size=12, bold=False):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(text); r.font.size = Pt(size); r.bold = bold; r.font.name = 'Times New Roman'
    return p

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
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    for r in p.runs: r.font.name = 'Times New Roman'; r.font.size = Pt(12)

def code(text):
    for line in text.strip().split('\n'):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Cm(1.27)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.line_spacing = 1.0
        r = p.add_run(line); r.font.name = 'Consolas'; r.font.size = Pt(9)

def tbl(headers, rows):
    t = doc.add_table(rows=1+len(rows), cols=len(headers)); t.style = 'Table Grid'
    for i, h in enumerate(headers):
        c = t.rows[0].cells[i]; c.text = h
        for p in c.paragraphs:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for r in p.runs: r.bold = True; r.font.size = Pt(10); r.font.name = 'Times New Roman'
    for ri, row in enumerate(rows):
        for ci, val in enumerate(row):
            c = t.rows[ri+1].cells[ci]; c.text = str(val)
            for p in c.paragraphs:
                for r in p.runs: r.font.size = Pt(10); r.font.name = 'Times New Roman'

pb = doc.add_page_break

# ── COVER PAGE ──
for _ in range(3): doc.add_paragraph()
ctr("School of Science, Technology, Engineering and Mathematics (STEM)", 14, True)
doc.add_paragraph()
ctr("CSC 4499 - CAPSTONE", 16, True)
doc.add_paragraph()
ctr('"Implementation of a Budget Revenue Projection System\nUsing Artificial Intelligence"', 15, True)
doc.add_paragraph()
ctr("Project Report Submitted in Partial Fulfillment of the Requirements\nOf Bachelor of Science in Computer Science (BSCSC).", 12)
doc.add_paragraph()
ctr("Submitted by", 12); ctr("[Student Name]", 14, True)
doc.add_paragraph()
ctr("Supervised by", 12); ctr("Dr. Bayomock Linwa Andre Claude", 12, True)
doc.add_paragraph()
ctr("Jury Members", 12, True)
ctr("Dr. Bayomock Linwa Andre Claude\nDr. Kala Jules Raymond\nDr. Kane Nouhoun\nMr. Bah Celeste", 12)
doc.add_paragraph(); ctr("March 2026", 12, True)

# ── DECLARATION ──
pb()
doc.add_heading('DECLARATION', level=1)
nrm('I, [Student Name], student ID [XXXXXX], hereby solemnly declare that this report, submitted in partial fulfillment of the requirements for the Bachelor of Science in Computer Science (BSCSC) degree, is my original work. This work has not been previously submitted, in whole or in part, at the International University of Grand-Bassam or any other educational institution.')
doc.add_paragraph(); doc.add_paragraph()
nrm('Submitted by'); doc.add_paragraph(); nrm('[Student Name]', bold=True)
doc.add_paragraph()
nrm('Under the supervision of'); doc.add_paragraph(); nrm('Dr. Bayomock Linwa Andre Claude', bold=True)

# ── DEDICATION ──
pb(); doc.add_heading('DEDICATION', level=1)
nrm('To my parents, for all their efforts and sacrifices throughout my academic journey. Their constant support and encouragement have been the foundation of my achievements.')
nrm('To all my teachers and mentors who have guided me along the way, shaping both my knowledge and character.')

# ── ACKNOWLEDGEMENTS ──
pb(); doc.add_heading('ACKNOWLEDGEMENTS', level=1)
nrm('I would like to sincerely thank Dr. Bayomock Linwa Andre Claude, my supervisor, for his valuable advice, expertise, and support during the research and writing process.')
nrm('I would also like to express my gratitude to Mr. KEITA Mahamadou, Director of DSIB, for receiving us at his facility and providing the opportunity to carry out this internship project.')
nrm('My sincere thanks go to Mr. N\'Dri Stephane for his guidance and valuable technical advice throughout the development process.')
nrm('I extend my appreciation to the entire DSIB team for their warm welcome, support, and kindness during the internship period.')
nrm('Finally, I would like to thank all of my instructors and fellow students at the International University of Grand-Bassam for their encouragement and contributions to my academic growth.')

# ── ABSTRACT ──
pb(); doc.add_heading('ABSTRACT', level=1)
nrm('This project presents the design and implementation of a web-based budget revenue projection system using artificial intelligence, developed for the Direction des Syst\u00e8mes d\'Information Budg\u00e9taire \u2014 DSIB (Directorate of Budget Information Systems) within the Direction G\u00e9n\u00e9rale du Budget et des Finances \u2014 DGBF (General Directorate of Budget and Finance) of C\u00f4te d\'Ivoire. The system automates the projection of state budget revenues using statistical models and AI-driven analysis, replacing previously manual and error-prone forecasting methods.')
nrm('The application is built on an N-tier architecture comprising four layers: a React-based frontend using PrimeReact for the user interface, a Quarkus/Java backend providing RESTful APIs and business logic, a MySQL database deployed via Docker for data persistence, and a Python-based AI microservice for time series forecasting.')
nrm('The system supports multiple user roles (Administrator, Financial Agency Analyst, Central Agent), manages budget exercises, frameworks, revenue categories, projection factors and hypotheses, and provides interactive dashboards with Chart.js visualizations. An extensive evaluation confirms that the system successfully achieves its objectives of improving the accuracy, speed, and reliability of budget revenue projections for the DGBF.')

# ── TABLE OF CONTENTS ──
pb(); doc.add_heading('TABLE OF CONTENTS', level=1)
nrm('[Generate this automatically in Word using References > Table of Contents]', italic=True)

# ── LIST OF ABBREVIATIONS ──
pb(); doc.add_heading('LIST OF ABBREVIATIONS', level=1)
tbl(['Abbreviation', 'French (Original)', 'English'],
[
    ['DGBF', 'Direction G\u00e9n\u00e9rale du Budget et des Finances', 'General Directorate of Budget and Finance'],
    ['DSIB', 'Direction des Syst\u00e8mes d\'Information Budg\u00e9taire', 'Directorate of Budget Information Systems'],
    ['DPSB', 'Direction des Politiques Budg\u00e9taires et de Synth\u00e8se', 'Directorate of Budgetary Policies and Synthesis'],
    ['DGI', 'Direction G\u00e9n\u00e9rale des Imp\u00f4ts', 'General Directorate of Taxes'],
    ['DGD', 'Direction G\u00e9n\u00e9rale des Douanes', 'General Directorate of Customs'],
    ['DGT', 'Direction G\u00e9n\u00e9rale du Tr\u00e9sor', 'General Directorate of Treasury'],
    ['DPBEP', 'Document de Programmation Budg\u00e9taire et \u00c9conomique Pluriannuelle', 'Multi-Year Budget and Economic Programming Document'],
    ['SARIMAX', '\u2014', 'Seasonal AutoRegressive Integrated Moving Average with eXogenous variables'],
    ['JWT', '\u2014', 'JSON Web Token'],
    ['REST', '\u2014', 'Representational State Transfer'],
    ['CRUD', '\u2014', 'Create, Read, Update, Delete'],
    ['SPA', '\u2014', 'Single Page Application'],
    ['ORM', '\u2014', 'Object-Relational Mapping'],
])

print("Front matter done...")
exec(open(r'c:\Users\hp\OneDrive\Stage DSIB\capfront\capstone_sections_v2.py', encoding='utf-8').read())
