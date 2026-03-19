from pptx import Presentation

prs = Presentation(r'C:\Users\hp\OneDrive\Stage DSIB\capfront\Projection_Recettes_IA_v2.pptx')
print(f'Total slides: {len(prs.slides)}')
print(f'Slide dimensions: {prs.slide_width} x {prs.slide_height}')
print()

for i, slide in enumerate(prs.slides):
    shape_count = len(slide.shapes)
    has_image = any(s.shape_type == 13 for s in slide.shapes)
    # Get first text that looks like a title
    title = ''
    for s in slide.shapes:
        if hasattr(s, 'text') and s.text.strip():
            txt = s.text.strip()
            if len(txt) < 80 and not txt.startswith('•'):
                title = txt
                break
    img_mark = ' [has images]' if has_image else ''
    print(f'Slide {i+1}: {shape_count} shapes{img_mark} - "{title}"')
