"""A short list of very common Indian brand names and the ingredients they are sold with.

This list was written by hand from general knowledge. It is NOT an official or verified source, and a brand can be
sold with different ingredients in different versions (for example "-D", "-SR", "Plus"). So a match is shown as
"usually contains ..." and the person is told to check the composition printed on the strip.
A brand with several versions is left out on purpose.
"""

import re

BRANDS: dict[str, list[str]] = {
    "dolo": ["paracetamol"], "crocin": ["paracetamol"], "calpol": ["paracetamol"],
    "combiflam": ["ibuprofen", "paracetamol"],
    "pan": ["pantoprazole"], "pantocid": ["pantoprazole"], "pantop": ["pantoprazole"],
    "omez": ["omeprazole"],
    "augmentin": ["amoxicillin", "clavulanate"],
    "azithral": ["azithromycin"], "azee": ["azithromycin"],
    "glycomet": ["metformin"],
    "ecosprin": ["aspirin"], "disprin": ["aspirin"],
    "atorva": ["atorvastatin"], "storvas": ["atorvastatin"],
    "telma": ["telmisartan"],
    "amlokind": ["amlodipine"], "amlong": ["amlodipine"],
    "thyronorm": ["levothyroxine"], "eltroxin": ["levothyroxine"], "thyrox": ["levothyroxine"],
    "cetzine": ["cetirizine"], "okacet": ["cetirizine"],
    "allegra": ["fexofenadine"],
    "montair": ["montelukast"],
    "shelcal": ["calcium carbonate", "cholecalciferol"],
    "limcee": ["ascorbic acid"],
    "metrogyl": ["metronidazole"],
    "ciplox": ["ciprofloxacin"], "cifran": ["ciprofloxacin"],
    "voveran": ["diclofenac"], "brufen": ["ibuprofen"],
}

_NOISE = re.compile(r"\b(tablets?|tabs?|capsules?|caps?|syrup|injection|gel|ointment|cream|drops?)\b|\d+(\.\d+)?\s*(mg|mcg|g|ml|iu)?")


def key(name: str) -> str:
    """'Dolo 650 mg tablet' -> 'dolo'."""
    return re.sub(r"[^a-z]", "", _NOISE.sub(" ", str(name).lower()))


def lookup(name: str) -> list[str] | None:
    return BRANDS.get(key(name))
