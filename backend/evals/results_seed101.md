# Extraction and masking results (seed 101, 24 synthetic reports)

## Accuracy per test value
A value counts as correct only if value, unit and both range limits all match.

| Reader | Input | Correct | Missed | Wrong, flagged | Wrong, silent | Invented | Per report |
|---|---|---|---|---|---|---|---|
| PDF text | pdf | 100.0% | 0.0% | 0.0% | **0.0%** | 0 | 0.2s |
| Tesseract | scan | 97.6% | 0.3% | 2.1% | **0.0%** | 0 | 1.1s |
| Tesseract | photo | 88.5% | 2.1% | 9.4% | **0.0%** | 0 | 1.4s |
| RapidOCR | scan | 88.2% | 0.7% | 10.8% | **0.3%** | 0 | 2.5s |
| RapidOCR | photo | 85.4% | 1.4% | 13.2% | **0.0%** | 0 | 2.2s |

## Two readers cross-checked (Tesseract, verified by RapidOCR)
| Input | Rule | Correct | Wrong, silent | Values the user must check |
|---|---|---|---|---|
| scan | strict | 97.6% | **0 of 288** | 13.9% |
| scan | lenient | 97.6% | **0 of 288** | 3.5% |
| photo | strict | 90.3% | **0 of 288** | 26.0% |
| photo | lenient | 90.3% | **0 of 288** | 13.9% |

## Personal details that survived masking
| Reader | Input | Method | Reports with a leak | What leaked (count) |
|---|---|---|---|---|
| PDF text | pdf | blocklist | 1/24 | name (1) |
| PDF text | pdf | allowlist | 0/24 | none |
| Tesseract | scan | blocklist | 1/24 | name (1) |
| Tesseract | scan | allowlist | 0/24 | none |
| Tesseract | photo | blocklist | 2/24 | doctor (1), name (1) |
| Tesseract | photo | allowlist | 0/24 | none |
| RapidOCR | scan | blocklist | 12/24 | name (7), email (6), doctor (5) |
| RapidOCR | scan | allowlist | 0/24 | none |
| RapidOCR | photo | blocklist | 19/24 | name (16), email (15), doctor (7) |
| RapidOCR | photo | allowlist | 0/24 | none |

