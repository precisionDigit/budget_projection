from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
import os

# ── Color Palette (Beautiful White Theme) ──
WHITE       = RGBColor(0xFF, 0xFF, 0xFF)
OFF_WHITE   = RGBColor(0xF7, 0xFA, 0xFC)
LIGHT_BG    = RGBColor(0xEF, 0xF4, 0xF9)
LIGHT_GRAY  = RGBColor(0xD4, 0xD8, 0xDD)
MED_GRAY    = RGBColor(0x8A, 0x92, 0x9D)
DARK_TEXT   = RGBColor(0x1A, 0x2F, 0x51)
BODY_TEXT   = RGBColor(0x3F, 0x4F, 0x65)

# Primary accent colors
ACCENT_TEAL = RGBColor(0x00, 0xA8, 0x8F)   # Vibrant teal
ACCENT_BLUE = RGBColor(0x0E, 0x7C, 0xD5)   # Bright blue
ACCENT_GREEN= RGBColor(0x1F, 0x8F, 0x5A)   # Fresh green
ACCENT_ORANGE=RGBColor(0xFF, 0x9A, 0x00)   # Warm orange
ACCENT_PURPLE=RGBColor(0x6B, 0x37, 0xA5)   # Purple

# Soft backgrounds for cards
SOFT_TEAL_BG  = RGBColor(0xE0, 0xF7, 0xF4)
SOFT_BLUE_BG  = RGBColor(0xE3, 0xF0, 0xFD)
SOFT_GREEN_BG = RGBColor(0xE8, 0xF6, 0xF0)
SOFT_ORANGE_BG= RGBColor(0xFF, 0xF4, 0xE6)
SOFT_PURPLE_BG= RGBColor(0xF3, 0xE9, 0xFB)

prs = Presentation()
prs.slide_width  = Emu(12192000)   # 16:9
prs.slide_height = Emu(6858000)

IMG_DIR = r'C:\Users\hp\OneDrive\Stage DSIB\capfront\extracted_images'
TOTAL_SLIDES = 11  # We'll create 11 slides for this new presentation

# ── Helpers ──
def add_shape(slide, left, top, width, height, fill_color=None, border_color=None, border_width=None):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    shape.line.fill.background()
    if fill_color:
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill_color
    else:
        shape.fill.background()
    if border_color:
        shape.line.color.rgb = border_color
        shape.line.width = Pt(border_width or 1)
    shape.adjustments[0] = 0.05
    return shape

def add_rect(slide, left, top, width, height, fill_color):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, left, top, width, height)
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    shape.line.fill.background()
    return shape

def add_circle(slide, left, top, size, fill_color):
    shape = slide.shapes.add_shape(MSO_SHAPE.OVAL, left, top, size, size)
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    shape.line.fill.background()
    return shape

