---
name: Color matching algorithm — COLOURIA 2.0
description: Why CIE Lab Delta-E must be used for nearest-color matching; RGB and redmean both cause grey false-positives. Also covers the NAMED array structure.
---

## Rule
Always use CIE Lab (D65) + Delta-E CIE76 for `nearest()` in `artifacts/colouria2/index.html`. Never revert to RGB Euclidean or "redmean" weighted RGB.

**Why:** Grey sits at Lab (53, 0, 0). In RGB space many mid-luminance saturated colours (blues ~106,90,205; purples; olive) are geometrically closer to grey than to their correct hue neighbour. Lab separates lightness (L) from chroma (a, b), so a saturated colour cannot collapse onto the achromatic axis.

**How to apply:** Keep `rgb2lab()` (D65, sRGB linearisation) and `NAMED_LAB` pre-computation above `nearest()`. NAMED_LAB is computed once at script init from NAMED array. Any new entry added to NAMED is automatically included because NAMED_LAB = NAMED.map(...).

## NAMED array structure (as of last update)
The NAMED array is built by an IIFE using a compact `[nameBM, nameEN, r, g, b]` tuple format (~130 CSS/X11 colours). Do NOT hand-write individual objects — add tuples to the `data` array inside the IIFE.

Helper functions `autocat(r,g,b)`, `automix(cat)`, `automixEn(cat)` are declared before NAMED as function declarations (hoisted). They auto-compute `cat`, `mix`, `mixEn` for every colour.

### autocat logic
- d = max(r,g,b) - min(r,g,b) < 30 → "Neutral" (very desaturated)
- hue < 100° or hue >= 310° → "Hangat" (warm: reds, oranges, yellows, magentas, hot pinks)
- hue 100°–309° → "Sejuk" (cool: greens, cyans, blues, purples, violets)

## Coverage (130 colours)
Reds, Pinks/Magentas, Oranges, Yellows, Yellow-Greens (incl. Chartreuse), Greens (incl. Mint, Spring Green), Cyans/Teals (incl. Turquoise, Teal, Aquamarine), Blues (incl. Periwinkle, Slate Blue, Cornflower, Steel, Dodger, Royal, Navy, Midnight), Purples/Violets (incl. Violet, Orchid, Medium Purple, Blue Violet, Rebecca Purple, Plum, Thistle, Lavender), Browns (incl. Sienna, Chocolate, Tan, Sandy Brown, Bisque, Beige, Linen), Neutrals (incl. Grey, Silver, Gainsboro, Dim Grey, Snow, Ivory, Off White, Seashell, Azure).
