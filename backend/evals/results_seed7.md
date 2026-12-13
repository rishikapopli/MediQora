# Extraction and masking results (seed 7, 24 synthetic reports)

## Accuracy per test value
A value counts as correct only if value, unit and both range limits all match.

| Reader | Input | Correct | Missed | Wrong, flagged | Wrong, silent | Invented | Per report |
|---|---|---|---|---|---|---|---|
| PDF text | pdf | 100.0% | 0.0% | 0.0% | **0.0%** | 0 | 0.1s |
| Tesseract | scan | 96.9% | 0.7% | 2.4% | **0.0%** | 0 | 1.1s |
| Tesseract | photo | 89.6% | 2.8% | 6.9% | **0.7%** | 0 | 1.4s |
| RapidOCR | scan | 83.0% | 0.7% | 16.3% | **0.0%** | 0 | 2.9s |
| RapidOCR | photo | 84.0% | 3.1% | 12.5% | **0.3%** | 0 | 2.5s |

## Two readers cross-checked (Tesseract, verified by RapidOCR)
| Input | Rule | Correct | Wrong, silent | Values the user must check |
|---|---|---|---|---|
| scan | strict | 96.9% | **0 of 288** | 19.4% |
| scan | lenient | 96.9% | **0 of 288** | 3.5% |
| photo | strict | 91.3% | **0 of 288** | 24.7% |
| photo | lenient | 91.3% | **0 of 288** | 14.2% |

## Personal details that survived masking
| Reader | Input | Method | Reports with a leak | What leaked (count) |
|---|---|---|---|---|
| PDF text | pdf | blocklist | 1/24 | name (1) |
| PDF text | pdf | allowlist | 0/24 | none |
| Tesseract | scan | blocklist | 1/24 | name (1) |
| Tesseract | scan | allowlist | 0/24 | none |
| Tesseract | photo | blocklist | 3/24 | doctor (2), name (1) |
| Tesseract | photo | allowlist | 0/24 | none |
| RapidOCR | scan | blocklist | 11/24 | name (7), email (6), doctor (4), address (2) |
| RapidOCR | scan | allowlist | 0/24 | none |
| RapidOCR | photo | blocklist | 19/24 | name (17), email (15), doctor (9), address (2) |
| RapidOCR | photo | allowlist | 0/24 | none |