## Every error
- Tesseract scan report_02 (C): flagged TSH: unit None≠'µIU/mL'
- Tesseract scan report_08 (A): flagged HbA1c: value 46.0≠4.6, low 40.0≠4.0, high 56.0≠5.6
- Tesseract scan report_09 (B): missed HbA1c
- Tesseract scan report_13 (B): flagged HbA1c: low 40.0≠4.0
- Tesseract scan report_15 (D): flagged TSH: unit None≠'µIU/mL'
- Tesseract scan report_18 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Tesseract scan report_22 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Tesseract photo report_00 (A): flagged Total Leucocyte Count: value 327.0≠5327
- Tesseract photo report_00 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Tesseract photo report_01 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Tesseract photo report_01 (B): flagged Uric Acid: value 59.0≠5.9
- Tesseract photo report_03 (D): flagged Total T4: unit 'ng/dL'≠'µg/dL'
- Tesseract photo report_04 (A): flagged TSH: unit None≠'µIU/mL'
- Tesseract photo report_05 (B): flagged Total T4: unit None≠'µg/dL'
- Tesseract photo report_06 (C): flagged Total T3: unit None≠'ng/dL'
- Tesseract photo report_06 (C): flagged HDL Cholesterol: unit None≠'mg/dL'
- Tesseract photo report_08 (A): flagged HbA1c: high 56.0≠5.6
- Tesseract photo report_08 (A): flagged RBC Count: unit None≠'million/cumm'
- Tesseract photo report_09 (B): missed HbA1c
- Tesseract photo report_09 (B): flagged SGOT (AST): value 2.0≠22, unit None≠'U/L'
- Tesseract photo report_09 (B): flagged Total T4: unit None≠'µg/dL'
- Tesseract photo report_09 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Tesseract photo report_09 (B): flagged Uric Acid: value 38.0≠3.8
- Tesseract photo report_10 (C): flagged Triglycerides: unit None≠'mg/dL'
- Tesseract photo report_11 (D): flagged SGPT (ALT): value 1.0≠11
- Tesseract photo report_11 (D): missed SGOT (AST)
- Tesseract photo report_12 (A): flagged HbA1c: high 56.0≠5.6
- Tesseract photo report_13 (B): flagged Haemoglobin: value 148.0≠14.8
- Tesseract photo report_13 (B): flagged HbA1c: low 40.0≠4.0, high 56.0≠5.6
- Tesseract photo report_13 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Tesseract photo report_14 (C): flagged Vitamin B12: unit None≠'pg/mL'
- Tesseract photo report_15 (D): flagged TSH: value 1.72≠1.71
- Tesseract photo report_18 (C): flagged Total T3: unit None≠'ng/dL'
- Tesseract photo report_19 (D): missed TSH
- Tesseract photo report_19 (D): flagged Total T4: low None≠5.1, high None≠14.1
- Tesseract photo report_21 (B): flagged HbA1c: low 40.0≠4.0, high 56.0≠5.6
- Tesseract photo report_21 (B): missed Total Cholesterol
- Tesseract photo report_23 (D): missed SGPT (ALT)
- Tesseract photo report_23 (D): flagged Total T4: unit None≠'µg/dL'
- Tesseract photo report_23 (D): missed Urea
- RapidOCR scan report_01 (B): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_03 (D): flagged SGOT (AST): low None≠5, high None≠40
- RapidOCR scan report_03 (D): flagged Total T4: low None≠5.1, high None≠14.1
- RapidOCR scan report_03 (D): flagged HbA1c: unit None≠'%'
- RapidOCR scan report_05 (B): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR scan report_05 (B): flagged LDL Cholesterol: unit None≠'mg/dL'
- RapidOCR scan report_07 (D): flagged Urea: low None≠15, high None≠40
- RapidOCR scan report_07 (D): flagged Total Bilirubin: low None≠0.3, high None≠1.2
- RapidOCR scan report_08 (A): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_09 (B): missed HbA1c
- RapidOCR scan report_09 (B): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR scan report_11 (D): flagged Haemoglobin: low None≠12.0, high None≠15.5
- RapidOCR scan report_11 (D): flagged SGOT (AST): low None≠5, high None≠40
- RapidOCR scan report_11 (D): flagged Creatinine: unit None≠'mg/dL'
- RapidOCR scan report_11 (D): flagged Uric Acid: low None≠2.6, high None≠6.0
- RapidOCR scan report_12 (A): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_14 (C): flagged Total T4: unit None≠'µg/dL'
- RapidOCR scan report_15 (D): flagged HbA1c: unit None≠'%'
- RapidOCR scan report_15 (D): flagged Total Leucocyte Count: low None≠4000, high None≠11000
- RapidOCR scan report_15 (D): flagged Haemoglobin: low None≠12.0, high None≠15.5
- RapidOCR scan report_15 (D): flagged Creatinine: low None≠0.6, high None≠1.2
- RapidOCR scan report_15 (D): flagged Vitamin B12: low None≠200, high None≠900
- RapidOCR scan report_15 (D): flagged RBC Count: low None≠3.8, high None≠4.8
- RapidOCR scan report_15 (D): flagged Total Cholesterol: high None≠200
- RapidOCR scan report_17 (B): flagged SGPT (ALT): unit None≠'U/L'
- RapidOCR scan report_19 (D): flagged Vitamin B12: low None≠200, high None≠900
- RapidOCR scan report_19 (D): flagged Total Cholesterol: high None≠200
- RapidOCR scan report_19 (D): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR scan report_19 (D): flagged Total Bilirubin: low None≠0.3, high None≠1.2
- RapidOCR scan report_19 (D): SILENT Total T4: high 14.0≠14.1
- RapidOCR scan report_19 (D): flagged Creatinine: low 0.0≠0.6
- RapidOCR scan report_21 (B): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_23 (D): missed Total T4
- RapidOCR scan report_23 (D): flagged Urea: low None≠15, high None≠40
- RapidOCR photo report_00 (A): flagged Total Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_00 (A): missed SGPT (ALT)
- RapidOCR photo report_00 (A): flagged LDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_00 (A): flagged Triglycerides: high None≠150
- RapidOCR photo report_01 (B): flagged LDL Cholesterol: high None≠100
- RapidOCR photo report_02 (C): flagged Total Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_02 (C): flagged LDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_02 (C): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR photo report_03 (D): flagged Total Bilirubin: unit None≠'mg/dL'
- RapidOCR photo report_03 (D): flagged HbA1c: unit None≠'%'
- RapidOCR photo report_04 (A): flagged Uric Acid: unit None≠'mg/dL'
- RapidOCR photo report_05 (B): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_05 (B): flagged LDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_05 (B): flagged SGOT (AST): unit None≠'U/L'
- RapidOCR photo report_06 (C): flagged Total Cholesterol: high None≠200
- RapidOCR photo report_06 (C): flagged Urea: unit None≠'mg/dL'
- RapidOCR photo report_08 (A): flagged LDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_08 (A): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR photo report_09 (B): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR photo report_09 (B): flagged Triglycerides: unit None≠'mg/dL'
- RapidOCR photo report_09 (B): missed HbA1c
- RapidOCR photo report_09 (B): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR photo report_09 (B): flagged Total T4: unit None≠'µg/dL'
- RapidOCR photo report_10 (C): flagged Total T4: unit None≠'µg/dL'
- RapidOCR photo report_10 (C): missed SGPT (ALT)
- RapidOCR photo report_12 (A): flagged Total Cholesterol: high None≠200
- RapidOCR photo report_12 (A): flagged Total Bilirubin: unit None≠'mg/dL'
- RapidOCR photo report_13 (B): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR photo report_13 (B): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR photo report_13 (B): flagged Total T3: unit None≠'ng/dL'
- RapidOCR photo report_14 (C): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_15 (D): flagged HbA1c: unit None≠'%'
- RapidOCR photo report_16 (A): flagged Creatinine: unit None≠'mg/dL'
- RapidOCR photo report_17 (B): flagged Urea: unit None≠'mg/dL'
- RapidOCR photo report_17 (B): flagged LDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_17 (B): flagged Triglycerides: unit None≠'mg/dL'
- RapidOCR photo report_18 (C): flagged Uric Acid: unit None≠'mg/dL'
- RapidOCR photo report_22 (C): flagged Total T3: unit None≠'ng/dL'
- RapidOCR photo report_22 (C): flagged Total T4: unit None≠'µg/dL'
- RapidOCR photo report_22 (C): missed SGPT (ALT)
- RapidOCR photo report_23 (D): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR photo report_23 (D): flagged Total T4: unit 'ng/dL'≠'µg/dL'
- Both (strict) scan report_02 (C): flagged TSH: unit None≠'µIU/mL'
- Both (strict) scan report_08 (A): flagged HbA1c: value 46.0≠4.6, low 40.0≠4.0, high 56.0≠5.6
- Both (strict) scan report_09 (B): missed HbA1c
- Both (strict) scan report_13 (B): flagged HbA1c: low 40.0≠4.0
- Both (strict) scan report_15 (D): flagged TSH: unit None≠'µIU/mL'
- Both (strict) scan report_18 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (strict) scan report_22 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (lenient) scan report_02 (C): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) scan report_08 (A): flagged HbA1c: value 46.0≠4.6, low 40.0≠4.0, high 56.0≠5.6
- Both (lenient) scan report_09 (B): missed HbA1c
- Both (lenient) scan report_13 (B): flagged HbA1c: low 40.0≠4.0
- Both (lenient) scan report_15 (D): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) scan report_18 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (lenient) scan report_22 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (strict) photo report_00 (A): flagged Total Leucocyte Count: value 327.0≠5327
- Both (strict) photo report_00 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Both (strict) photo report_01 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (strict) photo report_01 (B): flagged Uric Acid: value 59.0≠5.9
- Both (strict) photo report_03 (D): flagged Total T4: unit 'ng/dL'≠'µg/dL'
- Both (strict) photo report_04 (A): flagged TSH: unit None≠'µIU/mL'
- Both (strict) photo report_05 (B): flagged Total T4: unit None≠'µg/dL'
- Both (strict) photo report_06 (C): flagged Total T3: unit None≠'ng/dL'
- Both (strict) photo report_06 (C): flagged HDL Cholesterol: unit None≠'mg/dL'
- Both (strict) photo report_08 (A): flagged HbA1c: high 56.0≠5.6
- Both (strict) photo report_08 (A): flagged RBC Count: unit None≠'million/cumm'
- Both (strict) photo report_09 (B): missed HbA1c
- Both (strict) photo report_09 (B): flagged SGOT (AST): value 2.0≠22, unit None≠'U/L'
- Both (strict) photo report_09 (B): flagged Total T4: unit None≠'µg/dL'
- Both (strict) photo report_09 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (strict) photo report_09 (B): flagged Uric Acid: value 38.0≠3.8
- Both (strict) photo report_10 (C): flagged Triglycerides: unit None≠'mg/dL'
- Both (strict) photo report_11 (D): flagged SGPT (ALT): value 1.0≠11
- Both (strict) photo report_12 (A): flagged HbA1c: high 56.0≠5.6
- Both (strict) photo report_13 (B): flagged Haemoglobin: value 148.0≠14.8
- Both (strict) photo report_13 (B): flagged HbA1c: low 40.0≠4.0, high 56.0≠5.6
- Both (strict) photo report_13 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (strict) photo report_14 (C): flagged Vitamin B12: unit None≠'pg/mL'
- Both (strict) photo report_15 (D): flagged TSH: value 1.72≠1.71
- Both (strict) photo report_18 (C): flagged Total T3: unit None≠'ng/dL'
- Both (strict) photo report_19 (D): flagged Total T4: low None≠5.1, high None≠14.1
- Both (strict) photo report_21 (B): flagged HbA1c: low 40.0≠4.0, high 56.0≠5.6
- Both (strict) photo report_23 (D): flagged Total T4: unit None≠'µg/dL'
- Both (lenient) photo report_00 (A): flagged Total Leucocyte Count: value 327.0≠5327
- Both (lenient) photo report_00 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Both (lenient) photo report_01 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (lenient) photo report_01 (B): flagged Uric Acid: value 59.0≠5.9
- Both (lenient) photo report_03 (D): flagged Total T4: unit 'ng/dL'≠'µg/dL'
- Both (lenient) photo report_04 (A): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) photo report_05 (B): flagged Total T4: unit None≠'µg/dL'
- Both (lenient) photo report_06 (C): flagged Total T3: unit None≠'ng/dL'
- Both (lenient) photo report_06 (C): flagged HDL Cholesterol: unit None≠'mg/dL'
- Both (lenient) photo report_08 (A): flagged HbA1c: high 56.0≠5.6
- Both (lenient) photo report_08 (A): flagged RBC Count: unit None≠'million/cumm'
- Both (lenient) photo report_09 (B): missed HbA1c
- Both (lenient) photo report_09 (B): flagged SGOT (AST): value 2.0≠22, unit None≠'U/L'
- Both (lenient) photo report_09 (B): flagged Total T4: unit None≠'µg/dL'
- Both (lenient) photo report_09 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (lenient) photo report_09 (B): flagged Uric Acid: value 38.0≠3.8
- Both (lenient) photo report_10 (C): flagged Triglycerides: unit None≠'mg/dL'
- Both (lenient) photo report_11 (D): flagged SGPT (ALT): value 1.0≠11
- Both (lenient) photo report_12 (A): flagged HbA1c: high 56.0≠5.6
- Both (lenient) photo report_13 (B): flagged Haemoglobin: value 148.0≠14.8
- Both (lenient) photo report_13 (B): flagged HbA1c: low 40.0≠4.0, high 56.0≠5.6
- Both (lenient) photo report_13 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (lenient) photo report_14 (C): flagged Vitamin B12: unit None≠'pg/mL'
- Both (lenient) photo report_15 (D): flagged TSH: value 1.72≠1.71
- Both (lenient) photo report_18 (C): flagged Total T3: unit None≠'ng/dL'
- Both (lenient) photo report_19 (D): flagged Total T4: low None≠5.1, high None≠14.1
- Both (lenient) photo report_21 (B): flagged HbA1c: low 40.0≠4.0, high 56.0≠5.6
- Both (lenient) photo report_23 (D): flagged Total T4: unit None≠'µg/dL'