def add_text_box(slide, left, top, width, height, text, font_size=14, color=BODY_TEXT, 
                 bold=False, alignment=PP_ALIGN.LEFT, font_name='Segoe UI'):
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(font_size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = font_name
    p.alignment = alignment
    return txBox

def add_multi_text(slide, left, top, width, height, lines, font_size=12, color=BODY_TEXT, 
                   bullet=False, line_spacing=1.4):
    """Add multiple lines of text with bullets."""
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    for i, line in enumerate(lines):
        if i == 0:
            p = tf.paragraphs[0]
        else:
            p = tf.add_paragraph()
        prefix = "◆ " if bullet else ""
        p.text = prefix + line
        p.font.size = Pt(font_size)
        p.font.color.rgb = color
        p.font.name = 'Segoe UI'
        p.space_after = Pt(8)
    return txBox

def slide_number(slide, num, total):
    add_text_box(slide, Inches(11.3), Inches(7.15), Inches(0.8), Inches(0.25),
                 f'{num}/{total}', font_size=10, color=MED_GRAY, alignment=PP_ALIGN.RIGHT, font_name='Segoe UI')

def set_white_background(slide):
    """Set slide background to white."""
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = WHITE

def add_top_accent(slide, color=ACCENT_TEAL, height=Pt(8)):
    """Add decorative top bar."""
    add_rect(slide, Emu(0), Emu(0), prs.slide_width, height, color)

def add_side_accent(slide, color=ACCENT_TEAL, width=Pt(6)):
    """Add decorative left border."""
    add_rect(slide, Emu(0), Emu(0), width, prs.slide_height, color)

# ═══════════════════════════════════════════════
# SLIDE 1 — TITLE SLIDE
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
set_white_background(slide)
add_top_accent(slide, ACCENT_TEAL)

# Decorative circles
add_circle(slide, Inches(10.5), Inches(0.5), Inches(1.2), SOFT_TEAL_BG)
add_circle(slide, Inches(0.3), Inches(6.2), Inches(1.5), SOFT_BLUE_BG)

# Main title
add_text_box(slide, Inches(0.8), Inches(1.5), Inches(10.4), Inches(0.6),
             'PROJECTION DES RECETTES', font_size=44, color=DARK_TEXT, bold=True, 
             font_name='Segoe UI', alignment=PP_ALIGN.CENTER)

add_text_box(slide, Inches(0.8), Inches(2.1), Inches(10.4), Inches(0.5),
             'BUDGÉTAIRES', font_size=44, color=ACCENT_TEAL, bold=True, 
             font_name='Segoe UI', alignment=PP_ALIGN.CENTER)

# Subtitle
add_text_box(slide, Inches(0.8), Inches(3.0), Inches(10.4), Inches(0.4),
             'Avec Intelligence Artificielle', font_size=22, color=BODY_TEXT, 
             font_name='Segoe UI', alignment=PP_ALIGN.CENTER)

# Three key capabilities
cap_width = Inches(3)
cap_height = Inches(1.2)
capabilities = [
    ('📊', 'Recettes\nBudgétaires'),
    ('📈', 'Multi-\nannées'),
    ('🤖', 'Intelligence\nArtificielle')
]

for i, (emoji, label) in enumerate(capabilities):
    left = Inches(0.9 + i * 3.4)
    box = add_shape(slide, left, Inches(4.8), cap_width, cap_height, 
                    fill_color=LIGHT_BG, border_color=LIGHT_GRAY, border_width=1)

# Author and info at bottom
add_text_box(slide, Inches(0.8), Inches(6.5), Inches(10.4), Inches(0.3),
             'TRAORE CHEICK OUMAR', font_size=13, color=DARK_TEXT, bold=True, font_name='Segoe UI',
             alignment=PP_ALIGN.CENTER)

add_text_box(slide, Inches(0.8), Inches(6.85), Inches(10.4), Inches(0.25),
             'DSIB - 2026', font_size=11, color=MED_GRAY, font_name='Segoe UI',
             alignment=PP_ALIGN.CENTER)

slide_number(slide, 1, TOTAL_SLIDES)

# ═══════════════════════════════════════════════
# SLIDE 2 — CONTEXT & PROBLEM
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
set_white_background(slide)
add_top_accent(slide, ACCENT_BLUE)
add_side_accent(slide, ACCENT_BLUE)

# Title
add_text_box(slide, Inches(0.7), Inches(0.6), Inches(11.3), Inches(0.5),
             'Contexte & Objectif', font_size=32, color=DARK_TEXT, bold=True, font_name='Segoe UI')

# Problem summary with icons
summary_lines = [
    'Projection des recettes = enjeu majeur pour l\'anticapitation budgétaire',
    'Coordination entre régiess financières et DGBF',
    'Besoin d\'améliorer la précision des modèles',
    'Intégration des facteurs macroéconomiques'
]

add_multi_text(slide, Inches(0.9), Inches(1.4), Inches(10.8), Inches(3),
               summary_lines, font_size=13, color=BODY_TEXT, bullet=True)

# Solution highlight
add_shape(slide, Inches(0.9), Inches(4.8), Inches(10.8), Inches(1.8),
          fill_color=SOFT_BLUE_BG, border_color=ACCENT_BLUE, border_width=2)

add_text_box(slide, Inches(1.2), Inches(5.0), Inches(10.2), Inches(0.35),
             '✓ Solution : Application IA pour Projection Automatisée',
             font_size=13, color=ACCENT_BLUE, bold=True, font_name='Segoe UI')

add_multi_text(slide, Inches(1.2), Inches(5.45), Inches(10.2), Inches(1.2),
               ['Modèles ML (STATSMODELS, PROPHET)',
                'Saisie & validation manuelle',
                'Consolidation nationale',
                'Dashboard d\'analyse'],
               font_size=11, color=BODY_TEXT)

slide_number(slide, 2, TOTAL_SLIDES)

# ═══════════════════════════════════════════════
# SLIDE 3 — SOLUTION OVERVIEW
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
set_white_background(slide)
add_top_accent(slide, ACCENT_GREEN)

add_text_box(slide, Inches(0.7), Inches(0.6), Inches(11.3), Inches(0.5),
             'La Solution Proposée', font_size=32, color=DARK_TEXT, bold=True, font_name='Segoe UI')

# four pillars
pillars = [
    ('Modèle de\nDonnées', 'Dédié &\nOptimisé', SOFT_TEAL_BG, ACCENT_TEAL),
    ('Hypothèses\nExplicites', 'Facteurs\nMacro', SOFT_BLUE_BG, ACCENT_BLUE),
    ('IA\nIntégrée', 'Projections\nAutomatiques', SOFT_GREEN_BG, ACCENT_GREEN),
    ('Dashboard\nAnalytique', 'Visualisation\nInteractive', SOFT_ORANGE_BG, ACCENT_ORANGE)
]

for i, (title, subtitle, bg, accent) in enumerate(pillars):
    left = Inches(0.75 + i * 2.7)
    top = Inches(1.5)
    w = Inches(2.5)
    h = Inches(2.2)
    
    card = add_shape(slide, left, top, w, h, fill_color=bg, border_color=accent, border_width=2)
    
    # Icon circle
    add_circle(slide, left + Inches(0.85), top + Inches(0.25), Inches(0.5), accent)
    
    # Text
    add_text_box(slide, left + Inches(0.15), top + Inches(0.9), w - Inches(0.3), Inches(0.8),
                 title, font_size=11, color=DARK_TEXT, bold=True, font_name='Segoe UI',
                 alignment=PP_ALIGN.CENTER)
    
    add_text_box(slide, left + Inches(0.15), top + Inches(1.7), w - Inches(0.3), Inches(0.4),
                 subtitle, font_size=9, color=BODY_TEXT, font_name='Segoe UI',
                 alignment=PP_ALIGN.CENTER)

slide_number(slide, 3, TOTAL_SLIDES)

# ═══════════════════════════════════════════════
# SLIDE 4 — ARCHITECTURE OVERVIEW
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
set_white_background(slide)
add_top_accent(slide, ACCENT_PURPLE)

add_text_box(slide, Inches(0.7), Inches(0.6), Inches(11.3), Inches(0.5),
             'Architecture Technique', font_size=32, color=DARK_TEXT, bold=True, font_name='Segoe UI')

# Three main components
components = [
    ('FRONTEND', 'React 18\nTypeScript\nChart.js', SOFT_TEAL_BG, ACCENT_TEAL),
    ('BACKEND', 'Quarkus / Java\nREST API\nJWT Auth', SOFT_BLUE_BG, ACCENT_BLUE),
    ('DATA & IA', 'MySQL 8\nPython\nSTATSMODELS\nPROPHET', SOFT_ORANGE_BG, ACCENT_ORANGE)
]

for i, (title, content, bg, accent) in enumerate(components):
    left = Inches(0.7 + i * 3.6)
    top = Inches(1.5)
    w = Inches(3.3)
    h = Inches(3.5)
    
    card = add_shape(slide, left, top, w, h, fill_color=bg, border_color=accent, border_width=2)
    
    # Title bar
    add_rect(slide, left, top, w, Inches(0.6), accent)
    add_text_box(slide, left, top + Inches(0.1), w, Inches(0.4),
                 title, font_size=12, color=WHITE, bold=True, font_name='Segoe UI',
                 alignment=PP_ALIGN.CENTER)
    
    # Content
    add_text_box(slide, left + Inches(0.2), top + Inches(0.9), w - Inches(0.4), Inches(2.4),
                 content, font_size=11, color=DARK_TEXT, font_name='Segoe UI',
                 alignment=PP_ALIGN.CENTER)

add_text_box(slide, Inches(0.7), Inches(5.3), Inches(11.3), Inches(0.3),
             'Docker Container • Multi-rôles & Sécurité • API REST',
             font_size=11, color=MED_GRAY, font_name='Segoe UI', alignment=PP_ALIGN.CENTER)

slide_number(slide, 4, TOTAL_SLIDES)

# ═══════════════════════════════════════════════
# SLIDE 5 — WORKFLOW
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
set_white_background(slide)
add_top_accent(slide, ACCENT_BLUE)

add_text_box(slide, Inches(0.7), Inches(0.6), Inches(11.3), Inches(0.5),
             'Workflow de Projection', font_size=32, color=DARK_TEXT, bold=True, font_name='Segoe UI')

# Six steps
steps = [
    ('1', 'Chargement\nHistorique', 'Données importées'),
    ('2', 'Config.\nFacteurs', 'Admin définit'),
    ('3', 'Génération\nIA', 'Models lancés'),
    ('4', 'Saisie &\nValidation', 'Analyste ajuste'),
    ('5', 'Consolidation', 'Fusion nationale'),
    ('6', 'Dashboard', 'Visualisation')
]

colors = [ACCENT_TEAL, ACCENT_BLUE, ACCENT_GREEN, ACCENT_ORANGE, ACCENT_PURPLE, ACCENT_TEAL]

for i, (num, title, desc) in enumerate(steps):
    left = Inches(0.75 + (i % 6) * 1.85)
    top = Inches(1.8 if i < 6 else 4.2)
    
    # Circle with number
    add_circle(slide, left + Inches(0.2), top, Inches(0.55), colors[i])
    add_text_box(slide, left + Inches(0.2), top + Inches(0.15), Inches(0.55), Inches(0.55),
                 num, font_size=16, color=WHITE, bold=True, font_name='Segoe UI',
                 alignment=PP_ALIGN.CENTER)
    
    # Title below
    add_text_box(slide, left + Inches(-0.1), top + Inches(0.7), Inches(0.9), Inches(0.6),
                 title, font_size=10, color=DARK_TEXT, bold=True, font_name='Segoe UI',
                 alignment=PP_ALIGN.CENTER)
    
    # Connector arrows
    if i < 5:
        add_text_box(slide, left + Inches(0.85), top + Inches(0.3), Inches(0.15), Inches(0.2),
                     '→', font_size=18, color=MED_GRAY, alignment=PP_ALIGN.CENTER)

slide_number(slide, 5, TOTAL_SLIDES)

# ═══════════════════════════════════════════════
# SLIDE 6 — USER ROLES & SECURITY
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
set_white_background(slide)
add_top_accent(slide, ACCENT_ORANGE)

add_text_box(slide, Inches(0.7), Inches(0.6), Inches(11.3), Inches(0.5),
             'Rôles Utilisateurs & Sécurité', font_size=32, color=DARK_TEXT, bold=True, font_name='Segoe UI')

# Three roles
roles = [
    {
        'title': 'ADMINISTRATEUR',
        'color': ACCENT_TEAL,
        'bg': SOFT_TEAL_BG,
        'perms': ['Gestion des utilisateurs', 'Configuration systèm', 'Rubriques & cadrages']
    },
    {
        'title': 'ANALYSTE DE RÉGIES',
        'color': ACCENT_BLUE,
        'bg': SOFT_BLUE_BG,
        'perms': ['Génération projections IA', 'Saisie manuelle montants', 'Consultation détails']
    },
    {
        'title': 'AGENT CENTRAL',
        'color': ACCENT_GREEN,
        'bg': SOFT_GREEN_BG,
        'perms': ['Validation projections', 'Consolidation nationale', 'Accès dashboard global']
    }
]

for i, role in enumerate(roles):
    left = Inches(0.7 + i * 3.6)
    top = Inches(1.5)
    w = Inches(3.3)
    h = Inches(3.8)
    
    card = add_shape(slide, left, top, w, h, fill_color=role['bg'], border_color=role['color'], border_width=2)
    
    # Title
    add_rect(slide, left, top, w, Inches(0.55), role['color'])
    add_text_box(slide, left, top + Inches(0.08), w, Inches(0.4),
                 role['title'], font_size=10, color=WHITE, bold=True, font_name='Segoe UI',
                 alignment=PP_ALIGN.CENTER)
    
    # Permissions
    add_multi_text(slide, left + Inches(0.2), top + Inches(0.75), w - Inches(0.4), Inches(2.8),
                   role['perms'], font_size=10, color=BODY_TEXT, bullet=False)

# Security feature at bottom
add_shape(slide, Inches(0.7), Inches(5.5), Inches(11.3), Inches(1.0),
          fill_color=LIGHT_BG, border_color=ACCENT_PURPLE, border_width=1)

add_text_box(slide, Inches(1.0), Inches(5.65), Inches(10.8), Inches(0.7),
             '🔐 JWT Authentication • Sessions auto-expirées • Routes protégées par rôle • Encryption des données',
             font_size=11, color=BODY_TEXT, font_name='Segoe UI', alignment=PP_ALIGN.CENTER)

slide_number(slide, 6, TOTAL_SLIDES)

# ═══════════════════════════════════════════════
# SLIDE 7 — KEY FEATURES
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
set_white_background(slide)
add_top_accent(slide, ACCENT_GREEN)

add_text_box(slide, Inches(0.7), Inches(0.6), Inches(11.3), Inches(0.5),
             'Fonctionnalités Clés', font_size=32, color=DARK_TEXT, bold=True, font_name='Segoe UI')

# Left column
features_left = [
    ('IA Intelligente', 'STATSMODELS & PROPHET génèrent projections'),
    ('Saisie Manuelle', 'Analyste ajuste les montants annuels'),
    ('Facteurs Macro', 'PIB, inflation intégrés aux modèles')
]

# Right column
features_right = [
    ('Dashboard Interactif', 'Graphiques historique + projections'),
    ('Consolidation', 'Fusion des projections multi-régiess'),
    ('Multi-rôles', 'Accès sécurisé selon profil utilisateur')
]

for i, (title, desc) in enumerate(features_left):
    top = Inches(1.5 + i * 1.3)
    add_circle(slide, Inches(0.85), top, Inches(0.35), [ACCENT_TEAL, ACCENT_BLUE, ACCENT_GREEN][i])
    add_text_box(slide, Inches(1.35), top - Inches(0.05), Inches(4.8), Inches(0.3),
                 title, font_size=12, color=DARK_TEXT, bold=True, font_name='Segoe UI')
    add_text_box(slide, Inches(1.35), top + Inches(0.28), Inches(4.8), Inches(0.6),
                 desc, font_size=10, color=BODY_TEXT, font_name='Segoe UI')

for i, (title, desc) in enumerate(features_right):
    top = Inches(1.5 + i * 1.3)
    add_circle(slide, Inches(6.55), top, Inches(0.35), [ACCENT_ORANGE, ACCENT_PURPLE, ACCENT_TEAL][i])
    add_text_box(slide, Inches(7.05), top - Inches(0.05), Inches(4.8), Inches(0.3),
                 title, font_size=12, color=DARK_TEXT, bold=True, font_name='Segoe UI')
    add_text_box(slide, Inches(7.05), top + Inches(0.28), Inches(4.8), Inches(0.6),
                 desc, font_size=10, color=BODY_TEXT, font_name='Segoe UI')

slide_number(slide, 7, TOTAL_SLIDES)

# ═══════════════════════════════════════════════
# SLIDE 8 — TECHNOLOGIES FRONTEND
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
set_white_background(slide)
add_top_accent(slide, ACCENT_BLUE)

add_text_box(slide, Inches(0.7), Inches(0.6), Inches(11.3), Inches(0.5),
             'Technologies Frontend', font_size=32, color=DARK_TEXT, bold=True, font_name='Segoe UI')

tech_items = [
    ('React 18', 'Librairie modernes pour interfaces par composants'),
    ('TypeScript', 'Détection erreurs à la compilation'),
    ('PrimeReact', 'Suite UI riche : DataTable, Chart, Dialog'),
    ('Chart.js', 'Graphiques interactifs (historique + projections)'),
    ('Axios', 'Client HTTP pour API REST'),
    ('React Router v6', 'Navigation sans rechargement')
]

for i, (tech, desc) in enumerate(tech_items):
    top = Inches(1.5 + (i % 3) * 1.4)
    left = Inches(0.75 + (i // 3) * 5.8)
    
    add_circle(slide, left, top, Inches(0.35), [ACCENT_TEAL, ACCENT_BLUE, ACCENT_GREEN, 
                                                 ACCENT_ORANGE, ACCENT_PURPLE, ACCENT_TEAL][i])
    
    add_text_box(slide, left + Inches(0.5), top - Inches(0.05), Inches(5), Inches(0.3),
                 tech, font_size=11, color=DARK_TEXT, bold=True, font_name='Segoe UI')
    
    add_text_box(slide, left + Inches(0.5), top + Inches(0.28), Inches(5), Inches(0.6),
                 desc, font_size=9, color=BODY_TEXT, font_name='Segoe UI')

slide_number(slide, 8, TOTAL_SLIDES)

# ═══════════════════════════════════════════════
# SLIDE 9 — TECHNOLOGIES BACKEND & IA
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
set_white_background(slide)
add_top_accent(slide, ACCENT_ORANGE)

add_text_box(slide, Inches(0.7), Inches(0.6), Inches(11.3), Inches(0.5),
             'Technologies Backend & Intelligence Artificielle', font_size=32, color=DARK_TEXT, bold=True, font_name='Segoe UI')

# Backend section
add_text_box(slide, Inches(0.7), Inches(1.3), Inches(5.3), Inches(0.3),
             'BACKEND', font_size=14, color=ACCENT_BLUE, bold=True, font_name='Segoe UI')

backend_items = [
    'Quarkus / Java 17 - Framework moderne',
    'MySQL 8 - Base données relationnel',
    'JWT Authentication - Tokens sécurisés'
]

add_multi_text(slide, Inches(0.75), Inches(1.7), Inches(5), Inches(2), backend_items, 
               font_size=11, color=BODY_TEXT, bullet=True)

# IA section
add_text_box(slide, Inches(6.35), Inches(1.3), Inches(5.3), Inches(0.3),
             'INTELLIGENCE ARTIFICIELLE', font_size=14, color=ACCENT_ORANGE, bold=True, font_name='Segoe UI')

ia_items = [
    'Python - Service API',
    'SARIMAX - Série temporelle classique',
    'Prophet (Meta) - Robuste & fiable'
]

add_multi_text(slide, Inches(6.4), Inches(1.7), Inches(5), Inches(2), ia_items, 
               font_size=11, color=BODY_TEXT, bullet=True)

# Data section
add_shape(slide, Inches(0.7), Inches(4.2), Inches(11.3), Inches(2.2),
          fill_color=SOFT_TEAL_BG, border_color=ACCENT_TEAL, border_width=2)

add_text_box(slide, Inches(1.0), Inches(4.4), Inches(10.7), Inches(0.3),
             '📦 DATA LAYER', font_size=13, color=ACCENT_TEAL, bold=True, font_name='Segoe UI')

add_text_box(slide, Inches(1.0), Inches(4.8), Inches(10.7), Inches(1.45),
             'Docker Container • MySQL 8: rubriques, cadrages, hypothèses, facteurs, valeurs historiques',
             font_size=11, color=BODY_TEXT, font_name='Segoe UI')

slide_number(slide, 9, TOTAL_SLIDES)

# ═══════════════════════════════════════════════
# SLIDE 10 — ACHIEVEMENTS & RESULTS
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
set_white_background(slide)
add_top_accent(slide, ACCENT_GREEN)

add_text_box(slide, Inches(0.7), Inches(0.6), Inches(11.3), Inches(0.5),
             'Réalisations', font_size=32, color=DARK_TEXT, bold=True, font_name='Segoe UI')

achievements = [
    ('✓', 'Application web full-stack fonctionnelle'),
    ('✓', 'Génération projections par IA'),
    ('✓', 'Intégration facteurs macroéconomiques'),
    ('✓', 'Workflow complet : génération → saisie → consolidation'),
    ('✓', 'Dashboard interactif avec indicateurs fiabilité'),
    ('✓', 'Gestion multi-rôles avec JWT'),
    ('✓', 'Interface moderne, responsive'),
]

for i, (check, achievement) in enumerate(achievements):
    top = Inches(1.4 + i * 0.7)
    add_circle(slide, Inches(0.8), top, Inches(0.35), ACCENT_GREEN)
    add_text_box(slide, Inches(0.8), top + Inches(0.08), Inches(0.35), Inches(0.35),
                 check, font_size=13, color=WHITE, bold=True, font_name='Segoe UI',
                 alignment=PP_ALIGN.CENTER)
    
    add_text_box(slide, Inches(1.3), top, Inches(10), Inches(0.35),
                 achievement, font_size=12, color=BODY_TEXT, font_name='Segoe UI')

slide_number(slide, 10, TOTAL_SLIDES)

# ═══════════════════════════════════════════════
# SLIDE 11 — CONCLUSION & FUTURE
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
set_white_background(slide)
add_top_accent(slide, ACCENT_PURPLE)

# Decorative circles
add_circle(slide, Inches(10.8), Inches(0.5), Inches(1.0), SOFT_PURPLE_BG)
add_circle(slide, Inches(0.2), Inches(6.5), Inches(1.2), SOFT_BLUE_BG)

add_text_box(slide, Inches(0.7), Inches(0.6), Inches(11.3), Inches(0.5),
             'Perspectives & Conclusion', font_size=32, color=DARK_TEXT, bold=True, font_name='Segoe UI')

# Future improvements
add_text_box(slide, Inches(0.7), Inches(1.4), Inches(5.3), Inches(0.3),
             '🚀 Perspectives d\'amélioration', font_size=13, color=ACCENT_PURPLE, bold=True, font_name='Segoe UI')

futures = [
    'Export PDF & Excel',
    'Notifications email',
    'AutoML adaptatif',
    'Déploiement cloud',
    'Comparaison multi-exercices',
    'Module audit',
    'App mobile'
]

add_multi_text(slide, Inches(0.75), Inches(1.8), Inches(5), Inches(4), futures, 
               font_size=10, color=BODY_TEXT, bullet=True)

# Key value proposition
add_shape(slide, Inches(6.35), Inches(1.4), Inches(5.3), Inches(4.4),
          fill_color=SOFT_GREEN_BG, border_color=ACCENT_GREEN, border_width=2)

add_text_box(slide, Inches(6.65), Inches(1.6), Inches(4.7), Inches(0.3),
             'Valeur Apportée', font_size=13, color=ACCENT_GREEN, bold=True, font_name='Segoe UI')

value_props = [
    ('📊', 'Précision', 'Modèles IA avancés'),
    ('⚡', 'Rapidité', 'Automation des calculs'),
    ('🔒', 'Sécurité', 'Accès multi-rôles'),
    ('📈', 'Scalabilité', 'Architecture cloud-ready'),
    ('👥', 'Collaboration', 'Workflow structuré'),
]

for i, (emoji, title, desc) in enumerate(value_props):
    top = Inches(2.1 + i * 0.7)
    add_text_box(slide, Inches(6.75), top, Inches(0.6), Inches(0.35),
                 emoji, font_size=13, alignment=PP_ALIGN.CENTER)
    add_text_box(slide, Inches(7.45), top, Inches(1.3), Inches(0.2),
                 title, font_size=11, color=DARK_TEXT, bold=True, font_name='Segoe UI')
    add_text_box(slide, Inches(7.45), top + Inches(0.22), Inches(1.3), Inches(0.35),
                 desc, font_size=9, color=BODY_TEXT, font_name='Segoe UI')

# Thank you
add_text_box(slide, Inches(0.7), Inches(6.5), Inches(11.3), Inches(0.4),
             'Merci pour votre attention', font_size=28, color=ACCENT_PURPLE, bold=True, 
             font_name='Segoe UI', alignment=PP_ALIGN.CENTER)

add_text_box(slide, Inches(0.7), Inches(6.95), Inches(11.3), Inches(0.25),
             'Des questions ?', font_size=14, color=BODY_TEXT, font_name='Segoe UI', alignment=PP_ALIGN.CENTER)

slide_number(slide, 11, TOTAL_SLIDES)

# ═══════════════════════════════════════════════
# Save presentation
# ═══════════════════════════════════════════════
output_path = r'C:\Users\hp\OneDrive\Stage DSIB\capfront\Projection_Recettes_Amelioree.pptx'
prs.save(output_path)
print(f'✓ Nouvelle présentation créée: {output_path}')
print(f'✓ {TOTAL_SLIDES} slides avec thème blanc élégant')
print(f'✓ Design moderne, friendly et professionnel')
