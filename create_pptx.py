from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
import os

# ── Color Palette (White/Clean Theme) ──
WHITE       = RGBColor(0xFF, 0xFF, 0xFF)
OFF_WHITE   = RGBColor(0xF8, 0xF9, 0xFA)
LIGHT_GRAY  = RGBColor(0xE9, 0xEC, 0xEF)
MED_GRAY    = RGBColor(0xAD, 0xB5, 0xBD)
DARK_TEXT    = RGBColor(0x21, 0x25, 0x29)
BODY_TEXT    = RGBColor(0x49, 0x50, 0x57)
ACCENT_TEAL = RGBColor(0x00, 0x96, 0x88)  # Teal accent
ACCENT_BLUE = RGBColor(0x1E, 0x88, 0xE5)  # Blue accent
ACCENT_AMBER= RGBColor(0xFF, 0xA0, 0x00)  # Amber accent
ACCENT_PURPLE=RGBColor(0x7B, 0x1F, 0xA2)  # Purple accent
ACCENT_GREEN= RGBColor(0x2E, 0x7D, 0x32)  # Green accent
ACCENT_RED  = RGBColor(0xE5, 0x39, 0x35)  # Red accent
SOFT_TEAL_BG= RGBColor(0xE0, 0xF2, 0xF1)
SOFT_BLUE_BG= RGBColor(0xE3, 0xF2, 0xFD)
SOFT_AMBER_BG=RGBColor(0xFF, 0xF8, 0xE1)
SOFT_PURPLE_BG=RGBColor(0xF3, 0xE5, 0xF5)
SOFT_GREEN_BG =RGBColor(0xE8, 0xF5, 0xE9)

prs = Presentation()
prs.slide_width  = Emu(12192000)   # 16:9
prs.slide_height = Emu(6858000)

IMG_DIR = r'C:\Users\hp\OneDrive\Stage DSIB\capfront\extracted_images'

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
    # Round corners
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

