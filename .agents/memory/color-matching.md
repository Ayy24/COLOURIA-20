---
name: Color matching algorithm — COLOURIA 2.0
description: Why CIE Lab Delta-E must be used for nearest-color matching; RGB and redmean both cause grey false-positives
---

## Rule
Always use CIE Lab (D65) + Delta-E CIE76 for `nearest()` in `artifacts/colouria2/index.html`. Never revert to RGB Euclidean or "redmean" weighted RGB.

**Why:** Grey sits at Lab (53, 0, 0). In RGB space many mid-luminance saturated colours (blues ~106,90,205; purples; olive) are geometrically closer to grey than to their correct hue neighbour. Lab separates lightness (L) from chroma (a, b), so a saturated colour cannot collapse onto the achromatic axis.

**Concrete example:** Medium Slate Blue (106,90,205)
- Redmean distance to grey = 89 → wrong pick
- Redmean distance to Biru = 94
- Lab Δ-E to grey = 68
- Lab Δ-E to Biru = 32 → correct pick ✓

**How to apply:** Keep `rgb2lab()` (D65, sRGB linearisation) and `NAMED_LAB` pre-computation above `nearest()`. NAMED_LAB is computed once at script init from NAMED array. Any new entry added to NAMED is automatically included because NAMED_LAB = NAMED.map(...).

## NAMED array size
As of this fix: 37 colours (29 original + 8 gap-fillers: Biru Bunga/Cornflower, Biru Keluli/Steel Blue, Merah Marun/Crimson, Maroon, Hijau Zaitun/Olive, Tan, Ungu Sederhana/Medium Purple, Merah Ros/Rose).