## Every error
- Tesseract scan report_01 (B): flagged HbA1c: low 40.0≠4.0
- Tesseract scan report_02 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Tesseract scan report_04 (A): flagged HbA1c: high 56.0≠5.6
- Tesseract scan report_05 (B): missed HbA1c
- Tesseract scan report_09 (B): missed HbA1c
- Tesseract scan report_10 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Tesseract scan report_18 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Tesseract scan report_18 (C): flagged TSH: unit None≠'µIU/mL'
- Tesseract scan report_22 (C): flagged TSH: unit None≠'µIU/mL'
- Tesseract photo report_00 (A): flagged TSH: unit None≠'µIU/mL'
- Tesseract photo report_00 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Tesseract photo report_00 (A): flagged Platelet Count: unit None≠'lakh/cumm'
- Tesseract photo report_00 (A): missed HbA1c
- Tesseract photo report_01 (B): SILENT Triglycerides: value 16.0≠76
- Tesseract photo report_01 (B): flagged HbA1c: low 40.0≠4.0, high 56.0≠5.6
- Tesseract photo report_01 (B): flagged Total T4: unit None≠'µg/dL', low None≠5.1, high None≠14.1
- Tesseract photo report_03 (D): missed Total T4
- Tesseract photo report_04 (A): flagged Platelet Count: unit None≠'lakh/cumm'
- Tesseract photo report_04 (A): flagged Urea: value 2.0≠52
- Tesseract photo report_05 (B): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Tesseract photo report_05 (B): missed HbA1c
- Tesseract photo report_08 (A): missed RBC Count
- Tesseract photo report_08 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Tesseract photo report_09 (B): missed HbA1c
- Tesseract photo report_09 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Tesseract photo report_09 (B): flagged RBC Count: unit None≠'million/cumm'
- Tesseract photo report_11 (D): missed Total T3
- Tesseract photo report_12 (A): flagged SGOT (AST): value 1.0≠41
- Tesseract photo report_14 (C): flagged Total T4: low None≠5.1, high None≠14.1
- Tesseract photo report_15 (D): flagged Total T4: unit 'ng/dL'≠'µg/dL'
- Tesseract photo report_15 (D): missed Total T3
- Tesseract photo report_16 (A): SILENT Haemoglobin: value 16.1≠15.1
- Tesseract photo report_16 (A): missed TSH
- Tesseract photo report_17 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Tesseract photo report_18 (C): flagged Total T3: unit None≠'ng/dL'
- Tesseract photo report_18 (C): flagged Urea: unit None≠'mg/dL'
- Tesseract photo report_21 (B): flagged HbA1c: value 40.0≠4.0, low 40.0≠4.0, high 56.0≠5.6
- Tesseract photo report_22 (C): flagged TSH: unit None≠'µIU/mL'
- Tesseract photo report_23 (D): flagged Vitamin B12: high 9300.0≠900
- RapidOCR scan report_00 (A): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_01 (B): flagged Triglycerides: unit None≠'mg/dL'
- RapidOCR scan report_01 (B): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR scan report_03 (D): flagged Vitamin B12: unit None≠'pg/mL'
- RapidOCR scan report_03 (D): flagged Vitamin D: low None≠30, high None≠100
- RapidOCR scan report_03 (D): flagged RBC Count: low None≠3.8, high None≠4.8
- RapidOCR scan report_03 (D): flagged Uric Acid: unit None≠'mg/dL', low None≠2.6, high None≠6.0
- RapidOCR scan report_03 (D): flagged Total Bilirubin: low None≠0.3, high None≠1.2
- RapidOCR scan report_03 (D): flagged Haemoglobin: low None≠12.0, high None≠15.5
- RapidOCR scan report_03 (D): flagged Platelet Count: low 0.0≠1.5
- RapidOCR scan report_05 (B): flagged Uric Acid: unit None≠'mg/dL'
- RapidOCR scan report_05 (B): missed HbA1c
- RapidOCR scan report_06 (C): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR scan report_06 (C): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_07 (D): flagged Total Cholesterol: unit None≠'mg/dL'
- RapidOCR scan report_07 (D): flagged Vitamin B12: low None≠200, high None≠900
- RapidOCR scan report_07 (D): flagged HbA1c: unit None≠'%'
- RapidOCR scan report_09 (B): missed HbA1c
- RapidOCR scan report_09 (B): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR scan report_11 (D): flagged Creatinine: low None≠0.6, high None≠1.2
- RapidOCR scan report_11 (D): flagged Vitamin D: low None≠30, high None≠100
- RapidOCR scan report_11 (D): flagged Fasting Glucose: low None≠70, high None≠100
- RapidOCR scan report_11 (D): flagged Haemoglobin: low None≠12.0, high None≠15.5
- RapidOCR scan report_11 (D): flagged Total Bilirubin: low None≠0.3, high None≠1.2
- RapidOCR scan report_11 (D): flagged TSH: low None≠0.4, high None≠4.5
- RapidOCR scan report_12 (A): flagged SGPT (ALT): unit None≠'U/L'
- RapidOCR scan report_13 (B): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_14 (C): flagged Triglycerides: unit None≠'mg/dL'
- RapidOCR scan report_15 (D): flagged Creatinine: low None≠0.6, high None≠1.2
- RapidOCR scan report_15 (D): flagged Total T4: low None≠5.1, high None≠14.1
- RapidOCR scan report_15 (D): flagged Vitamin D: low None≠30, high None≠100
- RapidOCR scan report_15 (D): flagged Vitamin B12: unit None≠'pg/mL'
- RapidOCR scan report_15 (D): flagged Urea: low None≠15, high None≠40
- RapidOCR scan report_17 (B): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_17 (B): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR scan report_18 (C): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_19 (D): flagged Haemoglobin: low None≠12.0, high None≠15.5
- RapidOCR scan report_19 (D): flagged Platelet Count: low None≠1.5, high None≠4.5
- RapidOCR scan report_19 (D): flagged Total Bilirubin: low None≠0.3, high None≠1.2
- RapidOCR scan report_19 (D): flagged Total Leucocyte Count: low None≠4000, high None≠11000
- RapidOCR scan report_20 (A): flagged SGPT (ALT): unit None≠'U/L'
- RapidOCR scan report_21 (B): flagged SGOT (AST): unit None≠'U/L'
- RapidOCR scan report_21 (B): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_22 (C): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR scan report_23 (D): flagged Vitamin D: low None≠30, high None≠100
- RapidOCR scan report_23 (D): flagged HbA1c: unit None≠'%', low None≠4.0, high None≠5.6
- RapidOCR scan report_23 (D): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR scan report_23 (D): flagged Total T4: low None≠5.1, high None≠14.1
- RapidOCR scan report_23 (D): flagged RBC Count: low None≠3.8, high None≠4.8
- RapidOCR photo report_00 (A): flagged Uric Acid: unit None≠'mg/dL'
- RapidOCR photo report_00 (A): flagged Total Bilirubin: unit None≠'mg/dL'
- RapidOCR photo report_01 (B): missed SGPT (ALT)
- RapidOCR photo report_02 (C): flagged HbA1c: unit None≠'%'
- RapidOCR photo report_02 (C): flagged Uric Acid: unit None≠'mg/dL'
- RapidOCR photo report_02 (C): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR photo report_02 (C): flagged Total Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_03 (D): flagged Vitamin D: value 6.08≠80.9
- RapidOCR photo report_03 (D): flagged Total Bilirubin: unit None≠'mg/dL'
- RapidOCR photo report_04 (A): flagged Total Bilirubin: unit None≠'mg/dL'
- RapidOCR photo report_05 (B): flagged Total T4: unit None≠'µg/dL'
- RapidOCR photo report_05 (B): missed HbA1c
- RapidOCR photo report_07 (D): flagged HbA1c: unit None≠'%'
- RapidOCR photo report_08 (A): flagged Triglycerides: unit None≠'mg/dL'
- RapidOCR photo report_08 (A): flagged Fasting Glucose: unit None≠'mg/dL'
- RapidOCR photo report_09 (B): missed HbA1c
- RapidOCR photo report_09 (B): flagged LDL Cholesterol: high None≠100
- RapidOCR photo report_09 (B): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_10 (C): flagged Total Bilirubin: unit None≠'mg/dL'
- RapidOCR photo report_11 (D): flagged Creatinine: unit None≠'mg/dL'
- RapidOCR photo report_12 (A): flagged Total Cholesterol: high None≠200
- RapidOCR photo report_12 (A): missed SGPT (ALT)
- RapidOCR photo report_12 (A): flagged Triglycerides: unit None≠'mg/dL'
- RapidOCR photo report_13 (B): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_13 (B): flagged Uric Acid: unit None≠'mg/dL'
- RapidOCR photo report_13 (B): missed SGPT (ALT)
- RapidOCR photo report_14 (C): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR photo report_14 (C): flagged Total T4: unit None≠'µg/dL'
- RapidOCR photo report_14 (C): flagged Total Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_14 (C): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_15 (D): SILENT Total T3: value 68.0≠89
- RapidOCR photo report_15 (D): flagged Urea: unit None≠'mg/dL'
- RapidOCR photo report_16 (A): missed SGPT (ALT)
- RapidOCR photo report_16 (A): flagged Haemoglobin: unit None≠'g/dL'
- RapidOCR photo report_17 (B): missed TSH
- RapidOCR photo report_17 (B): flagged Total Cholesterol: high None≠200
- RapidOCR photo report_17 (B): flagged LDL Cholesterol: high None≠100
- RapidOCR photo report_18 (C): flagged Haemoglobin: value 6.0≠9.9, unit None≠'g/dL'
- RapidOCR photo report_18 (C): flagged Creatinine: unit None≠'mg/dL'
- RapidOCR photo report_18 (C): missed SGPT (ALT)
- RapidOCR photo report_19 (D): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_19 (D): flagged Creatinine: unit None≠'mg/dL'
- RapidOCR photo report_20 (A): flagged HDL Cholesterol: unit None≠'mg/dL'
- RapidOCR photo report_20 (A): missed SGPT (ALT)
- RapidOCR photo report_23 (D): flagged HbA1c: unit None≠'%'
- RapidOCR photo report_23 (D): flagged Total Cholesterol: high None≠200
- Both (strict) scan report_01 (B): flagged HbA1c: low 40.0≠4.0
- Both (strict) scan report_02 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (strict) scan report_04 (A): flagged HbA1c: high 56.0≠5.6
- Both (strict) scan report_05 (B): missed HbA1c
- Both (strict) scan report_09 (B): missed HbA1c
- Both (strict) scan report_10 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (strict) scan report_18 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (strict) scan report_18 (C): flagged TSH: unit None≠'µIU/mL'
- Both (strict) scan report_22 (C): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) scan report_01 (B): flagged HbA1c: low 40.0≠4.0
- Both (lenient) scan report_02 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (lenient) scan report_04 (A): flagged HbA1c: high 56.0≠5.6
- Both (lenient) scan report_05 (B): missed HbA1c
- Both (lenient) scan report_09 (B): missed HbA1c
- Both (lenient) scan report_10 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (lenient) scan report_18 (C): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (lenient) scan report_18 (C): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) scan report_22 (C): flagged TSH: unit None≠'µIU/mL'
- Both (strict) photo report_00 (A): flagged TSH: unit None≠'µIU/mL'
- Both (strict) photo report_00 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Both (strict) photo report_00 (A): flagged Platelet Count: unit None≠'lakh/cumm'
- Both (strict) photo report_01 (B): flagged Triglycerides: value 16.0≠76
- Both (strict) photo report_01 (B): flagged HbA1c: low 40.0≠4.0, high 56.0≠5.6
- Both (strict) photo report_01 (B): flagged Total T4: unit None≠'µg/dL', low None≠5.1, high None≠14.1
- Both (strict) photo report_04 (A): flagged Platelet Count: unit None≠'lakh/cumm'
- Both (strict) photo report_04 (A): flagged Urea: value 2.0≠52
- Both (strict) photo report_05 (B): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (strict) photo report_05 (B): missed HbA1c
- Both (strict) photo report_08 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Both (strict) photo report_09 (B): missed HbA1c
- Both (strict) photo report_09 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (strict) photo report_09 (B): flagged RBC Count: unit None≠'million/cumm'
- Both (strict) photo report_12 (A): flagged SGOT (AST): value 1.0≠41
- Both (strict) photo report_14 (C): flagged Total T4: low None≠5.1, high None≠14.1
- Both (strict) photo report_15 (D): flagged Total T4: unit 'ng/dL'≠'µg/dL'
- Both (strict) photo report_15 (D): flagged Total T3: value 68.0≠89
- Both (strict) photo report_16 (A): flagged Haemoglobin: value 16.1≠15.1
- Both (strict) photo report_17 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (strict) photo report_18 (C): flagged Total T3: unit None≠'ng/dL'
- Both (strict) photo report_18 (C): flagged Urea: unit None≠'mg/dL'
- Both (strict) photo report_21 (B): flagged HbA1c: value 40.0≠4.0, low 40.0≠4.0, high 56.0≠5.6
- Both (strict) photo report_22 (C): flagged TSH: unit None≠'µIU/mL'
- Both (strict) photo report_23 (D): flagged Vitamin B12: high 9300.0≠900
- Both (lenient) photo report_00 (A): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) photo report_00 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Both (lenient) photo report_00 (A): flagged Platelet Count: unit None≠'lakh/cumm'
- Both (lenient) photo report_01 (B): flagged Triglycerides: value 16.0≠76
- Both (lenient) photo report_01 (B): flagged HbA1c: low 40.0≠4.0, high 56.0≠5.6
- Both (lenient) photo report_01 (B): flagged Total T4: unit None≠'µg/dL', low None≠5.1, high None≠14.1
- Both (lenient) photo report_04 (A): flagged Platelet Count: unit None≠'lakh/cumm'
- Both (lenient) photo report_04 (A): flagged Urea: value 2.0≠52
- Both (lenient) photo report_05 (B): flagged Total T4: unit 'g/dL'≠'µg/dL'
- Both (lenient) photo report_05 (B): missed HbA1c
- Both (lenient) photo report_08 (A): flagged Total T4: low None≠5.1, high None≠14.1
- Both (lenient) photo report_09 (B): missed HbA1c
- Both (lenient) photo report_09 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (lenient) photo report_09 (B): flagged RBC Count: unit None≠'million/cumm'
- Both (lenient) photo report_12 (A): flagged SGOT (AST): value 1.0≠41
- Both (lenient) photo report_14 (C): flagged Total T4: low None≠5.1, high None≠14.1
- Both (lenient) photo report_15 (D): flagged Total T4: unit 'ng/dL'≠'µg/dL'
- Both (lenient) photo report_15 (D): flagged Total T3: value 68.0≠89
- Both (lenient) photo report_16 (A): flagged Haemoglobin: value 16.1≠15.1
- Both (lenient) photo report_17 (B): flagged Vitamin B12: unit None≠'pg/mL'
- Both (lenient) photo report_18 (C): flagged Total T3: unit None≠'ng/dL'
- Both (lenient) photo report_18 (C): flagged Urea: unit None≠'mg/dL'
- Both (lenient) photo report_21 (B): flagged HbA1c: value 40.0≠4.0, low 40.0≠4.0, high 56.0≠5.6
- Both (lenient) photo report_22 (C): flagged TSH: unit None≠'µIU/mL'
- Both (lenient) photo report_23 (D): flagged Vitamin B12: high 9300.0≠900