def add_text_box(slide, left, top, width, height, text, font_size=14, color=BODY_TEXT, bold=False, alignment=PP_ALIGN.LEFT, font_name='Calibri'):
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(font_size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = font_name
    p.alignment = alignment
    return txBox

def add_multi_text(slide, left, top, width, height, lines, font_size=13, color=BODY_TEXT, line_spacing=1.5, bullet=False):
    """Add multiple lines of text."""
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    for i, line in enumerate(lines):
        if i == 0:
            p = tf.paragraphs[0]
        else:
            p = tf.add_paragraph()
        prefix = "•  " if bullet else ""
        p.text = prefix + line
        p.font.size = Pt(font_size)
        p.font.color.rgb = color
        p.font.name = 'Calibri'
        p.space_after = Pt(6)
    return txBox

def slide_number_indicator(slide, num, total=13):
    add_text_box(slide, Inches(11.2), Inches(7.1), Inches(1), Inches(0.3),
                 f'{num} / {total}', font_size=9, color=MED_GRAY, alignment=PP_ALIGN.RIGHT)

def add_accent_bar(slide, color=ACCENT_TEAL):
    """Add a thin colored accent bar at the top."""
    add_rect(slide, Emu(0), Emu(0), prs.slide_width, Pt(5), color)

def add_section_title(slide, title, subtitle=None, accent_color=ACCENT_TEAL):
    add_accent_bar(slide, accent_color)
    # Thin accent line left of title
    add_rect(slide, Inches(0.7), Inches(0.6), Pt(4), Inches(0.45), accent_color)
    add_text_box(slide, Inches(0.95), Inches(0.55), Inches(9), Inches(0.55),
                 title, font_size=26, color=DARK_TEXT, bold=True, font_name='Calibri Light')
    if subtitle:
        add_text_box(slide, Inches(0.95), Inches(1.05), Inches(9), Inches(0.35),
                     subtitle, font_size=13, color=MED_GRAY, font_name='Calibri')

def add_card(slide, left, top, width, height, icon_text, title, body_lines,
             accent_color=ACCENT_TEAL, bg_color=None):
    """Add a styled card with icon circle, title and bullet points."""
    card_bg = bg_color or OFF_WHITE
    card = add_shape(slide, left, top, width, height, fill_color=card_bg, border_color=LIGHT_GRAY, border_width=1)
    
    # Icon circle
    circle = add_circle(slide, left + Inches(0.3), top + Inches(0.25), Inches(0.5), accent_color)
    # Icon letter
    add_text_box(slide, left + Inches(0.3), top + Inches(0.3), Inches(0.5), Inches(0.4),
                 icon_text, font_size=16, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)
    # Title
    add_text_box(slide, left + Inches(0.95), top + Inches(0.25), width - Inches(1.2), Inches(0.4),
                 title, font_size=15, color=DARK_TEXT, bold=True)
    # Body
    if body_lines:
        add_multi_text(slide, left + Inches(0.3), top + Inches(0.8), width - Inches(0.6),
                       height - Inches(1.0), body_lines, font_size=11, bullet=True)


# ═══════════════════════════════════════════════
# SLIDE 1 — TITLE
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank
# White background is default

# Top accent bar (gradient look with two bars)
add_rect(slide, Emu(0), Emu(0), prs.slide_width, Pt(6), ACCENT_TEAL)

# Main title area
add_text_box(slide, Inches(1.0), Inches(1.2), Inches(10), Inches(0.5),
             'PROJECTION DES RECETTES BUDGÉTAIRES', font_size=14, color=ACCENT_TEAL, bold=True,
             alignment=PP_ALIGN.CENTER, font_name='Calibri')

add_text_box(slide, Inches(1.0), Inches(1.7), Inches(10), Inches(1.0),
             "à l'aide de l'Intelligence Artificielle", font_size=36, color=DARK_TEXT, bold=True,
             alignment=PP_ALIGN.CENTER, font_name='Calibri Light')

# Decorative line
add_rect(slide, Inches(4.5), Inches(2.8), Inches(3), Pt(3), ACCENT_TEAL)

# Author
add_text_box(slide, Inches(1.0), Inches(3.2), Inches(10), Inches(0.4),
             'TRAORÉ CHEICK OUMAR', font_size=18, color=DARK_TEXT, bold=True,
             alignment=PP_ALIGN.CENTER, font_name='Calibri')

add_text_box(slide, Inches(1.0), Inches(3.65), Inches(10), Inches(0.35),
             'DSIB — 2026', font_size=13, color=MED_GRAY,
             alignment=PP_ALIGN.CENTER, font_name='Calibri')

# Four feature pills at bottom
pill_data = [
    ('🤖', 'Intelligence Artificielle', 'STATSMODELS & PROPHET', ACCENT_TEAL, SOFT_TEAL_BG),
    ('💰', 'Recettes Budgétaires', 'Gestion multi-années', ACCENT_BLUE, SOFT_BLUE_BG),
    ('📊', 'Consolidation', 'Vue nationale unifiée', ACCENT_AMBER, SOFT_AMBER_BG),
    ('🔐', 'Multi-rôles', 'Admin · Analyste · Agent', ACCENT_PURPLE, SOFT_PURPLE_BG),
]

pill_w = Inches(2.55)
pill_h = Inches(1.1)
start_x = Inches(0.6)
gap = Inches(0.2)

for idx, (icon, title, sub, accent, bg) in enumerate(pill_data):
    x = start_x + idx * (pill_w + gap)
    y = Inches(4.8)
    card = add_shape(slide, x, y, pill_w, pill_h, fill_color=bg, border_color=accent, border_width=1.5)
    add_text_box(slide, x + Inches(0.15), y + Inches(0.15), pill_w - Inches(0.3), Inches(0.35),
                 title, font_size=13, color=DARK_TEXT, bold=True, alignment=PP_ALIGN.CENTER)
    add_text_box(slide, x + Inches(0.15), y + Inches(0.55), pill_w - Inches(0.3), Inches(0.3),
                 sub, font_size=10, color=BODY_TEXT, alignment=PP_ALIGN.CENTER)

# Logo if available
logo_path = os.path.join(IMG_DIR, 'slide_1_Picture_4.jpg')
if os.path.exists(logo_path):
    slide.shapes.add_picture(logo_path, Inches(4.6), Inches(6.2), height=Inches(0.6))

slide_number_indicator(slide, 1)


# ═══════════════════════════════════════════════
# SLIDE 2 — CONTEXTE & PROBLÉMATIQUE
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_section_title(slide, 'Contexte & Problématique', 'Enjeux de la gestion des finances publiques')

# Left card — Context
add_card(slide, Inches(0.5), Inches(1.7), Inches(5.3), Inches(4.8),
         'C', 'Le Contexte', [
             'La projection des recettes budgétaires est un enjeu majeur des finances publiques',
             'Elle conditionne la capacité de l\'État à anticiper ses ressources',
             'La DGBF et la DPSB coordonnent cette activité avec les régies financières',
             'Le cadrage macroéconomique fournit le cadre général',
         ], accent_color=ACCENT_BLUE, bg_color=SOFT_BLUE_BG)

# Right card — Problem
add_card(slide, Inches(6.2), Inches(1.7), Inches(5.3), Inches(4.8),
         'P', 'La Problématique', [
             'Processus actuel essentiellement manuel et peu structuré',
             'Analyse basée sur les performances passées des régies',
             'Manque de formalisation des hypothèses de projection',
             'Besoin d\'intégrer des facteurs exogènes (PIB, inflation...)',
         ], accent_color=ACCENT_RED, bg_color=RGBColor(0xFC, 0xE4, 0xEC))

slide_number_indicator(slide, 2)


# ═══════════════════════════════════════════════
# SLIDE 3 — SOLUTION PROPOSÉE
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_section_title(slide, 'La Solution Proposée', 'Optimisation du modèle et automatisation par l\'IA', ACCENT_GREEN)

# Three solution pillars
pillars = [
    ('1', 'Structuration', [
        'Détailler les ressources budgétaires de manière plus fine',
        'Identifier clairement chaque ressource et son montant'
    ], ACCENT_TEAL, SOFT_TEAL_BG),
    ('2', 'Formalisation', [
        'Entité dédiée aux hypothèses de projection',
        'Base explicite pour l\'élaboration des projections'
    ], ACCENT_BLUE, SOFT_BLUE_BG),
    ('3', 'Dimension Dynamique', [
        'Entités relatives aux facteurs et leurs valeurs',
        'Modèles IA pour projections automatisées'
    ], ACCENT_PURPLE, SOFT_PURPLE_BG),
]

card_w = Inches(3.5)
for idx, (num, title, lines, color, bg) in enumerate(pillars):
    x = Inches(0.5) + idx * (card_w + Inches(0.25))
    add_card(slide, x, Inches(2.0), card_w, Inches(2.8), num, title, lines,
             accent_color=color, bg_color=bg)

# Bottom summary box
summary_box = add_shape(slide, Inches(0.5), Inches(5.2), Inches(11.0), Inches(1.2),
                        fill_color=OFF_WHITE, border_color=ACCENT_GREEN, border_width=1.5)
add_text_box(slide, Inches(0.8), Inches(5.35), Inches(10.5), Inches(0.3),
             '🎯  Objectif Global', font_size=14, color=ACCENT_GREEN, bold=True)
add_text_box(slide, Inches(0.8), Inches(5.7), Inches(10.5), Inches(0.5),
             'Améliorer la cohérence globale, réduire les ambiguïtés et assurer une meilleure structuration des informations relatives aux ressources budgétaires.',
             font_size=12, color=BODY_TEXT)

slide_number_indicator(slide, 3)


# ═══════════════════════════════════════════════
# SLIDE 4 — APPLICATION & FONCTIONNALITÉS
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_section_title(slide, 'Application & Fonctionnalités', 'Une application web full-stack automatisant la projection')

features = [
    ('🤖', 'Génération IA', 'STATSMODELS & PROPHET génèrent les projections à partir de l\'historique', ACCENT_TEAL, SOFT_TEAL_BG),
    ('✏️', 'Saisie Manuelle', 'L\'analyste corrige ou complète les montants projetés année par année', ACCENT_BLUE, SOFT_BLUE_BG),
    ('📈', 'Facteurs Exogènes', 'Croissance du PIB, inflation intégrés dans les modèles', ACCENT_AMBER, SOFT_AMBER_BG),
    ('🔗', 'Consolidation', 'Fusion des projections de toutes les Régies en un rapport national', ACCENT_PURPLE, SOFT_PURPLE_BG),
    ('📊', 'Dashboard', 'Graphiques interactifs : historique + projections avec score de fiabilité', ACCENT_GREEN, SOFT_GREEN_BG),
    ('🔐', 'Sécurité', 'Authentification JWT, chaque rôle accède à ses fonctionnalités', ACCENT_RED, RGBColor(0xFC, 0xE4, 0xEC)),
]

for idx, (icon, title, desc, color, bg) in enumerate(features):
    col = idx % 3
    row = idx // 3
    x = Inches(0.5) + col * Inches(3.7)
    y = Inches(1.8) + row * Inches(2.3)
    
    card = add_shape(slide, x, y, Inches(3.45), Inches(2.0), fill_color=bg, border_color=color, border_width=1)
    # Icon circle
    circle = add_circle(slide, x + Inches(0.2), y + Inches(0.2), Inches(0.45), color)
    add_text_box(slide, x + Inches(0.2), y + Inches(0.25), Inches(0.45), Inches(0.35),
                 icon, font_size=14, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)
    add_text_box(slide, x + Inches(0.8), y + Inches(0.2), Inches(2.4), Inches(0.35),
                 title, font_size=14, color=DARK_TEXT, bold=True)
    add_text_box(slide, x + Inches(0.25), y + Inches(0.85), Inches(2.95), Inches(1.0),
                 desc, font_size=11, color=BODY_TEXT)

slide_number_indicator(slide, 4)


# ═══════════════════════════════════════════════
# SLIDE 5 — ARCHITECTURE TECHNIQUE
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_section_title(slide, 'Architecture Technique', 'Stack technologique du système', ACCENT_BLUE)

layers = [
    ('FRONTEND', 'React + TypeScript\nPrimeReact + Chart.js', 'Interface utilisateur web responsive', ACCENT_BLUE, SOFT_BLUE_BG),
    ('BACKEND', 'Quarkus / Java 17\nREST API', 'Logique métier, sécurité, persistance', ACCENT_TEAL, SOFT_TEAL_BG),
    ('DATA', 'Docker + MySQL 9\nBase de données', 'Stockage centralisé des données', ACCENT_AMBER, SOFT_AMBER_BG),
    ('IA', 'Python: SARIMAX\n& Prophet', 'Modèles de série temporelle', ACCENT_PURPLE, SOFT_PURPLE_BG),
]

layer_w = Inches(2.5)
layer_h = Inches(3.8)
start_x = Inches(0.5)
gap = Inches(0.25)

for idx, (label, tech, desc, color, bg) in enumerate(layers):
    x = start_x + idx * (layer_w + gap)
    y = Inches(1.8)
    
    card = add_shape(slide, x, y, layer_w, layer_h, fill_color=bg, border_color=color, border_width=2)
    
    # Label badge at top
    badge = add_rect(slide, x + Inches(0.3), y + Inches(0.25), Inches(1.9), Inches(0.4), color)
    add_text_box(slide, x + Inches(0.3), y + Inches(0.27), Inches(1.9), Inches(0.35),
                 label, font_size=13, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)
    
    # Tech stack
    add_text_box(slide, x + Inches(0.2), y + Inches(1.0), layer_w - Inches(0.4), Inches(0.8),
                 tech, font_size=13, color=DARK_TEXT, bold=True, alignment=PP_ALIGN.CENTER)
    
    # Separator
    add_rect(slide, x + Inches(0.5), y + Inches(2.0), layer_w - Inches(1.0), Pt(1.5), LIGHT_GRAY)
    
    # Description
    add_text_box(slide, x + Inches(0.2), y + Inches(2.3), layer_w - Inches(0.4), Inches(1.0),
                 desc, font_size=11, color=BODY_TEXT, alignment=PP_ALIGN.CENTER)

# Arrow indicators between layers
for idx in range(3):
    x = start_x + (idx + 1) * (layer_w + gap) - Inches(0.2)
    add_text_box(slide, x, Inches(3.5), Inches(0.3), Inches(0.3),
                 '⟷', font_size=16, color=MED_GRAY, alignment=PP_ALIGN.CENTER)

slide_number_indicator(slide, 5)


# ═══════════════════════════════════════════════
# SLIDE 6 — TECHNOLOGIES FRONTEND
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_section_title(slide, 'Technologies Frontend', 'Outils modernes pour une interface riche', ACCENT_BLUE)

frontend_techs = [
    ('R', 'React 18', 'Bibliothèque de Meta pour interfaces par composants réutilisables', ACCENT_BLUE),
    ('T', 'TypeScript', 'Détection d\'erreurs à la compilation, code plus robuste', ACCENT_TEAL),
    ('P', 'PrimeReact', 'Composants UI riches : DataTable, Chart, Dialog, Dropdown', ACCENT_AMBER),
    ('C', 'Chart.js', 'Graphiques interactifs : historique (bleu) et projections (orange)', ACCENT_GREEN),
    ('A', 'Axios', 'Client HTTP avec headers JWT automatiques', ACCENT_PURPLE),
    ('N', 'React Router v6', 'Navigation SPA avec protection des routes par rôle', ACCENT_RED),
]

for idx, (icon, title, desc, color) in enumerate(frontend_techs):
    col = idx % 2
    row = idx // 2
    x = Inches(0.5) + col * Inches(5.75)
    y = Inches(1.8) + row * Inches(1.5)
    
    # Icon circle
    add_circle(slide, x, y + Inches(0.1), Inches(0.45), color)
    add_text_box(slide, x, y + Inches(0.15), Inches(0.45), Inches(0.35),
                 icon, font_size=14, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)
    # Title
    add_text_box(slide, x + Inches(0.6), y + Inches(0.05), Inches(4.5), Inches(0.35),
                 title, font_size=14, color=DARK_TEXT, bold=True)
    # Desc
    add_text_box(slide, x + Inches(0.6), y + Inches(0.45), Inches(4.8), Inches(0.6),
                 desc, font_size=11, color=BODY_TEXT)
    # Separator
    if row < 2:
        add_rect(slide, x + Inches(0.6), y + Inches(1.2), Inches(4.5), Pt(0.75), LIGHT_GRAY)

slide_number_indicator(slide, 6)


# ═══════════════════════════════════════════════
# SLIDE 7 — TECHNOLOGIES BACKEND & IA
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_section_title(slide, 'Technologies Backend & IA', 'Infrastructure serveur et intelligence artificielle', ACCENT_TEAL)

# Left side — Backend
add_rect(slide, Inches(0.5), Inches(1.8), Inches(5.2), Inches(0.4), ACCENT_TEAL)
add_text_box(slide, Inches(0.5), Inches(1.82), Inches(5.2), Inches(0.35),
             '⚙️  BACKEND', font_size=13, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

backend_items = [
    ('Q', 'Quarkus / Java 17', 'Framework Java moderne, microservices, API REST port 8082', ACCENT_TEAL),
    ('M', 'MySQL 8', 'Stocke rubriques, cadrages, hypothèses, facteurs et recettes', ACCENT_BLUE),
    ('J', 'JWT Auth', 'Tokens sécurisés, vérification serveur, sessions auto-expirées', ACCENT_AMBER),
]

for idx, (icon, title, desc, color) in enumerate(backend_items):
    y = Inches(2.5) + idx * Inches(1.3)
    add_circle(slide, Inches(0.7), y, Inches(0.4), color)
    add_text_box(slide, Inches(0.7), y + Inches(0.05), Inches(0.4), Inches(0.3),
                 icon, font_size=12, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)
    add_text_box(slide, Inches(1.3), y - Inches(0.05), Inches(4.0), Inches(0.3),
                 title, font_size=13, color=DARK_TEXT, bold=True)
    add_text_box(slide, Inches(1.3), y + Inches(0.3), Inches(4.2), Inches(0.5),
                 desc, font_size=10.5, color=BODY_TEXT)

# Right side — IA
add_rect(slide, Inches(6.3), Inches(1.8), Inches(5.2), Inches(0.4), ACCENT_PURPLE)
add_text_box(slide, Inches(6.3), Inches(1.82), Inches(5.2), Inches(0.35),
             '🧠  INTELLIGENCE ARTIFICIELLE', font_size=13, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

ia_items = [
    ('P', 'Python', 'Service IA via API REST, reçoit l\'historique, retourne les projections', ACCENT_PURPLE),
    ('S', 'SARIMAX', 'Série temporelle classique : tendance, saisonnalité, facteurs exogènes', ACCENT_TEAL),
    ('F', 'Prophet (Meta)', 'Robuste face aux données manquantes, idéal pour horizons 5-10 ans', ACCENT_BLUE),
]

for idx, (icon, title, desc, color) in enumerate(ia_items):
    y = Inches(2.5) + idx * Inches(1.3)
    add_circle(slide, Inches(6.5), y, Inches(0.4), color)
    add_text_box(slide, Inches(6.5), y + Inches(0.05), Inches(0.4), Inches(0.3),
                 icon, font_size=12, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)
    add_text_box(slide, Inches(7.1), y - Inches(0.05), Inches(4.0), Inches(0.3),
                 title, font_size=13, color=DARK_TEXT, bold=True)
    add_text_box(slide, Inches(7.1), y + Inches(0.3), Inches(4.2), Inches(0.5),
                 desc, font_size=10.5, color=BODY_TEXT)

slide_number_indicator(slide, 7)


# ═══════════════════════════════════════════════
# SLIDE 8 — WORKFLOW
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_section_title(slide, 'Workflow', 'Processus de bout en bout', ACCENT_AMBER)

steps = [
    ('1', 'Chargement\nHistorique', 'Données importées\ndans MySQL', ACCENT_BLUE),
    ('2', 'Configuration\nFacteurs', 'Admin définit les\nfacteurs futurs', ACCENT_TEAL),
    ('3', 'Génération\nIA', 'Modèle IA lancé\npar l\'analyste', ACCENT_PURPLE),
    ('4', 'Saisie &\nValidation', 'Ajustement manuel\ndes montants', ACCENT_AMBER),
    ('5', 'Consolidation\nNationale', 'Fusion des données\nde toutes les Régies', ACCENT_GREEN),
    ('6', 'Dashboard &\nRapport', 'Graphiques et\nprojections consolidés', ACCENT_RED),
]

step_w = Inches(1.6)
step_h = Inches(3.2)
start_x = Inches(0.4)
gap = Inches(0.35)

for idx, (num, title, desc, color) in enumerate(steps):
    x = start_x + idx * (step_w + gap)
    y = Inches(2.0)
    
    # Vertical card
    card = add_shape(slide, x, y, step_w, step_h, fill_color=OFF_WHITE, border_color=color, border_width=2)
    
    # Number circle
    circle_size = Inches(0.55)
    cx = x + (step_w - circle_size) / 2
    add_circle(slide, cx, y + Inches(0.25), circle_size, color)
    add_text_box(slide, cx, y + Inches(0.3), circle_size, Inches(0.4),
                 num, font_size=18, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)
    
    # Title
    add_text_box(slide, x + Inches(0.1), y + Inches(1.0), step_w - Inches(0.2), Inches(0.7),
                 title, font_size=12, color=DARK_TEXT, bold=True, alignment=PP_ALIGN.CENTER)
    
    # Description
    add_text_box(slide, x + Inches(0.1), y + Inches(1.9), step_w - Inches(0.2), Inches(0.9),
                 desc, font_size=10, color=BODY_TEXT, alignment=PP_ALIGN.CENTER)

# Arrows between steps
for idx in range(5):
    x = start_x + (idx + 1) * (step_w + gap) - Inches(0.25)
    add_text_box(slide, x, Inches(3.3), Inches(0.3), Inches(0.4),
                 '→', font_size=20, color=MED_GRAY, alignment=PP_ALIGN.CENTER)

slide_number_indicator(slide, 8)


# ═══════════════════════════════════════════════
# SLIDE 9 — RÔLES UTILISATEURS
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_section_title(slide, 'Rôles Utilisateurs & Sécurité', 'Trois profils avec permissions distinctes', ACCENT_PURPLE)

roles = [
    ('👤', 'ADMINISTRATEUR', [
        '✅ Gestion des utilisateurs',
        '✅ Configuration des rubriques et cadrages',
    ], ACCENT_BLUE, SOFT_BLUE_BG),
    ('📊', 'ANALYSTE DE RÉGIE', [
        '✅ Génération des projections IA',
        '✅ Saisie manuelle des montants',
        '✅ Consultation du détail rubrique',
        '❌ Ne peut PAS consolider',
        '❌ Restreint à sa propre Régie',
    ], ACCENT_TEAL, SOFT_TEAL_BG),
    ('🏛️', 'AGENT CENTRAL', [
        '✅ Valide les projections des Régies',
        '✅ Lance la consolidation nationale',
        '✅ Accès au Dashboard global',
        '✅ Approuve et verrouille les données',
        '❌ Ne génère pas lui-même',
    ], ACCENT_PURPLE, SOFT_PURPLE_BG),
]

role_w = Inches(3.5)
for idx, (icon, title, perms, color, bg) in enumerate(roles):
    x = Inches(0.5) + idx * (role_w + Inches(0.25))
    y = Inches(1.8)
    
    card = add_shape(slide, x, y, role_w, Inches(4.2), fill_color=bg, border_color=color, border_width=2)
    
    # Role badge
    badge = add_rect(slide, x + Inches(0.3), y + Inches(0.2), role_w - Inches(0.6), Inches(0.45), color)
    add_text_box(slide, x + Inches(0.3), y + Inches(0.22), role_w - Inches(0.6), Inches(0.4),
                 title, font_size=13, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)
    
    # Permissions
    add_multi_text(slide, x + Inches(0.25), y + Inches(0.9), role_w - Inches(0.5), Inches(3.0),
                   perms, font_size=11, color=BODY_TEXT)

# Security footer
security_box = add_shape(slide, Inches(0.5), Inches(6.2), Inches(11.0), Inches(0.5),
                         fill_color=OFF_WHITE, border_color=ACCENT_PURPLE, border_width=1)
add_text_box(slide, Inches(0.8), Inches(6.25), Inches(10.4), Inches(0.4),
             '🔒  Sessions auto-expirées  •  Routes protégées par rôle  •  Authentification JWT',
             font_size=12, color=ACCENT_PURPLE, bold=True, alignment=PP_ALIGN.CENTER)

slide_number_indicator(slide, 9)


# ═══════════════════════════════════════════════
# SLIDES 10-12 — UI SCREENSHOTS (3 slides, 2-3 images each)
# ═══════════════════════════════════════════════
screenshot_files = [
    'slide_10_Image_8.png', 'slide_11_Image_6.png', 'slide_12_Image_23.png',
    'slide_13_Image_6.png', 'slide_14_Image_6.png', 'slide_15_Image_7.png',
    'slide_16_Image_6.png'
]

# Group screenshots
screenshot_groups = [
    (screenshot_files[0:2], 'Aperçu de l\'Interface — Dashboard & Projections'),
    (screenshot_files[2:4], 'Aperçu de l\'Interface — Détails & Consolidation'),
    (screenshot_files[4:], 'Aperçu de l\'Interface — Gestion & Administration'),
]

slide_num = 10
for group_files, group_title in screenshot_groups:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_section_title(slide, group_title, None, ACCENT_TEAL)
    
    n = len(group_files)
    if n == 1:
        img_path = os.path.join(IMG_DIR, group_files[0])
        if os.path.exists(img_path):
            slide.shapes.add_picture(img_path, Inches(0.5), Inches(1.6), width=Inches(11.0))
    elif n == 2:
        for i, f in enumerate(group_files):
            img_path = os.path.join(IMG_DIR, f)
            if os.path.exists(img_path):
                x = Inches(0.3) + i * Inches(5.85)
                slide.shapes.add_picture(img_path, x, Inches(1.6), width=Inches(5.55), height=Inches(4.8))
    else:  # 3
        for i, f in enumerate(group_files):
            img_path = os.path.join(IMG_DIR, f)
            if os.path.exists(img_path):
                x = Inches(0.2) + i * Inches(3.9)
                slide.shapes.add_picture(img_path, x, Inches(1.6), width=Inches(3.7), height=Inches(4.8))
    
    slide_number_indicator(slide, slide_num)
    slide_num += 1


# ═══════════════════════════════════════════════
# SLIDE 13 — CONCLUSION & PERSPECTIVES
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_section_title(slide, 'Conclusion & Perspectives', None, ACCENT_TEAL)

# Left — Réalisations
add_rect(slide, Inches(0.5), Inches(1.7), Inches(5.3), Inches(0.45), ACCENT_GREEN)
add_text_box(slide, Inches(0.5), Inches(1.72), Inches(5.3), Inches(0.4),
             '✅  Réalisations', font_size=14, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

realisations = [
    'Application web full-stack fonctionnelle',
    'Projections IA (STATSMODELS, PROPHET)',
    'Facteurs exogènes intégrés aux modèles',
    'Workflow complet : génération → saisie → consolidation',
    'Dashboard interactif avec score de fiabilité',
    'Gestion multi-rôles avec JWT',
    'Interface moderne et responsive',
]
add_multi_text(slide, Inches(0.7), Inches(2.35), Inches(4.9), Inches(3.5),
               realisations, font_size=11.5, bullet=True, color=BODY_TEXT)

# Right — Perspectives
add_rect(slide, Inches(6.2), Inches(1.7), Inches(5.3), Inches(0.45), ACCENT_AMBER)
add_text_box(slide, Inches(6.2), Inches(1.72), Inches(5.3), Inches(0.4),
             '🚀  Perspectives d\'amélioration', font_size=14, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

perspectives = [
    'Export PDF & Excel des rapports',
    'Notifications email lors de la consolidation',
    'Modèles IA auto-adaptatifs (AutoML)',
    'Déploiement cloud : Docker & Kubernetes',
    'Comparaison multi-exercices budgétaires',
    'Module d\'audit et traçabilité',
    'Application mobile consultation rapide',
]
add_multi_text(slide, Inches(6.4), Inches(2.35), Inches(4.9), Inches(3.5),
               perspectives, font_size=11.5, bullet=True, color=BODY_TEXT)

# Thank you footer
add_rect(slide, Inches(2.5), Inches(6.0), Inches(7.0), Inches(0.6), ACCENT_TEAL)
add_text_box(slide, Inches(2.5), Inches(6.05), Inches(7.0), Inches(0.5),
             'Merci pour votre attention', font_size=22, color=WHITE, bold=True,
             alignment=PP_ALIGN.CENTER, font_name='Calibri Light')

slide_number_indicator(slide, 13)


# ═══════════════════════════════════════════════
# SAVE
# ═══════════════════════════════════════════════
output_path = r'C:\Users\hp\OneDrive\Stage DSIB\capfront\Projection_Recettes_IA_v2.pptx'
prs.save(output_path)
print(f'Saved: {output_path}')
print(f'Total slides: {len(prs.slides)}')
