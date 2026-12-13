# Extraction and masking results (seed 202, 24 synthetic reports)

## Accuracy per test value
A value counts as correct only if value, unit and both range limits all match.

| Reader | Input | Correct | Missed | Wrong, flagged | Wrong, silent | Invented | Per report |
|---|---|---|---|---|---|---|---|
| PDF text | pdf | 100.0% | 0.0% | 0.0% | **0.0%** | 0 | 0.2s |
| Tesseract | scan | 94.8% | 1.0% | 4.2% | **0.0%** | 0 | 1.2s |
| Tesseract | photo | 87.2% | 3.1% | 9.7% | **0.0%** | 0 | 1.4s |
| RapidOCR | scan | 86.8% | 0.7% | 11.5% | **1.0%** | 0 | 3.3s |
| RapidOCR | photo | 82.3% | 2.4% | 14.9% | **0.3%** | 0 | 2.5s |

## Two readers cross-checked (Tesseract, verified by RapidOCR)
| Input | Rule | Correct | Wrong, silent | Values the user must check |
|---|---|---|---|---|
| scan | strict | 95.5% | **0 of 288** | 17.0% |
| scan | lenient | 95.5% | **0 of 288** | 6.6% |
| photo | strict | 89.2% | **0 of 288** | 28.1% |
| photo | lenient | 89.2% | **0 of 288** | 16.0% |

## Personal details that survived masking
| Reader | Input | Method | Reports with a leak | What leaked (count) |
|---|---|---|---|---|
| PDF text | pdf | blocklist | 0/24 | none |
| PDF text | pdf | allowlist | 0/24 | none |
| Tesseract | scan | blocklist | 0/24 | none |
| Tesseract | scan | allowlist | 0/24 | none |
| Tesseract | photo | blocklist | 3/24 | doctor (3) |
| Tesseract | photo | allowlist | 0/24 | none |
| RapidOCR | scan | blocklist | 10/24 | name (6), email (6), doctor (4), address (1) |
| RapidOCR | scan | allowlist | 0/24 | none |
| RapidOCR | photo | blocklist | 18/24 | name (15), email (14), doctor (8), address (1) |
| RapidOCR | photo | allowlist | 0/24 | none |

