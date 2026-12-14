"""How medicines are named in India, and reading the composition printed on a strip.

These are names for the same substance (WHO/British names used in India against US names),
not medicine information. Indian brand names are not here: there is no verified source for them.
"""

import re

US_NAME = {
    "paracetamol": "acetaminophen", "salbutamol": "albuterol", "levosalbutamol": "levalbuterol", "glibenclamide": "glyburide",
    "adrenaline": "epinephrine", "noradrenaline": "norepinephrine", "frusemide": "furosemide", "lignocaine": "lidocaine",
    "pethidine": "meperidine", "rifampicin": "rifampin", "ciclosporin": "cyclosporine", "thyroxine": "levothyroxine",
    "thyroxine sodium": "levothyroxine", "amoxycillin": "amoxicillin", "cefalexin": "cephalexin", "aciclovir": "acyclovir",
    "mesalazine": "mesalamine", "glyceryl trinitrate": "nitroglycerin", "isoprenaline": "isoproterenol",
    "chlorphenamine": "chlorpheniramine", "colecalciferol": "cholecalciferol", "vitamin d3": "cholecalciferol",
    "beclometasone": "beclomethasone", "amfetamine": "amphetamine", "sulphasalazine": "sulfasalazine",
}
# What the screen should call a substance that US sources name differently.
INDIAN_NAME = {
    "acetaminophen": "paracetamol", "albuterol": "salbutamol", "levalbuterol": "levosalbutamol", "glyburide": "glibenclamide",
    "epinephrine": "adrenaline", "norepinephrine": "noradrenaline", "meperidine": "pethidine", "rifampin": "rifampicin",
}

NOISE = re.compile(
    r"(?i)\b(composition|each|film[- ]coated|gastro[- ]resistant|uncoated|enteric[- ]coated|sustained|prolonged|extended|modified|release|"
    r"tablets?|capsules?|syrup|suspension|injection|drops|gel|cream|ointment|contains?|colou?rs?|excipients?|q\.?s\.?|"
    r"IP|BP|USP|Ph\.?\s?Eur|SR|XR|ER)\b"
)
STRENGTH = re.compile(r"(?i)\d+(?:[.,]\d+)*\s*(?:mcg|µg|mg|gm|g|ml|i\.?u\.?|%|w/[vw])(?:\s*(?:/|per)\s*\d*(?:\.\d+)?\s*(?:ml|g))?")


def us_name(name: str) -> str:
    return US_NAME.get(" ".join(name.lower().split()), name)


def plain_name(text: str) -> str:
    """'Tab. Paracetamol 650' -> 'Paracetamol': the strength and dose form are not part of the name."""
    name = re.sub(r"(?i)^\s*(?:tab|tablet|cap|capsule|syp|syrup|inj)\b\.?\s*", "", text)
    name = STRENGTH.sub(" ", name)
    name = re.sub(r"(?i)\b(?:tablets?|capsules?|syrup|injection|drops|IP|BP|USP)\b", " ", name)
    name = re.sub(r"(?<!\b[bB])\s+\d{2,4}\s*$", "", name.rstrip())
    return " ".join(name.split()) or text.strip()


def looks_like_composition(text: str) -> bool:
    return bool(re.search(r"\+|(?i:\bcomposition\b|\bcontains\b)|\b(?:IP|BP|USP)\b|\d\s*(?i:mg|mcg|µg)\b", text))


def ingredients(text: str) -> list[str]:
    """'Paracetamol IP 650 mg + Caffeine IP 50mg' -> ['Paracetamol', 'Caffeine']."""
    if not looks_like_composition(text):
        return [text.strip()]
    # "Amlodipine besilate eq. to Amlodipine 5 mg": the substance after "eq. to" is the one to look up.
    text = re.sub(r"(?i)[^+,;\n]*?\b(?:eq\.?\s*to|equivalent\s+to)\s+", " ", re.sub(r"\([^)]*\)", " ", text))
    out = []
    for part in re.split(r"\+|,(?!\d)|;|\n|(?i:\band\b)|&", STRENGTH.sub(" ", text)):
        name = " ".join(re.sub(r"[^A-Za-z0-9\- ]", " ", NOISE.sub(" ", part)).split()).strip(" -")
        name = re.sub(r"(?i)^(?:of\s+)+|(?:\s+of)+$", "", name)
        if len(name) > 2 and not name.isdigit() and name.lower() not in (n.lower() for n in out):
            out.append(name)
    return out[:8]