## Every error
- Tesseract scan report_01 (B): flagged Vitamin B12: value 7719.0≠779
- Tesseract scan report_03 (D): flagged TSH: unit None≠'µIU/mL'
- Tesseract scan report_05 (B): missed LDL Cholesterol
- Tesseract scan report_05 (B): missed HbA1c
- Tesseract scan report_06 (C): flagged TSH: unit None≠'µIU/mL'
- Tesseract scan report_06 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Tesseract scan report_06 (C): missed HbA1c
- Tesseract scan report_07 (D): flagged TSH: unit None≠'µIU/mL'
- Tesseract scan report_10 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Tesseract scan report_13 (B): flagged Uric Acid: value 43.0≠4.3
- Tesseract scan report_15 (D): flagged Vitamin B12: value 7179.0≠779
- Tesseract scan report_15 (D): flagged TSH: unit None≠'µIU/mL'
- Tesseract scan report_19 (D): flagged TSH: unit None≠'µIU/mL'
- Tesseract scan report_22 (C): flagged TSH: unit None≠'µIU/mL'
- Tesseract scan report_23 (D): flagged TSH: unit None≠'µIU/mL'
- Tesseract photo report_00 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Tesseract photo report_01 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Tesseract photo report_01 (B): flagged Total T4: low None≠5.1, high None≠14.1
- Tesseract photo report_01 (B): flagged HbA1c: value 71.0≠7.1, low 40.0≠4.0, high 56.0≠5.6
- Tesseract photo report_02 (C): flagged Triglycerides: unit None≠'mg/dL'
- Tesseract photo report_02 (C): flagged Total T4: unit None≠'µg/dL'
- Tesseract photo report_03 (D): flagged Total T4: low None≠5.1, high None≠14.1
- Tesseract photo report_03 (D): missed Total T3
- Tesseract photo report_03 (D): flagged Fasting Glucose: low None≠70, high None≠100
- Tesseract photo report_04 (A): flagged HbA1c: high 56.0≠5.6
- Tesseract photo report_04 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Tesseract photo report_05 (B): missed LDL Cholesterol
- Tesseract photo report_05 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Tesseract photo report_05 (B): missed HbA1c
- Tesseract photo report_06 (C): flagged Urea: unit None≠'mg/dL'
- Tesseract photo report_06 (C): missed HbA1c
- Tesseract photo report_07 (D): flagged Total T4: unit 'ng/dL'≠'µg/dL'
- Tesseract photo report_07 (D): flagged Uric Acid: low None≠2.6, high None≠6.0
- Tesseract photo report_08 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Tesseract photo report_09 (B): flagged HbA1c: high 56.0≠5.6
- Tesseract photo report_09 (B): flagged Total T4: unit 'g/dL'≠'µg/dL', low 51.0≠5.1, high 141.0≠14.1
- Tesseract photo report_10 (C): flagged LDL Cholesterol: unit None≠'mg/dL'
- Tesseract photo report_11 (D): missed Total T3
- Tesseract photo report_11 (D): missed HbA1c
- Tesseract photo report_13 (B): flagged Total T4: low None≠5.1, high None≠14.1
- Tesseract photo report_13 (B): flagged SGPT (ALT): unit None≠'U/L'
- Tesseract photo report_13 (B): flagged HbA1c: value 21.0≠7.1
- Tesseract photo report_13 (B): flagged Uric Acid: value 43.0≠4.3
- Tesseract photo report_15 (D): flagged TSH: unit None≠'µIU/mL'
- Tesseract photo report_17 (B): flagged Uric Acid: value 42.0≠4.2
- Tesseract photo report_19 (D): missed HbA1c
- Tesseract photo report_19 (D): flagged Total T4: low None≠5.1, high None≠14.1
- Tesseract photo report_20 (A): missed HbA1c
- Tesseract photo report_20 (A): flagged TSH: unit None≠'µIU/mL'
- Tesseract photo report_21 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Tesseract photo report_23 (D): flagged HbA1c: unit None≠'%'
- Tesseract photo report_23 (D): missed SGPT (ALT)
- RapidOCR scan report_00 (A): SILENT Vitamin B12: value 966.0≠996
- RapidOCR scan report_04 (A): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_05 (B): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_05 (B): flagged Total Cholesterol: unit None≠'mg/dL'
- RapidOCR scan report_05 (B): missed HbA1c
- RapidOCR scan report_07 (D): flagged Total Cholesterol: unit None≠'mg/dL'
- RapidOCR scan report_07 (D): flagged TSH: low None≠0.4, high None≠4.5
- RapidOCR scan report_08 (A): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_11 (D): flagged HbA1c: unit None≠'%'
- RapidOCR scan report_11 (D): flagged Total Bilirubin: low None≠0.3, high None≠1.2
- RapidOCR scan report_11 (D): flagged Vitamin D: low None≠30, high None≠100
- RapidOCR scan report_11 (D): flagged Platelet Count: low None≠1.5, high None≠4.5
- RapidOCR scan report_11 (D): flagged Triglycerides: high None≠150
- RapidOCR scan report_11 (D): flagged Uric Acid: low None≠2.6, high None≠6.0
- RapidOCR scan report_11 (D): flagged Urea: low None≠15, high None≠40
- RapidOCR scan report_15 (D): flagged Total Bilirubin: low None≠0.3, high None≠1.2
- RapidOCR scan report_15 (D): flagged Creatinine: low None≠0.6, high None≠1.2
- RapidOCR scan report_15 (D): flagged Vitamin B12: low None≠200, high None≠900
- RapidOCR scan report_15 (D): flagged Total T4: low None≠5.1, high None≠14.1
- RapidOCR scan report_15 (D): SILENT Fasting Glucose: value 98.0≠86
- RapidOCR scan report_18 (C): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR scan report_18 (C): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_19 (D): flagged HbA1c: unit None≠'%'
- RapidOCR scan report_19 (D): flagged Total T4: low None≠5.1, high None≠14.1
- RapidOCR scan report_19 (D): flagged Total T3: low None≠80, high None≠200
- RapidOCR scan report_19 (D): flagged Urea: unit None≠'mg/dL'
- RapidOCR scan report_19 (D): flagged LDL Cholesterol: high None≠100
- RapidOCR scan report_19 (D): flagged SGOT (AST): low None≠5, high None≠40
- RapidOCR scan report_19 (D): flagged Total Leucocyte Count: low 0.0≠4000
- RapidOCR scan report_21 (B): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_21 (B): flagged LDL Cholesterol: unit None≠'mg/dL'
- RapidOCR scan report_21 (B): flagged Urea: unit None≠'mg/dL'
- RapidOCR scan report_22 (C): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_23 (D): flagged HbA1c: unit None≠'%'
- RapidOCR scan report_23 (D): flagged Uric Acid: low None≠2.6, high None≠6.0
- RapidOCR scan report_23 (D): missed Total T4
- RapidOCR scan report_23 (D): SILENT Triglycerides: low 150.0≠None, high None≠150
- RapidOCR scan report_23 (D): flagged TSH: low None≠0.4, high None≠4.5
- RapidOCR photo report_00 (A): flagged Total Cholesterol: high None≠200
- RapidOCR photo report_00 (A): missed SGPT (ALT)
- RapidOCR photo report_00 (A): SILENT Vitamin B12: value 966.0≠996
- RapidOCR photo report_01 (B): flagged Creatinine: unit None≠'mg/dL'
- RapidOCR photo report_01 (B): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR photo report_02 (C): missed SGPT (ALT)
- RapidOCR photo report_03 (D): flagged Total Bilirubin: value 68.0≠0.89
- RapidOCR photo report_04 (A): flagged Triglycerides: unit None≠'mg/dL'
- RapidOCR photo report_04 (A): flagged Urea: unit None≠'mg/dL'
- RapidOCR photo report_04 (A): flagged Total T3: unit None≠'ng/dL'
- RapidOCR photo report_04 (A): flagged Total Bilirubin: unit None≠'mg/dL'
- RapidOCR photo report_04 (A): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR photo report_05 (B): flagged Total Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_05 (B): missed HbA1c
- RapidOCR photo report_07 (D): flagged Total Bilirubin: unit None≠'mg/dL'
- RapidOCR photo report_08 (A): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_08 (A): flagged Triglycerides: high None≠150
- RapidOCR photo report_08 (A): flagged Haemoglobin: value 86.0≠9.8, unit None≠'g/dL'
- RapidOCR photo report_09 (B): flagged Total T4: unit 'g/dL'≠'µg/dL'
- RapidOCR photo report_10 (C): flagged LDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_10 (C): missed SGPT (ALT)
- RapidOCR photo report_10 (C): flagged Total T3: unit None≠'ng/dL'
- RapidOCR photo report_11 (D): missed HbA1c
- RapidOCR photo report_13 (B): flagged Total T4: unit None≠'µg/dL'
- RapidOCR photo report_13 (B): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR photo report_13 (B): flagged Urea: unit None≠'mg/dL'
- RapidOCR photo report_13 (B): flagged Uric Acid: unit None≠'mg/dL'
- RapidOCR photo report_14 (C): flagged LDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_14 (C): flagged Urea: unit None≠'mg/dL'
- RapidOCR photo report_16 (A): flagged Total T4: unit None≠'µg/dL'
- RapidOCR photo report_16 (A): flagged Uric Acid: unit None≠'mg/dL'
- RapidOCR photo report_16 (A): flagged Creatinine: unit None≠'mg/dL'
- RapidOCR photo report_17 (B): missed TSH
- RapidOCR photo report_17 (B): flagged Triglycerides: unit None≠'mg/dL'
- RapidOCR photo report_18 (C): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR photo report_18 (C): flagged Total T3: unit None≠'ng/dL'
- RapidOCR photo report_18 (C): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_19 (D): missed HbA1c
- RapidOCR photo report_19 (D): flagged LDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_19 (D): flagged SGOT (AST): unit None≠'U/L'
- RapidOCR photo report_19 (D): flagged Total Cholesterol: high None≠200
- RapidOCR photo report_19 (D): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR photo report_21 (B): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR photo report_21 (B): flagged LDL Cholesterol: high None≠100
- RapidOCR photo report_21 (B): flagged Total Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_22 (C): flagged Urea: unit None≠'mg/dL'
- RapidOCR photo report_22 (C): flagged Total Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_22 (C): flagged Total T4: unit None≠'µg/dL'
- RapidOCR photo report_22 (C): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_22 (C): flagged Creatinine: unit None≠'mg/dL'
- RapidOCR photo report_23 (D): flagged HbA1c: unit None≠'%'
- Both (strict) scan report_01 (B): flagged Vitamin B12: value 7719.0≠779
- Both (strict) scan report_03 (D): flagged TSH: unit None≠'µIU/mL'
- Both (strict) scan report_05 (B): missed HbA1c
- Both (strict) scan report_06 (C): flagged TSH: unit None≠'µIU/mL'
- Both (strict) scan report_06 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (strict) scan report_07 (D): flagged TSH: unit None≠'µIU/mL'
- Both (strict) scan report_10 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (strict) scan report_13 (B): flagged Uric Acid: value 43.0≠4.3
- Both (strict) scan report_15 (D): flagged Vitamin B12: value 7179.0≠779
- Both (strict) scan report_15 (D): flagged TSH: unit None≠'µIU/mL'
- Both (strict) scan report_19 (D): flagged TSH: unit None≠'µIU/mL'
- Both (strict) scan report_22 (C): flagged TSH: unit None≠'µIU/mL'
- Both (strict) scan report_23 (D): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) scan report_01 (B): flagged Vitamin B12: value 7719.0≠779
- Both (lenient) scan report_03 (D): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) scan report_05 (B): missed HbA1c
- Both (lenient) scan report_06 (C): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) scan report_06 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (lenient) scan report_07 (D): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) scan report_10 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (lenient) scan report_13 (B): flagged Uric Acid: value 43.0≠4.3
- Both (lenient) scan report_15 (D): flagged Vitamin B12: value 7179.0≠779
- Both (lenient) scan report_15 (D): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) scan report_19 (D): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) scan report_22 (C): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) scan report_23 (D): flagged TSH: unit None≠'µIU/mL'
- Both (strict) photo report_00 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Both (strict) photo report_01 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (strict) photo report_01 (B): flagged Total T4: low None≠5.1, high None≠14.1
- Both (strict) photo report_01 (B): flagged HbA1c: value 71.0≠7.1, low 40.0≠4.0, high 56.0≠5.6
- Both (strict) photo report_02 (C): flagged Triglycerides: unit None≠'mg/dL'
- Both (strict) photo report_02 (C): flagged Total T4: unit None≠'µg/dL'
- Both (strict) photo report_03 (D): flagged Total T4: low None≠5.1, high None≠14.1
- Both (strict) photo report_03 (D): flagged Fasting Glucose: low None≠70, high None≠100
- Both (strict) photo report_04 (A): flagged HbA1c: high 56.0≠5.6
- Both (strict) photo report_04 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Both (strict) photo report_05 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (strict) photo report_05 (B): missed HbA1c
- Both (strict) photo report_06 (C): flagged Urea: unit None≠'mg/dL'
- Both (strict) photo report_07 (D): flagged Total T4: unit 'ng/dL'≠'µg/dL'
- Both (strict) photo report_07 (D): flagged Uric Acid: low None≠2.6, high None≠6.0
- Both (strict) photo report_08 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Both (strict) photo report_09 (B): flagged HbA1c: high 56.0≠5.6
- Both (strict) photo report_09 (B): flagged Total T4: unit 'g/dL'≠'µg/dL', low 51.0≠5.1, high 141.0≠14.1
- Both (strict) photo report_10 (C): flagged LDL Cholesterol: unit None≠'mg/dL'
- Both (strict) photo report_11 (D): missed HbA1c
- Both (strict) photo report_13 (B): flagged Total T4: low None≠5.1, high None≠14.1
- Both (strict) photo report_13 (B): flagged SGPT (ALT): unit None≠'U/L'
- Both (strict) photo report_13 (B): flagged HbA1c: value 21.0≠7.1
- Both (strict) photo report_13 (B): flagged Uric Acid: value 43.0≠4.3
- Both (strict) photo report_15 (D): flagged TSH: unit None≠'µIU/mL'
- Both (strict) photo report_17 (B): flagged Uric Acid: value 42.0≠4.2
- Both (strict) photo report_19 (D): missed HbA1c
- Both (strict) photo report_19 (D): flagged Total T4: low None≠5.1, high None≠14.1
- Both (strict) photo report_20 (A): flagged TSH: unit None≠'µIU/mL'
- Both (strict) photo report_21 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (strict) photo report_23 (D): flagged HbA1c: unit None≠'%'
- Both (lenient) photo report_00 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Both (lenient) photo report_01 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (lenient) photo report_01 (B): flagged Total T4: low None≠5.1, high None≠14.1
- Both (lenient) photo report_01 (B): flagged HbA1c: value 71.0≠7.1, low 40.0≠4.0, high 56.0≠5.6
- Both (lenient) photo report_02 (C): flagged Triglycerides: unit None≠'mg/dL'
- Both (lenient) photo report_02 (C): flagged Total T4: unit None≠'µg/dL'
- Both (lenient) photo report_03 (D): flagged Total T4: low None≠5.1, high None≠14.1
- Both (lenient) photo report_03 (D): flagged Fasting Glucose: low None≠70, high None≠100
- Both (lenient) photo report_04 (A): flagged HbA1c: high 56.0≠5.6
- Both (lenient) photo report_04 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Both (lenient) photo report_05 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (lenient) photo report_05 (B): missed HbA1c
- Both (lenient) photo report_06 (C): flagged Urea: unit None≠'mg/dL'
- Both (lenient) photo report_07 (D): flagged Total T4: unit 'ng/dL'≠'µg/dL'
- Both (lenient) photo report_07 (D): flagged Uric Acid: low None≠2.6, high None≠6.0
- Both (lenient) photo report_08 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Both (lenient) photo report_09 (B): flagged HbA1c: high 56.0≠5.6
- Both (lenient) photo report_09 (B): flagged Total T4: unit 'g/dL'≠'µg/dL', low 51.0≠5.1, high 141.0≠14.1
- Both (lenient) photo report_10 (C): flagged LDL Cholesterol: unit None≠'mg/dL'
- Both (lenient) photo report_11 (D): missed HbA1c
- Both (lenient) photo report_13 (B): flagged Total T4: low None≠5.1, high None≠14.1
- Both (lenient) photo report_13 (B): flagged SGPT (ALT): unit None≠'U/L'
- Both (lenient) photo report_13 (B): flagged HbA1c: value 21.0≠7.1
- Both (lenient) photo report_13 (B): flagged Uric Acid: value 43.0≠4.3
- Both (lenient) photo report_15 (D): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) photo report_17 (B): flagged Uric Acid: value 42.0≠4.2
- Both (lenient) photo report_19 (D): missed HbA1c
- Both (lenient) photo report_19 (D): flagged Total T4: low None≠5.1, high None≠14.1
- Both (lenient) photo report_20 (A): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) photo report_21 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (lenient) photo report_23 (D): flagged HbA1c: unit None≠'%'
