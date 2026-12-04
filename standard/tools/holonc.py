#!/usr/bin/env python3
"""holonc: the reference compiler of the holon declaration, version 0 (standard/HOLON-DECL.md) and of the Holon Situation Language, version 0 (standard/HSL-DRAFT.md).

It reads the closed vocabularies (standard/vocabulary.json) and every declaration in the
registry (standard/registry/*.json) and gives each declaration ONE answer:

    holds               every check held and everything it cites is held here
    pending             every check held, but it cites evidence or an engine that is not held
                        here, or it stands on a declaration that is pending
    fails               with the SET of every failing check's token, sorted

The answer does not depend on the order of the checks. They run in two phases. Phase A is
shape: members, types, ids and closed vocabularies. A declaration that fails phase A is
it fails with phase A's tokens alone, because nothing more can be read from it safely. Phase
B is meaning: every check runs, and every failure is collected. It executes nothing a
declaration names, and reads no path outside the repository.

    python3 standard/tools/holonc.py                  check the registry; exit 1 if any fails
    python3 standard/tools/holonc.py --vectors        the known answers (standard/vectors/*.json):
                                                      each file states what it expects, and every
                                                      refusal token of the vocabulary must be
                                                      expected by at least one vector
    python3 standard/tools/holonc.py --write          regenerate standard/HOLONS.md
    python3 standard/tools/holonc.py --check          fail if standard/HOLONS.md is stale
    python3 standard/tools/holonc.py --ladder FILE    also check the ENGINE against the registry;
                                                      FILE is the output of
                                                      `cargo run -p holon-draw-ladder --example rungs_dump`
    python3 standard/tools/holonc.py --json           print the answers as one JSON document

A statement is a declaration of ciris/holon-decl/0 (checked as before), or a thing, a cut or a stake of ciris/hsl/0 (standard/HSL-DRAFT.md,
standard/hsl.cddl). Each statement of a register gets one answer. HOLONC_REGISTRY_DIR and HOLONC_VECTORS_DIR, when set, point a test at
another directory.

Only the Python standard library is used.
"""

import argparse
import hashlib
import json
import math
import os
import pathlib
import re
import sys
from fractions import Fraction

HERE = pathlib.Path(__file__).resolve().parent
STD = HERE.parent
REPO = STD.parent
# The register and the known answers are read from standard/registry/ and standard/vectors/. A test MAY point these at another directory:
# HOLONC_REGISTRY_DIR, HOLONC_VECTORS_DIR. Unset, nothing changes.
REGISTRY = pathlib.Path(os.environ["HOLONC_REGISTRY_DIR"]).resolve() if os.environ.get("HOLONC_REGISTRY_DIR") else STD / "registry"
SPEC = "ciris/holon-decl/0"
HSL = "ciris/hsl/0"
ID = re.compile(r"[a-z][a-z0-9]*(_[a-z0-9]+)*(\.[a-z][a-z0-9]*(_[a-z0-9]+)*)*")
SHA = re.compile(r"[0-9a-f]{64}")
DEC = re.compile(r"-?[0-9]+(\.[0-9]+)?")  # a decimal numeral, written as text so that a checker reads it exactly
DATE = re.compile(r"[0-9]{4}-[0-9]{2}-[0-9]{2}")
TEXT = re.compile(r"[^\n\r]*[^ \t\r\n][^\n\r]*")  # one line, not only white space: text1 of holon_decl.cddl
GATE = re.compile(r'\bok "([^"$]+)"')  # a gate is the whole message of an ok line of engine/ci-gates.sh


# ---------------------------------------------------------------- phase A: shape
# A shape is: ("str",) a non-empty string; ("id",); ("int",); ("num",) a finite number >= 0;
# ("anynum",) a finite number; ("word", vocabulary); ("list", shape, least length);
# ("map", {member: (shape, required)}); ("dict", shape) a map whose every key is an id and every value fits shape;
# ("one", [shapes]) the first that fits; ("sha",); ("date",).
def shapes():
    ref = ("one", [("map", {"path": (("str",), True), "note": (("str",), False), "quote": (("str",), False)}),
                   ("map", {"external": (("str",), True), "edition": (("str",), False)})])
    evid = ("one", [("map", {"path": (("str",), True), "sha256": (("sha",), False), "quote": (("str",), False)}),
                    ("map", {"external": (("str",), True)}),
                    ("map", {"gate": (("str",), True)}),
                    # a file held elsewhere, named by its digest; the repository and commit are a hint for finding it
                    ("map", {"digest": (("sha",), True), "name": (("str",), True), "repository": (("str",), False), "commit": (("str",), False)}),
                    # a check that was run: the command, its inputs by digest, and the line it printed
                    ("map", {"run": (("str",), True), "inputs": (("list", ("one", [("map", {"digest": (("sha",), True), "name": (("str",), True)}),
                                                         # a whole source tree, named by its git commit id (not a sha256: said, not checked)
                                                         ("map", {"tree": (("str",), True), "repository": (("str",), True)})]), 1), True),
                             "printed": (("str",), True), "repository": (("str",), False), "commit": (("str",), False)})])
    budget = ("one", [("map", {"quantity": (("str",), True), "bound": (("num",), True), "unit": (("word", "budget_unit"), True)}),
                      # exact: the need is agreement with a stated reference over stated cases, not a bound
                      ("map", {"quantity": (("str",), True), "agrees_with": (("str",), True), "over": (("str",), True)})])
    consumer = ("map", {"id": (("str",), True), "kind": (("word", "consumer"), True), "budget": (budget, False),
                        "holon": (("id",), False), "stated": (ref, False), "pin": (("str",), False)})
    view = ("map", {"id": (("str",), True), "reads": (("str",), True), "consumers": (("list", consumer, 0), True),
                    "status": (("word", "status"), False), "evidence": (("list", evid, 1), False),
                    # what the view is checked AGAINST, where that definition is itself proved or model-checked
                    "specification": (("map", {"status": (("word", "status"), True), "states": (("str",), True),
                                               "evidence": (("list", evid, 1), True)}), False)})
    plant = ("map", {"what": (("str",), True), "planted": (("int",), True), "caught": (("int",), True), "evidence": (("list", evid, 1), False)})
    part = ("map", {"id": (("str",), True), "what": (("str",), True), "status": (("word", "status"), True), "source": (("list", ref, 1), False)})
    cert = ("map", {
        "kind": (("word", "certificate"), True),
        "for": (("map", {"view": (("str",), True), "consumer": (("str",), True)}), False),
        "bound": (("map", {"value": (("anynum",), True), "unit": (("word", "budget_unit"), True)}), False),
        "basis": (("word", "basis"), False),
        "evidence": (("list", evid, 0), False),
        "parts": (("map", {
            "section_law": (("map", {"evidence": (("list", evid, 0), True)}), False),
            "transport_cost": (("map", {"evidence": (("list", evid, 0), True),
                                        "reference": (("map", {"path": (("str",), True), "sha256": (("sha",), True), "frozen_at": (("date",), True)}), False)}), False),
        }), False),
    })
    draw = ("map", {"marks": (("list", ("word", "mark"), 0), True), "label": (("str",), True),
                    "join_below": (("word", "join"), False), "join_above": (("word", "join"), False),
                    "fade_owed": (("str",), False), "rung": (("str",), False),
                    "span_z": (("list", ("anynum",), 2, 2), False)})
    return ("map", {
        "spec": (("str",), True), "id": (("id",), True), "name": (("str",), True), "plain": (("str",), True),
        "status": (("word", "status"), True), "standing": (("word", "standing"), True),
        "carrier": (("map", {"state": (("str",), True), "unit_log10_m": (("int",), False)}), True),
        "step": (("map", {"kind": (("word", "step"), True), "engine": (("str",), False), "engine_external": (("str",), False)}), True),
        "below": (("list", ("map", {"id": (("id",), True), "relation": (("word", "relation"), True), "basis": (ref, False)}), 0), True),
        "depicts": (("map", {"id": (("id",), True)}), False),
        "parts": (("list", part, 1), False),
        "source": (("list", ref, 1), False),
        "views": (("list", view, 0), True),
        "regime": (("str",), False),
        "budget_window": (("one", [("list", ("num",), 2, 2), ("word", "window")]), False),
        "row": (("map", {"path": (("str",), True), "quote": (("str",), True)}), False),
        "remainder": (("str",), False),
        "certificate": (cert, True),
        "carried_by": (("str",), False),
        "tested_against": (("list", ("str",), 1), False),
        "drops": (("list", ("map", {"what": (("str",), True), "price": (("str",), True), "closed": (("str",), False)}), 1), False),
        "kill": (("map", {"text": (("str",), True), "stated_at": (("date",), True)}), False),
        "draw": (draw, False),
        "price": (("map", {"for": (("map", {"view": (("str",), True), "consumer": (("str",), True)}), True),
                           "value": (("anynum",), True), "se": (("num",), False), "null": (("list", ("anynum",), 1), False),
                           "unit": (("word", "budget_unit"), True), "reads": (("word", "price_reading"), True),
                           "evidence": (("list", evid, 1), True)}), False),
        "evidence": (("list", evid, 1), False),
        "plants": (("list", plant, 1), False),
        # added 2026-11-29: the numbers a declaration states (name -> value, unit, source) and its rules in plain words
        "parameters": (("dict", ("map", {"value": (("anynum",), True), "unit": (("str",), True), "source": (ref, True)})), False),
        "rules": (("list", ("str",), 1), False),
        "not_claimed": (("list", ("str",), 1), False),
        "owed": (("list", ("str",), 1), False),
    })


# ciris/hsl/0 adds: ("bool",); ("dec",) a decimal numeral as text; ("digest",) { alg, value }; ("value",) a number or an exact value;
# ("tag", member, vocabulary, {word: map shape}) the word of `member` chooses the shape.
EXACT = ("map", {"field": (("word", "exact_field"), True), "coefficients": (("list", ("int",), 1), True),
                 "denominator": (("int",), True), "enclosure": (("list", ("dec",), 2, 2), True)})


def shapes_hsl():
    """The shapes of the three files of ciris/hsl/0 (standard/hsl.cddl): thing, cut, stake."""
    S, ID_ = ("str",), ("id",)
    ref = ("one", [("map", {"path": (S, True), "note": (S, False), "quote": (S, False)}),
                   ("map", {"external": (S, True), "edition": (S, False)})])
    cut = {"cut": ((ID_), False)}  # an evidence item MAY carry the id of the cut it was taken under
    evid = ("one", [("map", {"path": (S, True), "digest": (("digest",), False), "quote": (S, False), **cut}),
                    ("map", {"external": (S, True), **cut}),
                    ("map", {"gate": (S, True), **cut}),
                    ("map", {"digest": (("digest",), True), "name": (S, True), "repository": (S, False), "commit": (S, False), **cut}),
                    ("map", {"run": (S, True),
                             "inputs": (("list", ("one", [("map", {"digest": (("digest",), True), "name": (S, True)}),
                                                          ("map", {"tree": (S, True), "repository": (S, True)})]), 1), True),
                             "printed": (S, True), "repository": (S, False), "commit": (S, False), **cut})])
    budget = ("one", [("map", {"quantity": (S, True), "bound": (("num",), True), "unit": (("word", "budget_unit"), True)}),
                      ("map", {"quantity": (S, True), "agrees_with": (S, True), "over": (S, True)})])
    set_budget = ("map", {"quantity": (S, True), "bound": (("num",), True), "unit": (("word", "budget_unit"), True)})
    viewref = ("one", [S, ("map", {"holon": (ID_, True), "view": (S, True)})])
    reader = ("map", {"id": (S, True), "kind": (("word", "consumer"), True), "budget": (budget, False),
                      "holon": (ID_, False), "stated": (ref, False), "pin": (S, False),
                      "reads": (("list", viewref, 1), True), "drops": (("list", viewref, 1), False),
                      "position": (("map", {"cycle": (S, True), "at": (("int",), True)}), False),
                      "acts": (("word", "acts"), False)})
    order = ("map", {"among": (("word", "order_among"), False), "sequence": (("list", S, 1), False),
                     "step": (("word", "order_step"), False), "evidence": (("list", evid, 1), False)})
    joint = ("map", {"is": (("word", "joint"), True), "holds": (S, False), "measured_by": (S, False),
                     "value": (("value",), False), "unit": (("word", "budget_unit"), False),
                     "accounted_by": (("list", ID_, 1), False), "evidence": (("list", evid, 1), False)})
    read = ("map", {"id": (S, True), "cut": (("one", [ID_, ("map", {"digest": (("digest",), True), "name": (S, True)})]), False),
                    "readers": (("list", reader, 0), True), "order": (order, False), "joint": (joint, True), "budget": (set_budget, False)})
    view = ("map", {"id": (S, True), "reads": (S, True), "status": (("word", "status"), False), "evidence": (("list", evid, 1), False),
                    "specification": (("map", {"status": (("word", "status"), True), "states": (S, True),
                                               "evidence": (("list", evid, 1), True)}), False)})
    plant = ("map", {"what": (S, True), "planted": (("int",), True), "caught": (("int",), True), "evidence": (("list", evid, 1), False)})
    part = ("map", {"id": (S, True), "what": (S, True), "status": (("word", "status"), True), "source": (("list", ref, 1), False)})
    cert = ("map", {
        "kind": (("word", "certificate"), True),
        "for": (("map", {"read": (S, True), "of": (("word", "for_of"), True), "reader": (S, False)}), False),
        "bound": (("map", {"value": (("value",), True), "unit": (("word", "budget_unit"), True)}), False),
        "basis": (("word", "basis"), False),
        "evidence": (("list", evid, 0), False),
        "parts": (("map", {
            "section_law": (("map", {"evidence": (("list", evid, 0), True)}), False),
            "transport_cost": (("map", {"evidence": (("list", evid, 0), True),
                                        "reference": (("map", {"path": (S, True), "digest": (("digest",), True), "frozen_at": (("date",), True)}), False)}), False),
        }), False),
        "stake": (ID_, False),
    })
    reach = ("tag", "kind", "reach", {
        "cone": ("map", {"kind": (("word", "reach"), True), "size": (("num",), True), "unit": (("word", "budget_unit"), True),
                         "per": (("word", "budget_unit"), True), "basis": (ref, False)}),
        "unbounded": ("map", {"kind": (("word", "reach"), True), "basis": (ref, False)}),
        "not_stated": ("map", {"kind": (("word", "reach"), True)}),
    })
    draw = ("map", {"marks": (("list", ("word", "mark"), 0), True), "label": (S, True),
                    "join_below": (("word", "join"), False), "join_above": (("word", "join"), False),
                    "fade_owed": (S, False), "rung": (S, False), "span_z": (("list", ("anynum",), 2, 2), False)})
    thing = ("map", {
        "spec": (S, True), "statement": (("word", "statement"), False),
        "id": (ID_, True), "name": (S, True), "plain": (S, True),
        "status": (("word", "status"), True), "standing": (("word", "standing"), True),
        "carrier": (("map", {"state": (S, True), "unit_log10_m": (("int",), False)}), True),
        "step": (("map", {"kind": (("word", "step"), True), "engine": (S, False), "engine_external": (S, False)}), True),
        "below": (("list", ("map", {"id": (ID_, True), "relation": (("word", "relation"), True), "basis": (ref, False), "reach": (reach, False)}), 0), True),
        "depicts": (("map", {"id": (ID_, True)}), False),
        "parts": (("list", part, 1), False), "source": (("list", ref, 1), False),
        "views": (("list", view, 0), True), "reads": (("list", read, 0), True),
        "regime": (S, False),
        "budget_window": (("one", [("list", ("num",), 2, 2), ("word", "window")]), False),
        "row": (("map", {"path": (S, True), "quote": (S, True)}), False),
        "remainder": (S, False),
        "certificates": (("list", cert, 1), True),
        "carried_by": (S, False), "tested_against": (("list", S, 1), False),
        "drops": (("list", ("map", {"what": (S, True), "price": (S, True), "closed": (S, False)}), 1), False),
        "kill": (("map", {"text": (S, True), "stated_at": (("date",), True)}), False),
        "draw": (draw, False),
        "price": (("map", {"for": (("map", {"read": (S, True), "reader": (S, True)}), True),
                           "value": (("value",), True), "se": (("num",), False), "null": (("list", ("anynum",), 1), False),
                           "unit": (("word", "budget_unit"), True), "reads": (("word", "price_reading"), True),
                           "evidence": (("list", evid, 1), True), "stake": (ID_, False)}), False),
        "evidence": (("list", evid, 1), False),
        "plants": (("list", plant, 1), False),
        "parameters": (("dict", ("map", {"value": (("value",), True), "unit": (S, True), "source": (ref, True)})), False),
        "rules": (("list", S, 1), False), "not_claimed": (("list", S, 1), False), "owed": (("list", S, 1), False),
    })
    base = {"spec": (S, True), "statement": (("word", "statement"), True), "id": (ID_, True), "name": (S, True), "plain": (S, True),
            "not_claimed": (("list", S, 1), False), "owed": (("list", S, 1), False)}

    def cutmap(kind, **owes):
        m = {**base, "kind": (("word", "cut_kind"), True), "default": (("bool",), False),
             "cycles": (("list", ("map", {"id": (S, True), "length": (("int",), True), "unit": (S, True)}), 1), False),
             "groups": (("map", {"cycle": (S, True), "parts": (("list", ("list", ("int",), 1), 1), True)}), False),
             "version": (S, False), "definition": (("list", evid, 1), False), "source": (("list", ref, 1), False),
             "shares_with": (("map", {"cut": (ID_, True), "evidence": (("list", evid, 1), True)}), False)}
        for name in owes["required"]:
            m[name] = (m[name][0], True)
        return ("map", m)

    cuts = ("tag", "kind", "cut_kind", {"grouping": cutmap("grouping", required=("cycles", "groups", "definition")),
                                        "policy": cutmap("policy", required=("version", "definition")),
                                        "frame": cutmap("frame", required=("source",))})
    stake = ("map", {**base, "stake": (("map", {"path": (S, True), "digest": (("digest",), True)}), True),
                     "frozen_at": (("date",), True),
                     "amendments": (("list", ("map", {"path": (S, True), "digest": (("digest",), True), "at": (("date",), True)}), 1), False),
                     "branches": (("list", ("map", {"id": (S, True), "line": (S, False), "says": (S, True)}), 1), True),
                     "for": (("list", ("map", {"holon": (ID_, True), "read": (S, False)}), 1), False),
                     "state": (("word", "stake_state"), True),
                     "read": (("map", {"branches": (("list", S, 1), True), "at": (("date",), True), "evidence": (("list", evid, 1), True)}), False)})
    return {"thing": thing, "cut": cuts, "stake": stake}


def fits(x, shape, V, where, fail):
    """Check x against shape, reporting through fail(token, why). True when it fits."""
    k = shape[0]
    ok = True
    if k == "str":
        ok = isinstance(x, str) and TEXT.fullmatch(x) is not None
    elif k == "id":
        if not isinstance(x, str):
            ok = False
        elif not ID.fullmatch(x):
            fail("id_malformed", f"{where}: {x!r}")
            return False
    elif k == "sha":
        ok = isinstance(x, str) and SHA.fullmatch(x) is not None
    elif k == "date":
        ok = isinstance(x, str) and DATE.fullmatch(x) is not None
    elif k == "int":
        ok = isinstance(x, int) and not isinstance(x, bool)
    elif k in ("num", "anynum"):
        try:
            ok = isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(float(x)) and (k == "anynum" or x >= 0)
        except OverflowError:
            ok = False
    elif k == "word":
        if not isinstance(x, str):
            ok = False
        elif x not in V[shape[1]]:
            fail("vocabulary_unregistered", f"{where}: {x!r} is not in the {shape[1]} vocabulary")
            return False
    elif k == "list":
        if not isinstance(x, list) or len(x) < shape[2] or (len(shape) > 3 and len(x) > shape[3]):
            ok = False
        else:
            return all([fits(e, shape[1], V, f"{where}[{i}]", fail) for i, e in enumerate(x)])
    elif k == "map":
        if not isinstance(x, dict):
            ok = False
        else:
            good = True
            for name, (_, required) in shape[1].items():
                if required and name not in x:
                    fail("member_missing", f"{where}.{name} is absent")
                    good = False
            for name in x:
                if name not in shape[1]:
                    fail("member_unexpected", f"{where}.{name}")
                    good = False
                elif not fits(x[name], shape[1][name][0], V, f"{where}.{name}", fail):
                    good = False
            return good
    elif k == "dict":
        if not isinstance(x, dict) or not x:
            ok = False
        else:
            return all([fits(key, ("id",), V, f"{where} key", fail) and fits(v, shape[1], V, f"{where}.{key}", fail)
                        for key, v in x.items()])
    elif k == "bool":
        ok = isinstance(x, bool)
    elif k == "dec":
        ok = isinstance(x, str) and DEC.fullmatch(x) is not None
    elif k == "digest":
        # ciris/hsl/0: { alg, value }. An alg that is not registered is its own token; a registered one owes a well-formed value
        if not isinstance(x, dict):
            ok = False
        else:
            good = True
            for name in ("alg", "value"):
                if name not in x:
                    fail("member_missing", f"{where}.{name} is absent")
                    good = False
            for name in x:
                if name not in ("alg", "value"):
                    fail("member_unexpected", f"{where}.{name}")
                    good = False
            if "alg" in x:
                if not isinstance(x["alg"], str) or not TEXT.fullmatch(x["alg"]):
                    fail("type_wrong", f"{where}.alg is not a well-formed str")
                    good = False
                elif x["alg"] not in V["digest_alg"]:
                    fail("digest_alg_unregistered", f"{where}.alg: {x['alg']!r} is not a registered algorithm")
                    good = False
                elif "value" in x and not (isinstance(x["value"], str) and SHA.fullmatch(x["value"])):
                    fail("type_wrong", f"{where}.value is not 64 lower-case hexadecimal digits")
                    good = False
            return good
    elif k == "value":
        # a finite number, or an exact value { field, coefficients, denominator, enclosure } (HSL-DRAFT 5.10.1)
        if not isinstance(x, dict):
            return fits(x, ("anynum",), V, where, fail)
        good = fits(x, EXACT, V, where, fail)
        if good:
            c, den = x["coefficients"], x["denominator"]
            if len(c) != {"q": 1, "q_sqrt2": 2}[x["field"]]:
                fail("type_wrong", f"{where}: a value of field {x['field']} has {len(c)} coefficients")
                good = False
            if den <= 0:
                fail("type_wrong", f"{where}.denominator is not above zero")
                good = False
            elif math.gcd(den, *c) != 1:
                fail("type_wrong", f"{where}: the coefficients and the denominator share a common factor")
                good = False
        return good
    elif k == "tag":
        # ("tag", member, vocabulary, {word: map shape}): the word of `member` chooses the shape
        if not isinstance(x, dict):
            ok = False
        elif shape[1] not in x:
            fail("member_missing", f"{where}.{shape[1]} is absent")
            return False
        elif not isinstance(x[shape[1]], str):
            ok = False
        elif x[shape[1]] not in V[shape[2]]:
            fail("vocabulary_unregistered", f"{where}.{shape[1]}: {x[shape[1]]!r} is not in the {shape[2]} vocabulary")
            return False
        else:
            return fits(x, shape[3][x[shape[1]]], V, where, fail)
    elif k == "one":
        reported = []
        for alt in shape[1]:
            if fits(x, alt, V, where, lambda t, w: reported.append((t, w))):
                return True
        # no alternative fits. A digest whose algorithm is not registered keeps its own token (ciris/hsl/0), and is not a bare type_wrong
        algs = [w for t, w in reported if t == "digest_alg_unregistered"]
        if algs:
            fail("digest_alg_unregistered", algs[0])
            return False
        ok = False
    if not ok:
        fail("type_wrong", f"{where} is not a well-formed {k}")
    return ok


# ---------------------------------------------------------------- phase B: meaning
def held(path, root):
    """The file a repository path names, or None: relative, inside the repository, a regular file."""
    if not isinstance(path, str) or path.startswith("/") or ".." in pathlib.PurePosixPath(path).parts:
        return None
    try:
        r = (root / path).resolve()
        r.relative_to(root.resolve())
    except (ValueError, OSError):
        return None
    return r if r.is_file() else None


QUOTE_MIN = 30  # characters, runs of white space counted as one: about a clause


def quoted(ref, where, root, fail):
    """A reference's quote must occur in its file, word for word (runs of white space count as one space), be at
    least QUOTE_MIN characters, and not start or end inside a word."""
    if "quote" in ref and "path" in ref:
        f = held(ref["path"], root)
        if f is not None:
            try:
                text = " ".join(f.read_text(encoding="utf-8").split())
            except (UnicodeDecodeError, OSError):
                text = ""
            q = " ".join(ref["quote"].split())
            if len(q) < QUOTE_MIN:
                fail("quote_fragment", f"{where}: a quotation of {len(q)} characters ({q!r}); at least {QUOTE_MIN} are needed")
                return
            at, whole = text.find(q), False
            while at >= 0 and not whole:
                before, after = text[at - 1:at], text[at + len(q):at + len(q) + 1]
                whole = not (q[0].isalnum() and before.isalnum()) and not (q[-1].isalnum() and after.isalnum())
                if not whole:
                    at = text.find(q, at + 1)
            if text.find(q) < 0:
                fail("quote_not_found", f"{where}: {ref['path']} does not contain {ref['quote']!r}")
            elif not whole:
                fail("quote_fragment", f"{where}: {ref['quote']!r} starts or ends inside a word of {ref['path']}")


def paths_cited(x):
    """Every repository path a declaration cites, wherever it sits."""
    if isinstance(x, dict):
        if isinstance(x.get("path"), str):
            yield x["path"]
        for v in x.values():
            yield from paths_cited(v)
    elif isinstance(x, list):
        for v in x:
            yield from paths_cited(v)


def evidence(items, where, status, root, gates, fail, waiting):
    if not items:
        fail("evidence_missing", f"{where}: no evidence")
        return
    for e in items:
        if "path" in e:
            f = held(e["path"], root)
            if f is None:
                fail("evidence_not_found", f"{where}: {e['path']!r} is not a file of this repository")
            elif "sha256" in e or "digest" in e:  # ciris/hsl/0 carries digest: { alg, value }; ciris/holon-decl/0 carries sha256
                h = hashlib.sha256()
                with open(f, "rb") as fh:
                    for chunk in iter(lambda: fh.read(1 << 20), b""):
                        h.update(chunk)
                if h.hexdigest() != (e["sha256"] if "sha256" in e else e["digest"]["value"]):
                    fail("evidence_digest", f"{where}: {e['path']} hashes to {h.hexdigest()}")
                quoted(e, where, root, fail)
            elif status == "measured":
                fail("evidence_undigested", f"{where}: {e['path']} is cited for a measured holon with no sha256")
            else:
                quoted(e, where, root, fail)
        elif "digest" in e:
            waiting.append(f"{where}: {e['name']} by digest, not held here")
        elif "run" in e:
            waiting.append(f"{where}: the run {e['run']!r}, not repeated here")
        elif "gate" in e:
            if e["gate"] not in gates:
                fail("gate_not_found", f"{where}: no gate of engine/ci-gates.sh says {e['gate']!r}")
        else:
            waiting.append(f"{where}: {e['external']}")


def shared_checks(d, world, root, gates, register, fail, waiting):
    """What a declaration of either spec owes alike: what it stands on, what its status owes, its engine, its checked views,
    its plants. Returns rel, the relation of each id below. (Moved out of meaning() unchanged.)"""
    status, standing, step = d["status"], d["standing"], d["step"]
    if register:
        for path in sorted(set(paths_cited(d))):
            if path.startswith(("standard/registry/", "standard/vectors/")):
                fail("self_cited", f"{path}: the register and the known answers' fixtures are evidence of nothing")

    # what it stands on
    rel = {}
    for b in d["below"]:
        rel[b["id"]] = b["relation"]
        if b["id"] not in world:
            fail("below_unresolved", f"below names {b['id']!r}, which no declaration carries")
        if b["relation"] in ("function", "shared_edge") and held(b.get("basis", {}).get("path"), root) is None:
            fail("relation_unbacked", f"below {b['id']}: a {b['relation']} relation cites no file of this repository as its basis")
        quoted(b.get("basis", {}), f"below {b['id']}", root, fail)
    if "depicts" in d and d["depicts"]["id"] not in world:
        fail("depicts_unresolved", f"depicts names {d['depicts']['id']!r}, which no declaration carries")

    # what the status owes
    if status in ("declared", "catalogue", "measured") and not d.get("source"):
        fail("source_missing", f"a {status} holon cites no source")
    for p in d.get("parts", []):
        if p["status"] in ("declared", "catalogue", "measured") and not p.get("source"):
            fail("source_missing", f"part {p['id']} is {p['status']} and cites no source")
    for s in d.get("source", []) + [s for p in d.get("parts", []) for s in p.get("source", [])]:
        if "path" in s and held(s["path"], root) is None:
            fail("source_not_found", f"source {s['path']!r} is not a file of this repository")
        quoted(s, "source", root, fail)
    for name, par in d.get("parameters", {}).items():
        s = par["source"]
        if "path" in s and held(s["path"], root) is None:
            fail("source_not_found", f"parameter {name}: {s['path']!r} is not a file of this repository")
        quoted(s, f"parameter {name}", root, fail)
    row = d.get("row")
    if row is not None:
        if held(row["path"], root) is None:
            fail("source_not_found", f"row {row['path']!r} is not a file of this repository")
        quoted(row, "row", root, fail)
    if standing == "recorded":
        if row is None:
            fail("row_missing", "a recorded row quotes no row of the record")
        cited = [s for s in d.get("source", []) if "path" in s and "quote" in s]
        if status == "measured" and not cited:
            fail("source_missing", "a recorded row that is measured cites no record with the words it rests on")
        elif status == "measured" and row is not None and all(s["path"] == row["path"] for s in cited):
            fail("source_not_record", f"a measured row cites only {row['path']}, the file its row is quoted from: a row is not its own record")
    if status == "wager" and "kill" not in d:
        fail("kill_missing", "a wager states no dated kill")
    if status == "simulated" and step["kind"] != "computed":
        fail("simulated_not_computed", f"status simulated with step.kind {step['kind']}")
    eng, ext = step.get("engine"), step.get("engine_external")
    if step["kind"] == "computed":
        if (eng is None) == (ext is None):
            fail("engine_missing", "a computed step names exactly one of engine and engine_external")
        elif eng is not None and held(eng, root) is None:
            fail("engine_missing", f"step.engine {eng!r} is not a file of this repository")
        elif ext is not None:
            waiting.append(f"step: {ext}")
    elif eng is not None or ext is not None:
        fail("engine_missing", f"a {step['kind']} step names an engine")

    # checked statuses, per view; a function; plants
    CHECKED = ("proved", "model_checked", "case_checked")
    has_run = lambda items: any("run" in e for e in items or [])
    for v in d["views"]:
        if v.get("status", status) in CHECKED and not has_run(v.get("evidence")) and not ("status" not in v and has_run(d.get("evidence"))):
            fail("check_unbacked", f"view {v['id']} is {v.get('status', status)} with no check run as evidence")
        if v.get("evidence"):
            evidence(v["evidence"], f"view {v['id']}", v.get("status", status), root, gates, fail, waiting)
        sp = v.get("specification")
        if sp is not None:
            if sp["status"] not in ("proved", "model_checked") or not has_run(sp["evidence"]):
                fail("specification_unbacked", f"view {v['id']}: a specification is proved or model_checked, with a check run as evidence")
            evidence(sp["evidence"], f"view {v['id']} specification", sp["status"], root, gates, fail, waiting)
    if status in CHECKED and not d["views"] and not has_run(d.get("evidence")):
        fail("check_unbacked", f"the holon is {status} with no check run as evidence")
    if d.get("evidence"):
        evidence(d["evidence"], "evidence", status, root, gates, fail, waiting)
    if standing == "function" and step["kind"] != "computed":
        fail("function_not_computed", f"standing function with step.kind {step['kind']}")
    for pl in d.get("plants", []):
        if pl["caught"] > pl["planted"] or pl["planted"] < 0 or pl["caught"] < 0:
            fail("plants_miscounted", f"{pl['what']}: {pl['caught']} caught of {pl['planted']} planted")
        if pl.get("evidence"):
            evidence(pl["evidence"], f"plants {pl['what']}", status, root, gates, fail, waiting)

    return rel


def draw_checks(d, world, rel, fail):
    """How it is drawn: the joins. (Moved out of meaning() unchanged.)"""
    status = d["status"]
    # how it is drawn
    draw = d.get("draw")
    if status == "illustration" and draw is None:
        fail("illustration_undrawn", "an illustration with no draw view, and so no label saying it is one")
    if draw is not None:
        if draw.get("join_below", "none") == "fade":
            if any(r == "theory_change" for r in rel.values()):
                fail("fade_across_theories", "a fade below across a theory_change")
            if any(r == "context" for r in rel.values()) and "fade_owed" not in draw:
                fail("fade_unbacked", "a fade below across a context relation, with no fade_owed saying what would make it honest")
        for b in d["below"]:
            ld = world.get(b["id"], {}).get("draw")
            if ld is not None and ld.get("join_above", "none") != draw.get("join_below", "none"):
                fail("join_disagrees", f"this joins below by {draw.get('join_below', 'none')} and {b['id']} joins above by {ld.get('join_above', 'none')}")


def meaning(d, world, root, gates, register=False):
    """Phase B on one well-shaped declaration. Returns (tokens, [why], [waiting on]).
    register: the declaration is one of the register, where the register and the known answers' fixtures are not evidence."""
    tokens, whys, waiting = set(), [], []

    def fail(token, why):
        tokens.add(token)
        whys.append(f"{token}: {why}")

    status, standing, step, cert = d["status"], d["standing"], d["step"], d["certificate"]
    kind = cert["kind"]
    rel = shared_checks(d, world, root, gates, register, fail, waiting)
    # views, consumers, budgets
    if standing == "medium" and not d["views"]:
        fail("medium_without_view", "a medium with no view")
    consumers, pairs = {}, {}
    for v in d["views"]:
        if not v["consumers"]:
            fail("view_without_consumer", f"view {v['id']} names no consumer")
        for c in v["consumers"]:
            if consumers.setdefault(c["id"], c["kind"]) != c["kind"]:
                fail("consumer_conflict", f"consumer {c['id']} is {consumers[c['id']]} in one view and {c['kind']} in another")
            pairs[(v["id"], c["id"])] = c
            b = c.get("budget")
            if c["kind"] == "dependent" and "pin" not in c:
                fail("consumer_unresolved", f"dependent consumer {c['id']} names no pin")
            if b and c["kind"] == "renderer" and b.get("unit") not in ("px", "level"):
                fail("budget_unit_mismatch", f"renderer {c['id']} budgets in {b['unit']}")
            if c["kind"] == "tier_above":
                above = world.get(c.get("holon"))
                if above is None or d["id"] not in [x["id"] for x in above["below"]]:
                    fail("consumer_unresolved", f"tier_above consumer {c['id']} names no declared holon that stands on this one")
            if c["kind"] in ("law", "target") and held(c.get("stated", {}).get("path"), root) is None:
                fail("consumer_unresolved", f"{c['kind']} consumer {c['id']} cites no file of this repository where it is stated")
            quoted(c.get("stated", {}), f"consumer {c['id']}", root, fail)

    # the certificate, and what it is a certificate FOR
    if status == "measured" and kind == "none" and standing != "recorded":
        fail("certificate_owed", "a measured holon with no certificate")
    if status == "illustration" and kind != "none":
        fail("illustration_certified", "an illustration carrying a certificate")
    if kind == "scene" and step["kind"] != "generated":
        fail("scene_not_generated", f"a scene certificate on a {step['kind']} holon")
    if kind in ("closure", "bound") and step["kind"] == "generated":
        fail("scene_not_generated", f"a generated holon holds a {kind} certificate; only the scene certificate describes it")
    if kind == "none":
        if any(k in cert for k in ("for", "bound", "basis", "evidence", "parts")):
            fail("certificate_unbound", "certificate.kind is none and it carries a certificate's members")
    else:
        f, bound = cert.get("for"), cert.get("bound")
        target = pairs.get((f["view"], f["consumer"])) if f else None
        if not f or not bound or "basis" not in cert or target is None:
            fail("certificate_unbound", "a certificate does not name a view and consumer of this holon, its bound, and whether that is a price or a realised cost")
        else:
            b = target.get("budget")
            if not b:
                fail("consumer_without_budget", f"the certificate is for {f['consumer']} on {f['view']}, which states no budget")
            elif "bound" not in b:
                # an exact budget: only a bound of zero meets it
                if bound["value"] != 0:
                    fail("certificate_exceeds_budget", f"{f['consumer']} needs agreement with {b['agrees_with']}; a bound of {bound['value']} is not zero")
            elif bound["value"] < 0:
                fail("bound_negative", f"a {kind} certificate's bound is {bound['value']}: a bound is not below zero (a price may be)")
            elif b["unit"] != bound["unit"] or (bound["value"] < b["bound"] if kind == "floor" else bound["value"] > b["bound"]):
                fail("certificate_exceeds_budget", f"the certificate's {bound['value']} {bound['unit']} does not meet the budget of {b['bound']} {b['unit']}")
        if "regime" not in d:
            fail("regime_missing", f"a {kind} certificate with no regime")
        if kind == "scene":
            parts = cert.get("parts", {})
            sl, tc = parts.get("section_law"), parts.get("transport_cost")
            if not sl or not tc or "reference" not in tc:
                fail("scene_certificate_incomplete", "a scene certificate needs a section law, a transport cost, and the frozen reference sample it is measured against")
            for name, part in (("section_law", sl), ("transport_cost", tc)):
                if part:
                    evidence(part["evidence"], f"certificate.parts.{name}", status, root, gates, fail, waiting)
            if tc and "reference" in tc:
                evidence([{k: tc["reference"][k] for k in ("path", "sha256")}], "certificate.parts.transport_cost.reference", status, root, gates, fail, waiting)
        else:
            evidence(cert.get("evidence"), "certificate", status, root, gates, fail, waiting)

    # the price: what a consumer's target loses when this block leaves, as a gate or a search read it. Never a cost.
    price = d.get("price")
    if price is not None:
        pf = price["for"]
        pt = pairs.get((pf["view"], pf["consumer"]))
        pb = pt.get("budget") if pt else None
        if standing not in ("tier", "sector", "recorded"):
            fail("price_contradicts_standing", f"a {standing} carries a price; only a tier, a sector or a recorded row does")
        if pt is None or not pb or "bound" not in pb or pb["unit"] != price["unit"]:
            fail("price_unbound", f"the price names {pf['consumer']} on {pf['view']}, which is not a consumer of this holon with a budget in {price['unit']}")
        else:
            # carried: the price clears the budget by two standard errors, and no null reaches the budget.
            # Anything else reads dropped: a price AT the budget, or within two standard errors above it, is dropped.
            lower = price["value"] - 2 * price.get("se", 0)
            carried = lower > pb["bound"] and all(n <= pb["bound"] for n in price.get("null", []))
            reading = "carried" if carried else "dropped"
            if price["reads"] != reading:
                fail("price_contradicts_standing", f"the price says {price['reads']}; {price['value']} less two standard errors is {lower:g} against a budget of "
                     f"{pb['bound']} {pb['unit']}, nulls {price.get('null', [])}: that reads {reading}")
            want = {"tier": "carried", "sector": "dropped"}.get(standing)
            if want and price["reads"] != want:
                fail("price_contradicts_standing", f"a {standing} whose price reads {price['reads']}")
            bw = d.get("budget_window")
            if isinstance(bw, list) and not bw[0] < pb["bound"] < bw[1]:
                fail("budget_outside_window", f"the budget of {pb['bound']} is not inside the window {bw} over which the carried set does not change")
        if "regime" not in d:
            fail("regime_missing", "a price with no regime")
        evidence(price["evidence"], "price", status, root, gates, fail, waiting)

    # what the standing owes: a tier is closed AND carried, a sector closed and NOT carried (TIERS.md, section 0)
    if standing in ("tier", "sector"):
        if kind != "closure":
            fail("tier_uncertified", f"a {standing} whose certificate is {kind}: it owes a closure certificate")
        if price is None:
            fail("price_missing", f"a {standing} with no price: carried or not carried is read from one")
    if standing == "tier":
        cb = d.get("carried_by")
        if cb not in consumers or (price is not None and price["for"]["consumer"] != cb):
            fail("tier_uncarried", f"carried_by {cb!r} is not the consumer its price is for")
        if "budget_window" not in d:
            fail("tier_window_unstated", "a tier that does not say whether its window was measured")
    elif "carried_by" in d:
        fail("carried_not_tier", f"a {standing} that says it is carried")
    t = d.get("tested_against")
    if standing == "sector":
        if not t or any(x not in consumers for x in t) or (price is not None and price["for"]["consumer"] not in t):
            fail("sector_untested", "a sector does not list the consumers of its views it was tested against, its price's among them")
    elif t is not None:
        fail("sector_untested", f"a {standing} lists tested_against, which is a sector's member")

    draw_checks(d, world, rel, fail)
    return tokens, whys, waiting


# ---------------------------------------------------------------- ciris/hsl/0: meaning
def sign_sqrt2(r, b):
    """The sign of r + b sqrt 2, for a Fraction r and an integer b, in integer arithmetic."""
    if b == 0:
        return (r > 0) - (r < 0)
    if r == 0:
        return 1 if b > 0 else -1
    if (r > 0) == (b > 0):
        return 1 if r > 0 else -1
    left, right = r * r, 2 * b * b  # opposite signs: the larger square wins; they are never equal for b != 0
    if left == right:
        return 0
    return (1 if r > 0 else -1) if left > right else (1 if b > 0 else -1)


def exact_in_enclosure(v):
    """True when the exact value (a + b sqrt 2) / d lies in [lo, hi]. lo and hi are decimal text, read as fractions; everything is
    integer arithmetic: the denominator is cleared and the sign of r + b sqrt 2 is decided by comparing squares."""
    lo, hi = Fraction(v["enclosure"][0]), Fraction(v["enclosure"][1])
    d, c = v["denominator"], v["coefficients"]
    a, b = c[0], (c[1] if v["field"] == "q_sqrt2" else 0)
    return sign_sqrt2(Fraction(a) - lo * d, b) >= 0 and sign_sqrt2(Fraction(a) - hi * d, b) <= 0


def side(v, which):
    """A number, for a comparison: a finite number as it is, an exact value by the end of its enclosure that is against the
    declarer ("hi" for an at-most bound, "lo" for a floor and for a price that must read carried)."""
    return Fraction(v["enclosure"][0 if which == "lo" else 1]) if isinstance(v, dict) else v


def exact_values(x):
    if isinstance(x, dict):
        if "enclosure" in x and "field" in x and "coefficients" in x:
            yield x
        for v in x.values():
            yield from exact_values(v)
    elif isinstance(x, list):
        for v in x:
            yield from exact_values(v)


def evidence_items(x):
    """Every item of evidence of a thing's certificates and price (and the lists they hold)."""
    return [e for e in (x.get("evidence") or [])] + [e for p in (x.get("parts") or {}).values() for e in p.get("evidence", [])]


def view_refs(entries, this):
    return [(this, e) if isinstance(e, str) else (e["holon"], e["view"]) for e in entries]


def meaning_hsl(d, world, cuts, stakes, defaults, root, gates, register, info):
    """Phase B on one well-shaped thing of ciris/hsl/0. Returns (tokens, [why], [waiting on]); info receives one line per read."""
    tokens, whys, waiting = set(), [], []

    def fail(token, why):
        tokens.add(token)
        whys.append(f"{token}: {why}")

    status, standing, step = d["status"], d["standing"], d["step"]
    rel = shared_checks(d, world, root, gates, register, fail, waiting)
    views = {v["id"]: v for v in d["views"]}
    certs = d["certificates"]
    if standing == "medium" and not d["views"]:
        fail("medium_without_view", "a medium with no view")

    # reach: how far influence from below extends, declared and never assumed
    for b in d["below"]:
        r = b.get("reach")
        if r is not None and r["kind"] == "cone":
            if held(r.get("basis", {}).get("path"), root) is None:
                fail("reach_unbacked", f"below {b['id']}: a cone reach cites no file of this repository as its basis")
            quoted(r.get("basis", {}), f"below {b['id']} reach", root, fail)
        elif r is not None and "basis" in r:
            quoted(r["basis"], f"below {b['id']} reach", root, fail)

    def cut_state(rec, label):
        """A named cut that fails fails the claim; one that is pending makes it pending."""
        if rec is None or rec["tokens"]:
            fail("cut_unresolved", f"{label} names a cut that no statement carries, or one that fails")
            return False
        if rec["waiting"]:
            waiting.append(f"{label}: the cut {rec['id']} is waiting")
        return True

    # reads: the cut, the readers as a set, the order, the joint
    readers, by_read, key_of, seen_ids, touched = {}, {}, {}, set(), set()
    for i, r in enumerate(d["reads"]):
        rid = r["id"]
        where = f"read {rid}"
        if rid in seen_ids:
            fail("id_duplicate", f"{where}: two reads of {d['id']} carry this id")
        seen_ids.add(rid)
        by_read.setdefault(rid, r)
        # the cut
        c, rec, key = r.get("cut"), None, None
        if c is None:
            if len(defaults) > 1:
                fail("cut_default_conflict", f"{where} takes the default cut, and {len(defaults)} cuts say default")
            elif not defaults:
                fail("cut_missing", f"{where} names no cut and the register declares no default")
            else:
                rec = cuts.get(defaults[0])
                key = ("id", defaults[0])
                if not cut_state(rec, where):
                    rec = None
        elif isinstance(c, str):
            rec, key = cuts.get(c), ("id", c)
            if not cut_state(rec, f"{where}, cut {c}"):
                rec = None
        else:
            rec = cuts["digest:" + c["digest"]["value"]] if ("digest:" + c["digest"]["value"]) in cuts else None
            if rec is not None:
                key = ("id", rec["id"])
                if not cut_state(rec, f"{where}, cut {c['name']}"):
                    rec = None
            else:
                key = ("digest", c["digest"]["value"])
                waiting.append(f"{where}: the cut {c['name']!r} by digest, not held here")
        key_of[i] = key
        cycles = {cy["id"]: cy["length"] for cy in rec["decl"].get("cycles", [])} if rec is not None else None
        cutdigest = rec["digest"] if rec is not None else (key[1] if key and key[0] == "digest" else None)
        # the readers
        ids = [x["id"] for x in r["readers"]]
        if not ids or len(set(ids)) != len(ids):
            fail("read_without_readers", f"{where}: readers is empty, or one id occurs twice")
        shown = [x["id"] for x in r["readers"] if x.get("acts") == "shown"]
        for x in r["readers"]:
            xid = x["id"]
            if readers.setdefault(xid, x["kind"]) != x["kind"]:
                fail("consumer_conflict", f"reader {xid} is {readers[xid]} in one read and {x['kind']} in another")
            b = x.get("budget")
            if x["kind"] == "dependent" and "pin" not in x:
                fail("consumer_unresolved", f"dependent reader {xid} names no pin")
            if b and x["kind"] == "renderer" and b.get("unit") not in ("px", "level"):
                fail("budget_unit_mismatch", f"renderer {xid} budgets in {b['unit']}")
            if x["kind"] == "tier_above":
                above = world.get(x.get("holon"))
                if above is None or d["id"] not in [y["id"] for y in above["below"]]:
                    fail("consumer_unresolved", f"tier_above reader {xid} names no declared holon that stands on this one")
            if x["kind"] in ("law", "target") and held(x.get("stated", {}).get("path"), root) is None:
                fail("consumer_unresolved", f"{x['kind']} reader {xid} cites no file of this repository where it is stated")
            quoted(x.get("stated", {}), f"reader {xid}", root, fail)
            seen_views = {}
            for tag, entries in (("reads", x["reads"]), ("drops", x.get("drops", []))):
                for h, v in view_refs(entries, d["id"]):
                    target = d if h == d["id"] else world.get(h)
                    if target is None or v not in [w["id"] for w in target["views"]]:
                        fail("read_view_unresolved", f"reader {xid} {tag} the view {v!r} of {h!r}, which no declared thing carries")
                    elif seen_views.setdefault((h, v), tag) != tag:
                        fail("read_view_unresolved", f"reader {xid} both reads and is kept from the view {v!r} of {h!r}")
                    if h == d["id"]:
                        touched.add(v)
            pos = x.get("position")
            if pos is not None and cycles is not None:
                length = cycles.get(pos["cycle"])
                if length is None or not 1 <= pos["at"] <= length:
                    fail("position_unresolved", f"reader {xid}: place {pos['at']} of the cycle {pos['cycle']!r} is not one the cut {rec['id']} declares")
        # the order
        n, o, j = len(ids), r.get("order"), r["joint"]
        if n >= 2 and (o is None or "among" not in o):
            fail("order_missing", f"{where}: {n} readers and no order")
        if o is not None:
            among = o.get("among")
            if among == "sequence":
                seq = o.get("sequence")
                if seq is None or sorted(seq) != sorted(ids) or len(set(seq)) != len(seq):
                    fail("order_unresolved", f"{where}: the sequence does not hold each reader's id exactly once")
            elif "sequence" in o:
                fail("order_unresolved", f"{where}: a sequence is given and among is {among!r}")
            if among == "any" and not o.get("evidence"):
                fail("order_unbacked", f"{where}: among any, with no evidence")
            if among == "not_stated" and j["is"] != "not_measured":
                fail("order_unbacked", f"{where}: the order is not_stated and the joint is {j['is']}")
            if o.get("evidence"):
                evidence(o["evidence"], f"{where} order", status, root, gates, fail, waiting)
        # the joint
        jis = j["is"]
        if n >= 2 and jis == "single":
            fail("joint_unstated", f"{where}: {n} readers and the joint says single")
        if n == 1 and jis != "single":
            fail("joint_without_set", f"{where}: one reader and the joint says {jis}")
        if jis == "held" and "holds" not in j:
            fail("joint_unbacked", f"{where}: a held joint says nothing of what the set holds")
        if jis in ("held", "nothing") and ("measured_by" not in j or not j.get("evidence")):
            fail("joint_unbacked", f"{where}: a {jis} joint states no measure, or cites no evidence")
        if jis in ("single", "not_measured") and any(k in j for k in ("holds", "measured_by", "value", "unit", "evidence")):
            fail("joint_unbacked", f"{where}: a {jis} joint carries a held joint's members")
        if "accounted_by" in j:
            if jis != "held":
                fail("joint_account_unresolved", f"{where}: accounted_by on a joint that is {jis}")
            for a in j["accounted_by"]:
                if a not in world:
                    fail("joint_account_unresolved", f"{where}: accounted_by names {a!r}, which no declared thing carries")
        if j.get("evidence"):
            evidence(j["evidence"], f"{where} joint", status, root, gates, fail, waiting)
        # an item of evidence of a read states the cut it was taken under only if the declarer writes it
        mismatch(j.get("evidence", []) + (o or {}).get("evidence", []), key, cuts, where, fail)
        info.append({"id": rid, "cut": rec["id"] if rec is not None else None, "digest": cutdigest,
                     "readers": ids, "order": (o or {}).get("among"), "joint": jis})
        by_read[rid] = by_read.get(rid, r)

    for v in views:
        if v not in touched:
            fail("view_without_consumer", f"view {v} is read by no reader of any read, and kept from none")
    # every reader of a thing is read together once, per cut
    groups = {}
    for i, r in enumerate(d["reads"]):
        if key_of[i] is not None:
            groups.setdefault(key_of[i], []).append({x["id"] for x in r["readers"]})
    for key, sets in groups.items():
        every = set().union(*sets)
        if len(every) >= 2 and not any(s >= every for s in sets):
            fail("readers_not_read_together", f"under the cut {key[1]!r} the readers {sorted(every)} are read in no one read")

    # the certificates, and what each is FOR
    real = [c for c in certs if c["kind"] != "none"]
    if status == "measured" and not real and standing != "recorded":
        fail("certificate_owed", "a measured holon with no certificate")
    if status == "illustration" and real:
        fail("illustration_certified", "an illustration carrying a certificate")
    seen_cert = set()

    def stake_for(c, cert_basis, label):
        s = c.get("stake")
        if s is None:
            return
        rec = stakes.get(s)
        if rec is None or rec["tokens"]:
            fail("stake_unresolved", f"{label} names the stake {s!r}, which no statement carries, or which fails")
            return
        if rec["waiting"]:
            waiting.append(f"{label}: the stake {s} is waiting")
        if (status == "measured" or cert_basis == "realised") and rec["decl"]["state"] == "not_scored":
            fail("stake_unscored_as_measured", f"{label} names the stake {s!r}, which is not_scored, for a measured claim")

    def joint_of(read):
        return read["joint"]["is"]

    for c in certs:
        kind = c["kind"]
        if kind == "none":
            if any(k in c for k in ("for", "bound", "basis", "evidence", "parts", "stake")):
                fail("certificate_unbound", "certificate.kind is none and it carries a certificate's members")
            continue
        if kind == "scene" and step["kind"] != "generated":
            fail("scene_not_generated", f"a scene certificate on a {step['kind']} holon")
        if kind in ("closure", "bound") and step["kind"] == "generated":
            fail("scene_not_generated", f"a generated holon holds a {kind} certificate; only the scene certificate describes it")
        f, bound = c.get("for"), c.get("bound")
        read = by_read.get(f["read"]) if f else None
        target, of_set = None, False
        if f and read is not None:
            of_set = f["of"] == "set"
            if of_set:
                target = read.get("budget") or {}
            else:
                target = next((x for x in read["readers"] if x["id"] == f.get("reader")), None)
        bad = not f or not bound or "basis" not in c or read is None or target is None or (of_set and "reader" in f)
        label = f"certificate {kind} for {f['read'] if f else '?'}"
        if bad:
            fail("certificate_unbound", "a certificate does not name a read of this holon, the reader or the set, its bound, and whether that is a price or a realised cost")
        else:
            seen = (kind, f["read"], f["of"], f.get("reader"))
            if seen in seen_cert:
                fail("certificate_duplicate", f"two {kind} certificates are for {f['read']} {f['of']} {f.get('reader', '')}".rstrip())
            seen_cert.add(seen)
            b = target.get("budget") if not of_set else (target or None)
            if of_set and not target:
                b = None
            who = "the set" if of_set else f["reader"]
            if not b:
                fail("consumer_without_budget", f"the certificate is for {who} on {f['read']}, which states no budget")
            elif "bound" not in b:
                if side(bound["value"], "hi") != 0 or side(bound["value"], "lo") != 0:
                    fail("certificate_exceeds_budget", f"{who} needs agreement with {b['agrees_with']}; a bound of {bound['value']} is not zero")
            elif side(bound["value"], "lo") < 0:
                fail("bound_negative", f"a {kind} certificate's bound is below zero (a price may be)")
            elif b["unit"] != bound["unit"] or (side(bound["value"], "lo") < b["bound"] if kind == "floor" else side(bound["value"], "hi") > b["bound"]):
                fail("certificate_exceeds_budget", f"the certificate's bound ({bound['unit']}) does not meet the budget of {b['bound']} {b['unit']}")
            if kind == "closure":
                alters = [x["id"] for x in read["readers"] if x.get("acts") == "shown" and (of_set or x["id"] == f.get("reader"))]
                if alters:
                    fail("reader_alters_shown", f"a closure certificate is for {who}, and {alters} can alter what they are shown")
                if standing == "tier" and joint_of(read) == "not_measured":
                    fail("joint_not_measured_as_tier", f"a tier's closure certificate is for {f['read']}, whose joint is not_measured")
            if of_set and joint_of(read) in ("single", "not_measured"):
                fail("certificate_joint_unmeasured", f"a certificate is for the set of {f['read']}, whose joint is {joint_of(read)}")
            idx = next((i for i, r in enumerate(d["reads"]) if r is read), None)
            mismatch(evidence_items(c), key_of.get(idx), cuts, label, fail)
        if "regime" not in d:
            fail("regime_missing", f"a {kind} certificate with no regime")
        if kind == "scene":
            parts = c.get("parts", {})
            sl, tc = parts.get("section_law"), parts.get("transport_cost")
            if not sl or not tc or "reference" not in tc:
                fail("scene_certificate_incomplete", "a scene certificate needs a section law, a transport cost, and the frozen reference sample it is measured against")
            for name, part in (("section_law", sl), ("transport_cost", tc)):
                if part:
                    evidence(part["evidence"], f"certificate.parts.{name}", status, root, gates, fail, waiting)
            if tc and "reference" in tc:
                evidence([{k: tc["reference"][k] for k in ("path", "digest")}], "certificate.parts.transport_cost.reference", status, root, gates, fail, waiting)
        else:
            evidence(c.get("evidence"), "certificate", status, root, gates, fail, waiting)
        stake_for(c, c.get("basis"), label)

    # the price
    price = d.get("price")
    if price is not None:
        pf = price["for"]
        pread = by_read.get(pf["read"])
        pt = next((x for x in pread["readers"] if x["id"] == pf["reader"]), None) if pread is not None else None
        pb = pt.get("budget") if pt else None
        if standing not in ("tier", "sector", "recorded"):
            fail("price_contradicts_standing", f"a {standing} carries a price; only a tier, a sector or a recorded row does")
        if pt is None or not pb or "bound" not in pb or pb["unit"] != price["unit"]:
            fail("price_unbound", f"the price names {pf['reader']} on {pf['read']}, which is not a reader of this holon with a budget in {price['unit']}")
        else:
            val, exact = price["value"], isinstance(price["value"], dict)
            if exact:
                lower = side(val, "lo") - 2 * Fraction(price.get("se", 0))
                carried = lower > Fraction(pb["bound"]) and all(n <= pb["bound"] for n in price.get("null", []))
            else:
                lower = val - 2 * price.get("se", 0)
                carried = lower > pb["bound"] and all(n <= pb["bound"] for n in price.get("null", []))
            reading = "carried" if carried else "dropped"
            if price["reads"] != reading:
                fail("price_contradicts_standing", f"the price says {price['reads']}; its value less two standard errors is {float(lower):g} against a budget of "
                     f"{pb['bound']} {pb['unit']}, nulls {price.get('null', [])}: that reads {reading}")
            want = {"tier": "carried", "sector": "dropped"}.get(standing)
            if want and price["reads"] != want:
                fail("price_contradicts_standing", f"a {standing} whose price reads {price['reads']}")
            bw = d.get("budget_window")
            if isinstance(bw, list) and not bw[0] < pb["bound"] < bw[1]:
                fail("budget_outside_window", f"the budget of {pb['bound']} is not inside the window {bw} over which the carried set does not change")
        if pread is not None and standing == "tier" and joint_of(pread) == "not_measured":
            fail("joint_not_measured_as_tier", f"a tier's price is for {pf['read']}, whose joint is not_measured")
        if "regime" not in d:
            fail("regime_missing", "a price with no regime")
        evidence(price["evidence"], "price", status, root, gates, fail, waiting)
        idx = next((i for i, r in enumerate(d["reads"]) if r is pread), None)
        mismatch(price["evidence"], key_of.get(idx), cuts, "price", fail)
        stake_for(price, "price", "price")

    # every other item of evidence that names a cut names one of the register
    for e in [e for v in d["views"] for e in v.get("evidence", [])] + d.get("evidence", []) + [e for p in d.get("plants", []) for e in p.get("evidence", [])]:
        mismatch([e], None, cuts, "evidence", fail)

    # what the standing owes
    if standing in ("tier", "sector"):
        if not any(c["kind"] == "closure" for c in certs):
            fail("tier_uncertified", f"a {standing} with no closure certificate")
        if price is None:
            fail("price_missing", f"a {standing} with no price: carried or not carried is read from one")
    if standing == "tier":
        cb = d.get("carried_by")
        if cb not in readers or (price is not None and price["for"]["reader"] != cb):
            fail("tier_uncarried", f"carried_by {cb!r} is not the reader its price is for")
        if "budget_window" not in d:
            fail("tier_window_unstated", "a tier that does not say whether its window was measured")
    elif "carried_by" in d:
        fail("carried_not_tier", f"a {standing} that says it is carried")
    t = d.get("tested_against")
    if standing == "sector":
        if not t or any(x not in readers for x in t) or (price is not None and price["for"]["reader"] not in t):
            fail("sector_untested", "a sector does not list the readers it was tested against, its price's among them")
    elif t is not None:
        fail("sector_untested", f"a {standing} lists tested_against, which is a sector's member")

    # exact values lie in their enclosures
    for v in exact_values(d):
        if Fraction(v["enclosure"][0]) > Fraction(v["enclosure"][1]):
            fail("exact_enclosure_wrong", f"the enclosure {v['enclosure']} has lo above hi")
        elif not exact_in_enclosure(v):
            fail("exact_enclosure_wrong", f"the exact value {v['coefficients']}/{v['denominator']} ({v['field']}) is not in {v['enclosure']}")

    draw_checks(d, world, rel, fail)
    return tokens, whys, waiting


def mismatch(items, key, cuts, label, fail):
    """An item of evidence that names a cut: the cut must exist (cut_unresolved) and, where the read's cut is known, be that one."""
    for e in items or []:
        c = e.get("cut")
        if c is None:
            continue
        rec = cuts.get(c)
        if rec is None or rec["tokens"]:
            fail("cut_unresolved", f"{label}: evidence names the cut {c!r}, which no statement carries, or which fails")
        elif key is not None and key[0] == "id" and key[1] != c:
            fail("cut_mismatch", f"{label}: evidence was taken under {c!r}, the read is under {key[1]!r}")


def meaning_cut(c, root, gates, register):
    """Phase B on one well-shaped cut statement. Its shares_with is resolved by compile_all, which sees the other cuts."""
    tokens, whys, waiting = set(), [], []

    def fail(token, why):
        tokens.add(token)
        whys.append(f"{token}: {why}")

    if register:
        for path in sorted(set(paths_cited(c))):
            if path.startswith(("standard/registry/", "standard/vectors/")):
                fail("self_cited", f"{path}: the register and the known answers' fixtures are evidence of nothing")
    cycles = {cy["id"]: cy["length"] for cy in c.get("cycles", [])}
    g = c.get("groups")
    if g is not None:
        length = cycles.get(g["cycle"])
        if length is None:
            fail("cut_groups_malformed", f"groups names the cycle {g['cycle']!r}, which the cut does not declare")
        elif [p for part in g["parts"] for p in part] != list(range(1, length + 1)):
            fail("cut_groups_malformed", f"the parts do not hold each place of the cycle {g['cycle']} (1 to {length}) exactly once and in rising order")
    for s in c.get("source", []):
        if "path" in s and held(s["path"], root) is None:
            fail("source_not_found", f"source {s['path']!r} is not a file of this repository")
        quoted(s, "source", root, fail)
    if c.get("definition"):
        evidence(c["definition"], "definition", "measured", root, gates, fail, waiting)  # a file of a definition carries its digest
    if "shares_with" in c:
        evidence(c["shares_with"]["evidence"], "shares_with", "declared", root, gates, fail, waiting)
    return tokens, whys, waiting


def meaning_stake(s, world, root, gates, register):
    """Phase B on one well-shaped stake statement."""
    tokens, whys, waiting = set(), [], []

    def fail(token, why):
        tokens.add(token)
        whys.append(f"{token}: {why}")

    if register:
        for path in sorted(set(paths_cited(s))):
            if path.startswith(("standard/registry/", "standard/vectors/")):
                fail("self_cited", f"{path}: the register and the known answers' fixtures are evidence of nothing")

    def matched(path, dig, what):
        f = held(path, root)
        if f is None:
            fail("stake_file_unmatched", f"{what} {path!r} is not a file of this repository")
        elif hashlib.sha256(f.read_bytes()).hexdigest() != dig["value"]:
            fail("stake_file_unmatched", f"{what} {path!r} does not hash to {dig['value']}")

    matched(s["stake"]["path"], s["stake"]["digest"], "the stake")
    frozen = s["frozen_at"]
    for a in s.get("amendments", []):
        matched(a["path"], a["digest"], "the amendment")
        if a["at"] < frozen:
            fail("stake_read_before_freeze", f"the amendment {a['path']!r} is dated {a['at']}, before the freeze on {frozen}")
    rd = s.get("read")
    if (s["state"] == "scored") != (rd is not None):
        fail("stake_state_contradicts", f"the stake is {s['state']} and {'carries' if rd is not None else 'carries no'} read")
    if rd is not None:
        line = {b["id"]: b.get("line") for b in s["branches"]}
        lines = set()
        for b in rd["branches"]:
            if b not in line:
                fail("stake_branch_unresolved", f"the read names the branch {b!r}, which the stake did not name")
            else:
                key = line[b] if line[b] is not None else ("branch", b)
                if key in lines:
                    fail("stake_branch_unresolved", f"the read names two branches of the line {line[b]!r}" if line[b] is not None else f"the read names {b!r} twice")
                lines.add(key)
        if rd["at"] < frozen:
            fail("stake_read_before_freeze", f"the read is dated {rd['at']}, before the freeze on {frozen}")
        evidence(rd["evidence"], "read", "declared", root, gates, fail, waiting)
    for f in s.get("for", []):
        target = world.get(f["holon"])
        if target is None:
            fail("stake_unresolved", f"the stake is for {f['holon']!r}, which no declaration carries")
        elif "read" in f and f["read"] not in [r["id"] for r in target.get("reads", [])]:
            fail("stake_unresolved", f"the stake is for the read {f['read']!r} of {f['holon']}, which carries no such read")
    return tokens, whys, waiting


def canonical_digest(x):
    """The digest of a statement that is held as data and not as a file: its canonical JSON text (keys sorted, no white space, UTF-8)."""
    return hashlib.sha256(json.dumps(x, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")).hexdigest()


def migrate(d):
    """The migration rule of HSL-DRAFT Section 7.1: one declaration of ciris/holon-decl/0 to one thing of ciris/hsl/0, or None where the
    rule's one condition fails (the read ids of the declaration are not distinct, or one is `all`). d is well formed."""

    def digested(x):
        if isinstance(x, dict):
            out = {}
            for k, v in x.items():
                if k == "sha256" or (k == "digest" and isinstance(v, str)):
                    out["digest"] = {"alg": "sha-256", "value": v}
                else:
                    out[k] = digested(v)
            return out
        return [digested(v) for v in x] if isinstance(x, list) else x

    reads, firsts, seen = [], {}, set()
    for v in d["views"]:
        for c in v["consumers"]:
            rid = f"{v['id']}/{c['id']}"
            if rid in seen or rid == "all":
                return None
            seen.add(rid)
            reads.append({"id": rid, "readers": [{**c, "reads": [v["id"]]}], "joint": {"is": "single"}})
            first = firsts.setdefault(c["id"], {**c, "reads": []})
            first["reads"].append(v["id"])
    if len(firsts) >= 2:
        reads.append({"id": "all", "readers": list(firsts.values()), "order": {"among": "not_stated"}, "joint": {"is": "not_measured"}})
    new = {k: v for k, v in d.items() if k not in ("views", "certificate", "spec")}
    new["spec"] = HSL
    new["views"] = [{k: v for k, v in view.items() if k != "consumers"} for view in d["views"]]
    new["reads"] = reads
    cert = dict(d["certificate"])
    if "for" in cert:
        cert["for"] = {"read": f"{cert['for']['view']}/{cert['for']['consumer']}", "of": "reader", "reader": cert["for"]["consumer"]}
    new["certificates"] = [cert]
    if "price" in new:
        new["price"] = {**new["price"], "for": {"read": f"{new['price']['for']['view']}/{new['price']['for']['consumer']}", "reader": new["price"]["for"]["consumer"]}}
    return digested(new)


OURS = {"spec": HSL, "statement": "cut", "id": "ours", "name": "ours", "default": True, "kind": "frame",
        "plain": "The context every declaration of this register was written in before cuts were named. It fixes nothing a checker can compare.",
        "source": [{"path": "standard/HSL-DRAFT.md"}]}


def read_ladder(text, V):
    back = {label: status for status, label in V["label"].items()}
    rungs = {}
    for line in text.splitlines():
        c = line.split("\t")
        if len(c) < 9:
            continue
        rungs[c[0]] = {"unit": int(c[1]), "label": c[2], "status": back.get(c[2]), "span": [float(c[3]), float(c[4])],
                       "cut_below": c[5] == "true", "cut_above": c[6] == "true", "marks": sorted(x for x in c[7].split(",") if x)}
    return rungs


def ladder_check(d, ladder, order, fail):
    dr = d["draw"]
    r = ladder.get(dr["rung"])
    if r is None:
        return fail(f"the engine has no rung named {dr['rung']!r}")
    if d["name"] != dr["rung"]:
        fail("name is not the rung's name")
    if r["status"] != d["status"]:
        fail(f"the engine draws it as {r['label']!r}, the declaration says {d['status']}")
    if dr["label"] != r["label"]:
        fail(f"the engine's label is {r['label']!r}, the declaration's {dr['label']!r}")
    if r["unit"] != d["carrier"].get("unit_log10_m"):
        fail(f"the engine's unit is 1e{r['unit']} m, the declaration's {d['carrier'].get('unit_log10_m')}")
    if sorted(dr["marks"]) != r["marks"]:
        fail(f"the engine emits {r['marks']}, the declaration says {sorted(dr['marks'])}")
    if [round(x, 3) for x in dr.get("span_z", [])] != r["span"]:
        fail(f"the engine's band is {r['span']}, the declaration's {dr.get('span_z')}")
    i = order.index(dr["rung"])
    for side, cut, edge in (("join_below", r["cut_below"], i == 0), ("join_above", r["cut_above"], i == len(order) - 1)):
        want = "cut" if cut else ("none" if edge else "fade")
        if dr.get(side, "none") != want:
            fail(f"the engine's {side} is {want}, the declaration's {dr.get(side, 'none')}")


def compile_all(decls, V, root, ladder=None, register=False, digests=None):
    """decls: [(label, statement)]. Returns one record per statement: label, id, kind, answer, tokens, why, waiting.
    A statement is a declaration of ciris/holon-decl/0, or a thing, a cut or a stake of ciris/hsl/0.
    digests: {label: sha256 of the stored bytes}, for statements held as files; any other is digested as canonical JSON."""
    shape, hshape = shapes(), shapes_hsl()
    gate_file = root / "engine" / "ci-gates.sh"
    gates = set(GATE.findall(gate_file.read_text(encoding="utf-8"))) if gate_file.is_file() else set()
    out, world, count = [], {}, {}
    for label, d in decls:
        tokens, whys = set(), []

        def fail(token, why, tokens=tokens, whys=whys):
            tokens.add(token)
            whys.append(f"{token}: {why}")

        kind, hsl = "thing", False
        if not isinstance(d, dict):
            fail("type_wrong", "a declaration is a map")
        elif d.get("spec") == HSL:
            hsl, st = True, d.get("statement", "thing")
            if not isinstance(st, str):
                fail("type_wrong", "decl.statement is not a word")
            elif st not in V["statement"]:
                fail("vocabulary_unregistered", f"decl.statement: {st!r} is not in the statement vocabulary")
            else:
                kind = st
                fits(d, hshape[st], V, "decl", fail)
        else:
            if d.get("spec") != SPEC:
                fail("spec_unknown", f"spec is {d.get('spec')!r}")
            fits(d, shape, V, "decl", fail)
        rec = {"label": label, "id": d["id"] if not tokens else None, "tokens": tokens, "why": whys, "waiting": [], "shaped": not tokens, "decl": d,
               "kind": kind, "hsl": hsl}
        if rec["shaped"]:
            rec["digest"] = (digests or {}).get(label) or canonical_digest(d)
        out.append(rec)
        if rec["shaped"]:
            count[(kind, d["id"])] = count.get((kind, d["id"]), 0) + 1
            if kind == "thing":
                world[d["id"]] = d
    # a duplicated id names nothing: whatever points at it is unresolved, whichever copy came first
    for (k, i), n in count.items():
        if n > 1 and k == "thing":
            del world[i]
    shaped = [rec for rec in out if rec["shaped"]]
    things = [rec for rec in shaped if rec["kind"] == "thing"]
    # cuts, then stakes: a thing that names one reads its answer
    cuts, stakes = {}, {}
    for rec in shaped:
        if rec["kind"] == "cut" and count[("cut", rec["id"])] == 1:
            cuts[rec["id"]] = rec
            cuts["digest:" + rec["digest"]] = rec
        elif rec["kind"] == "stake" and count[("stake", rec["id"])] == 1:
            stakes[rec["id"]] = rec
    for rec in shaped:
        if rec["kind"] == "cut":
            t, w, wait = meaning_cut(rec["decl"], root, gates, register)
        elif rec["kind"] == "stake":
            t, w, wait = meaning_stake(rec["decl"], world, root, gates, register)
        else:
            continue
        rec["tokens"] |= t
        rec["why"] += w
        rec["waiting"] = wait
        if count[(rec["kind"], rec["id"])] > 1:
            rec["tokens"].add("id_duplicate")
            rec["why"].append(f"id_duplicate: {count[(rec['kind'], rec['id'])]} statements carry {rec['id']}")
    defaults = [rec for rec in shaped if rec["kind"] == "cut" and rec["decl"].get("default")]
    if len(defaults) > 1:
        for rec in defaults:
            rec["tokens"].add("cut_default_conflict")
            rec["why"].append(f"cut_default_conflict: {len(defaults)} cuts of this register say default")
    default_ids = [rec["id"] for rec in defaults]
    changed = True
    while changed:  # a cut that is shared with a cut that fails, fails; with one that is pending, is pending
        changed = False
        for rec in shaped:
            sw = rec["decl"].get("shares_with") if rec["kind"] == "cut" else None
            if sw is None:
                continue
            o = cuts.get(sw["cut"])
            if o is None or o is rec or o["tokens"]:
                if "cut_unresolved" not in rec["tokens"]:
                    rec["tokens"].add("cut_unresolved")
                    rec["why"].append(f"cut_unresolved: shares_with names {sw['cut']!r}, which no other statement carries, or which fails")
                    changed = True
            elif o["waiting"] and f"on the cut {o['id']}, which is waiting" not in rec["waiting"]:
                rec["waiting"].append(f"on the cut {o['id']}, which is waiting")
                changed = True
    for rec in things:
        d = rec["decl"]
        if rec["hsl"]:
            info = []
            t, w, wait = meaning_hsl(d, world, cuts, stakes, default_ids, root, gates, register, info)
            rec["reads"] = info
        else:
            t, w, wait = meaning(d, world, root, gates, register)
        rec["tokens"] |= t
        rec["why"] += w
        rec["waiting"] = wait
        if count[("thing", d["id"])] > 1:
            rec["tokens"].add("id_duplicate")
            rec["why"].append(f"id_duplicate: {count[('thing', d['id'])]} declarations carry {d['id']}")
    under = lambda d: [b["id"] for b in d["below"]] + ([d["depicts"]["id"]] if "depicts" in d else [])
    below = {i: under(d) for i, d in world.items()}
    for rec in things:
        if rec["id"] not in world:
            continue
        seen, stack = set(), list(below[rec["id"]])
        while stack:
            x = stack.pop()
            if x == rec["id"]:
                rec["tokens"].add("below_cycle")
                rec["why"].append(f"below_cycle: {rec['id']} stands on itself")
                break
            if x not in seen:
                seen.add(x)
                stack.extend(below.get(x, []))
    if ladder is not None:
        order, claimed = list(ladder), {}
        for rec in things:
            d = rec["decl"]
            if "rung" in d.get("draw", {}):
                claimed.setdefault(d["draw"]["rung"], []).append(rec)

                def lf(why, rec=rec):
                    rec["tokens"].add("ladder_disagrees")
                    rec["why"].append(f"ladder_disagrees: {why}")

                ladder_check(d, ladder, order, lf)
        for name, recs in claimed.items():
            if len(recs) > 1:
                for rec in recs:
                    rec["tokens"].add("ladder_disagrees")
                    rec["why"].append(f"ladder_disagrees: {len(recs)} declarations claim the rung {name!r}")
        for name in order:
            if name not in claimed:
                out.append({"label": f"(engine rung) {name}", "id": None, "tokens": {"ladder_disagrees"},
                            "why": ["ladder_disagrees: the engine draws this rung and no declaration carries it"], "waiting": [], "shaped": False, "decl": None,
                            "kind": "thing", "hsl": False})
    # what stands on a failing declaration fails, and what stands on a pending one is pending: to a fixed point
    by = {rec["id"]: rec for rec in things if rec["id"] in world}
    changed = True
    while changed:
        changed = False
        for rec in things:
            for x in under(rec["decl"]):
                o = by.get(x)
                if o is None or o is rec:
                    continue
                if o["tokens"] and "below_fails" not in rec["tokens"]:
                    rec["tokens"].add("below_fails")
                    rec["why"].append(f"below_fails: it stands on {x}, which fails")
                    changed = True
                elif not o["tokens"] and o["waiting"] and f"on {x}, which is waiting" not in rec["waiting"]:
                    rec["waiting"].append(f"on {x}, which is waiting")
                    changed = True
    for rec in out:
        rec["answer"] = "fails" if rec["tokens"] else ("pending" if rec["waiting"] else "holds")
        rec["tokens"] = sorted(rec["tokens"])
    return out


def load_registry(p):
    return [(f.name, json.loads(f.read_text(encoding="utf-8"))) for f in sorted(p.glob("*.json"))]


def file_digests(p):
    return {f.name: hashlib.sha256(f.read_bytes()).hexdigest() for f in sorted(p.glob("*.json"))}


def kind_of(d):
    """thing, cut or stake: a declaration of ciris/holon-decl/0 is a thing."""
    return d.get("statement", "thing") if isinstance(d, dict) and d.get("spec") == HSL else "thing"


def table(decls, answers):
    ans = {r["label"]: r for r in answers}
    things = [(label, d) for label, d in decls if kind_of(d) == "thing"]
    lines = ["# The holons declared here", "",
             "*GENERATED by `python3 standard/tools/holonc.py --write` from `standard/registry/`. Never edited: `--check` fails if it differs.*", "",
             "| id | name | status | standing | step | stands on | views: consumer (budget) | certificate | answer | declaration sha256 |",
             "|---|---|---|---|---|---|---|---|---|---|"]
    budget = lambda c: (f" ({c['budget']['bound']:g} {c['budget']['unit']})" if "bound" in c["budget"] else " (exact)") if c.get("budget") else ""
    num = lambda v: f"{v:g}" if not isinstance(v, dict) else f"{v['field']} {v['coefficients']}/{v['denominator']}"
    for label, d in things:
        if d["spec"] == HSL:
            views = "; ".join(f"{r['id']}: " + ", ".join(c["id"] + budget(c) for c in r["readers"]) for r in d["reads"]) or "none"
        else:
            views = "; ".join(f"{v['id']}: " + ", ".join(c["id"] + budget(c) for c in v["consumers"]) for v in d["views"]) or "none"
        below = ", ".join(f"{b['id']} ({b['relation']})" for b in d["below"]) or "nothing"
        if "depicts" in d:
            below += f"; depicts {d['depicts']['id']}"
        status = d["status"] + ("; parts: " + ", ".join(f"{p['id']} {p['status']}" for p in d["parts"]) if d.get("parts") else "")
        if d["spec"] == HSL:
            cert = "; ".join(c["kind"] if c["kind"] == "none" else
                             f"{c['kind']}, {c['basis']}, {num(c['bound']['value'])} {c['bound']['unit']} for "
                             + (c["for"]["reader"] if c["for"]["of"] == "reader" else f"the set of {c['for']['read']}") for c in d["certificates"])
            pf = lambda pr: pr["for"]["reader"]
        else:
            c = d["certificate"]
            cert = c["kind"] if c["kind"] == "none" else f"{c['kind']}, {c['basis']}, {c['bound']['value']:g} {c['bound']['unit']} for {c['for']['consumer']}"
            pf = lambda pr: pr["for"]["consumer"]
        if "price" in d:
            pr = d["price"]
            cert += f"; price {num(pr['value'])}" + (f" ± {pr['se']:g}" if "se" in pr else "") + f" {pr['unit']} for {pf(pr)}, {pr['reads']}"
        sha = hashlib.sha256((REGISTRY / label).read_bytes()).hexdigest()[:16]
        lines.append(f"| `{d['id']}` | {d['name']} | {status} | {d['standing']} | {d['step']['kind']} | {below} | {views} | {cert} | {ans[label]['answer']} | `{sha}…` |")
    by = {}
    for _, d in things:
        by[d["status"]] = by.get(d["status"], 0) + 1
    others = [(label, d) for label, d in decls if kind_of(d) != "thing"]
    lines += ["", f"{len(things)} declarations: " + ", ".join(f"{n} {s}" for s, n in sorted(by.items())) + "."]
    if others:
        lines[-1] = lines[-1][:-1] + f", and {len(others)} statements that are not declarations of a holon (cuts and stakes)."
    reads = [(d["id"], r) for label, d in things if d["spec"] == HSL for r in ans[label].get("reads", [])]
    if reads:
        lines += ["", "## Reads", "",
                  "*Each read of a thing of `ciris/hsl/0`: its cut by digest, its readers, its order and its joint. A joint that is `not_measured` shows here.*", "",
                  "| thing | read | cut | cut digest | readers | order | joint |", "|---|---|---|---|---|---|---|"]
        for tid, r in reads:
            lines.append(f"| `{tid}` | {r['id']} | {r['cut'] or 'unresolved'} | {('`' + r['digest'] + '`') if r['digest'] else 'none'} | {', '.join(r['readers'])} | {r['order'] or 'none'} | {r['joint']} |")
    for title, kind, head, row in (("Cuts", "cut", "| id | kind | default | answer | cut digest |",
                                    lambda d, a: f"| `{d['id']}` | {d['kind']} | {'yes' if d.get('default') else 'no'} | {a['answer']} | `{a.get('digest')}` |"),
                                   ("Stakes", "stake", "| id | frozen | state | answer | stake digest |",
                                    lambda d, a: f"| `{d['id']}` | {d['frozen_at']} | {d['state']} | {a['answer']} | `{a.get('digest')}` |")):
        mine = [(label, d) for label, d in others if kind_of(d) == kind]
        if mine:
            lines += ["", f"## {title}", "", head, "|---|---|---|---|---|"] + [row(d, ans[label]) for label, d in mine]
    owed = [(d["id"], o) for _, d in decls for o in ([d["draw"]["fade_owed"]] if "fade_owed" in d.get("draw", {}) else []) + d.get("owed", [])]
    if owed:
        lines += ["", "## Owed", ""] + [f"- `{i}`: {o}" for i, o in owed]
    return "\n".join(lines) + "\n"


def run_vectors(V):
    fails, seen, multi = [], set(), 0
    vdir = pathlib.Path(os.environ["HOLONC_VECTORS_DIR"]) if os.environ.get("HOLONC_VECTORS_DIR") else STD / "vectors"
    files = sorted(vdir.glob("*.json"))
    parity = [0, 0, []]  # statements of ciris/holon-decl/0 converted by the rule of HSL-DRAFT 7.1: converted, answered alike, the others
    for f in files:
        doc = json.loads(f.read_text(encoding="utf-8"))
        ladder = read_ladder(doc["ladder"], V) if "ladder" in doc else None
        got = compile_all([(f"{f.name}#{i}", x) for i, x in enumerate(doc["declarations"])], V, REPO, ladder, doc.get("register", False))
        want = doc["expect"]
        if isinstance(want, str):
            bad = [f"{r['label']} is {r['answer']} {r['tokens']}" for r in got if r["answer"] != want]
            if bad:
                fails.append(f"{f.name}: expected every declaration {want}: " + "; ".join(bad))
        else:
            tokens = sorted({t for r in got for t in r["tokens"]})
            if tokens != sorted(want):
                fails.append(f"{f.name}: expected exactly {sorted(want)}, got {tokens}")
            seen |= set(want)
            multi += len(want) > 1
        if "answers" in doc:  # one answer per statement, for a file whose statements do not all answer alike
            mine = [r["answer"] for r in got[:len(doc["declarations"])]]
            if mine != doc["answers"]:
                fails.append(f"{f.name}: expected the answers {doc['answers']}, got {mine}")
        if "same_answer" in doc:
            i, j = doc["same_answer"]
            if (got[i]["answer"], got[i]["tokens"]) != (got[j]["answer"], got[j]["tokens"]):
                fails.append(f"{f.name}: declarations {i} and {j} were expected to answer alike: {got[i]['answer']} {got[i]['tokens']} against {got[j]['answer']} {got[j]['tokens']}")
        # the conversion rule of HSL-DRAFT 7.1 run on a file of declarations of ciris/holon-decl/0, beside their own answers
        if not ladder and all(isinstance(x, dict) and x.get("spec") == SPEC for x in doc["declarations"]):
            moved = {r["label"]: migrate(r["decl"]) for r in got if r["shaped"]}
            if any(m is not None for m in moved.values()):
                again = {r["label"]: r for r in compile_all([(lab, m) for lab, m in moved.items() if m is not None] + [("ours", OURS)], V, REPO, None, doc.get("register", False))}
                for r in got:
                    if r["shaped"] and moved[r["label"]] is not None:
                        parity[0] += 1
                        o = again[r["label"]]
                        if (o["answer"], o["tokens"]) == (r["answer"], r["tokens"]):
                            parity[1] += 1
                        else:
                            parity[2].append(f"{r['label']}: {r['answer']} {r['tokens']}, converted {o['answer']} {o['tokens']}")
                    elif r["shaped"]:
                        parity[2].append(f"{r['label']}: the read ids are not distinct")
    for token in V["reason"]:
        if token not in seen:
            fails.append(f"no vector expects the refusal {token}")
    for token in sorted(seen - set(V["reason"])):
        fails.append(f"a vector expects {token}, which is not a refusal of the vocabulary")
    if multi < 3:
        fails.append(f"only {multi} vectors carry more than one fault; at least 3 are needed to show the answer is a set")
    return files, seen, multi, fails, parity


SCOPES = ("self", "family", "community", "affiliations", "species", "biosphere", "federation")


def row_faults(r):
    """The placement members of a holon:claim payload (CC 2.6.1's table for CC 3.1.11): `cohort_scope` is REQUIRED on every row and has
    no default; `community_id` rides exactly the scopes community and affiliations, `family_id` exactly the scope family. A fault is the
    Constitution's refusal `edition2_payload_invalid` with the member as its detail. Nothing else of the payload is checked here."""
    scope, out = r.get("cohort_scope"), []
    if scope not in SCOPES:
        out.append(("edition2_payload_invalid", "cohort_scope"))
    if ("community_id" in r) != (scope in ("community", "affiliations")):
        out.append(("edition2_payload_invalid", "community_id"))
    if ("family_id" in r) != (scope == "family"):
        out.append(("edition2_payload_invalid", "family_id"))
    return out


def run_row_vectors():
    fails, files = [], sorted((STD / "vectors" / "rows").glob("*.json"))
    seen = set()
    for f in files:
        doc = json.loads(f.read_text(encoding="utf-8"))
        got = sorted({detail for _, detail in row_faults(doc["row"])})
        if got != sorted(doc["expect"]):
            fails.append(f"rows/{f.name}: expected exactly {sorted(doc['expect'])}, got {got}")
        seen |= set(doc["expect"])
    for detail in ("cohort_scope", "community_id", "family_id"):
        if detail not in seen:
            fails.append(f"no row vector expects the detail {detail}")
    if not any(not json.loads(f.read_text(encoding="utf-8"))["expect"] for f in files):
        fails.append("no row vector is admitted")
    return files, fails


def digest(f):
    return hashlib.sha256(pathlib.Path(f).read_bytes()).hexdigest()


def tag4(text):
    """A decimal as written, as a CBOR tag 4 pair [exponent, mantissa], the mantissa not divisible by ten."""
    import decimal
    sign, digits, exp = decimal.Decimal(text).as_tuple()
    m = int("".join(map(str, digits))) * (-1 if sign else 1)
    if m == 0:
        return [0, 0]
    while m % 10 == 0:
        m //= 10
        exp += 1
    return [exp, m]


def hsl_claims(d, raw, label, decl, tools, names, root, out, recs, answers):
    """The prototypes of a thing of ciris/hsl/0: one per certificate and per price, for a reader or for the set, with the digest of the cut
    the read is under and of the stake it names."""
    info = {x["id"]: x for x in recs[label].get("reads", [])}
    by_digest = {r["digest"]: r["label"] for r in answers if r.get("kind") in ("cut", "stake") and r.get("digest")}
    stakes = {r["id"]: r["digest"] for r in answers if r.get("kind") == "stake" and r.get("digest")}
    reads = {r["id"]: r for r in d["reads"]}
    rawreads = {r["id"]: r for r in raw["reads"]}

    def text(v, which):
        return v if isinstance(v, str) else v["enclosure"][0 if which == "lo" else 1]

    def row(kind, f, value, unit, basis, items, stake):
        refs = {decl, *tools}
        for e in items:
            path = e["path"] if "path" in e else "engine/ci-gates.sh" if "gate" in e else None
            if path:
                refs.add(digest(root / path))
                names[digest(root / path)] = path
        if "engine" in d["step"]:
            refs.add(digest(root / d["step"]["engine"]))
            names[digest(root / d["step"]["engine"])] = d["step"]["engine"]
        cut = info[f["read"]]["digest"]
        for dg in [cut] + ([stakes[stake]] if stake in stakes else []):
            if dg:
                refs.add(dg)
                if dg in by_digest:
                    names[dg] = f"standard/registry/{by_digest[dg]}"
        r = {"dimension": "holon:claim:v1", "cohort_scope": "federation", "spec": HSL, "holon": d["id"], "read": f["read"], "of": f.get("of", "reader"),
             **({"reader": f["reader"]} if "reader" in f else {}), "cut": cut, "kind": kind,
             "score": 1000000, "declaration": decl, "evidence_refs": [decl] + sorted(refs - {decl})}
        read = reads[f["read"]]
        budget = read.get("budget", {"bound": 0}) if r["of"] == "set" else next(c for c in read["readers"] if c["id"] == f["reader"]).get("budget", {"bound": 0})
        if "bound" in budget:
            t = text(value, "lo" if kind in ("floor", "price") else "hi")
            r["body"] = {"bound": tag4(t), "unit": unit, "basis": basis}
            if basis == "realised":
                rawread = rawreads[f["read"]]
                rawbudget = (rawread["budget"] if r["of"] == "set" else next(c for c in rawread["readers"] if c["id"] == f["reader"])["budget"])["bound"]
                r["body"] = {"bound": tag4(rawbudget), "unit": unit, "basis": basis, "realised": tag4(t)}
        out.append(r)

    for cert, rawcert in zip(d["certificates"], raw["certificates"]):
        if cert["kind"] != "none":
            items = list(cert.get("evidence", []))
            for part in cert.get("parts", {}).values():
                items += part.get("evidence", [])
            row(cert["kind"], cert["for"], rawcert["bound"]["value"], cert["bound"]["unit"], cert["basis"], items, cert.get("stake"))
    if "price" in d:
        row("price", {**d["price"]["for"], "of": "reader"}, raw["price"]["value"], d["price"]["unit"], "price", d["price"]["evidence"], d["price"].get("stake"))


def claims(decls, answers, root):
    """One prototype per certificate and per price of a declaration that holds, shaped as the payload rule holon-claim
    (CC 3.1.11, registered provisionally on the Constitution's rc22, tagged v1.0-rc22 (f467193); placement and the required `cohort_scope` as on
    its rc23 branch at 4ed77136; HOLON-DECL Section 9). Not rows: nothing is encoded or signed, and there is no signer. The scope
    emitted, `federation`, is this register's own choice for its own claims, not a rule of the family."""
    ans = {r["label"]: r["answer"] for r in answers}
    tools = {digest(STD / "tools" / "holonc.py"): "standard/tools/holonc.py", digest(STD / "vocabulary.json"): "standard/vocabulary.json"}
    out, names = [], dict(tools)
    for label, d in decls:
        if ans[label] != "holds" or kind_of(d) != "thing":
            continue
        raw = json.loads((REGISTRY / label).read_text(encoding="utf-8"), parse_float=str, parse_int=str)
        decl = digest(REGISTRY / label)
        names[decl] = f"standard/registry/{label}"
        if d["spec"] == HSL:
            hsl_claims(d, raw, label, decl, tools, names, root, out, {r["label"]: r for r in answers}, answers)
            continue

        def row(kind, f, value, unit, basis, items):
            refs = {decl, *tools}
            for e in items:
                path = e["path"] if "path" in e else "engine/ci-gates.sh" if "gate" in e else None
                if path:
                    refs.add(digest(root / path))
                    names[digest(root / path)] = path
            if "engine" in d["step"]:
                refs.add(digest(root / d["step"]["engine"]))
                names[digest(root / d["step"]["engine"])] = d["step"]["engine"]
            r = {"dimension": "holon:claim:v1", "cohort_scope": "federation", "spec": SPEC, "holon": d["id"], "view": f["view"], "consumer": f["consumer"], "kind": kind,
                 "score": 1000000, "declaration": decl, "evidence_refs": [decl] + sorted(refs - {decl})}
            view = next(v for v in d["views"] if v["id"] == f["view"])
            budget = next(c for c in view["consumers"] if c["id"] == f["consumer"]).get("budget", {"bound": 0})
            if "bound" in budget:
                r["body"] = {"bound": tag4(value), "unit": unit, "basis": basis}
                if basis == "realised":
                    # the claim states the bound its check tests, the consumer's budget, and carries the value the record
                    # measured beside it, exactly, so the margin shows
                    rawbudget = next(c for c in next(v for v in raw["views"] if v["id"] == f["view"])["consumers"]
                                     if c["id"] == f["consumer"])["budget"]["bound"]
                    r["body"] = {"bound": tag4(rawbudget), "unit": unit, "basis": basis, "realised": tag4(value)}
            out.append(r)

        cert = d["certificate"]
        if cert["kind"] != "none":
            items = list(cert.get("evidence", []))
            for part in cert.get("parts", {}).values():
                items += part.get("evidence", [])
            row(cert["kind"], cert["for"], raw["certificate"]["bound"]["value"], cert["bound"]["unit"], cert["basis"], items)
        if "price" in d:
            row("price", d["price"]["for"], raw["price"]["value"], d["price"]["unit"], "price", d["price"]["evidence"])
    return {"says": "PROTOTYPE of holon:claim payloads (wire leaf holon:claim:v1). Unsigned, unencoded, no signer. Each entry is what a "
                    "signer would say in one scores row: 'the checks of the declaration's spec held for this claim over these digests'. It "
                    "does not say the evidence supports the claim. score is fixed6, +1000000 where the checks held (CC 2.6.1); dimension is the leaf holon:claim:v1; cohort_scope is required on every row and has no default, and federation is this register's choice for its own claims (a row MAY be placed at any scope); author, asserted_at and the CWT sub are not emitted. For a price, a held check says the reading the declaration states (carried "
                    "or dropped) is what the numbers give. bound and realised are [exponent, mantissa]. A price's standard error and "
                    "null, the budget of a price, and all prose stay in the declaration. An exact-agreement claim carries no body.",
            "realised": "For a realised certificate, bound is the consumer's budget, the bound the check tests, and realised is the exact value measured on the run cited, so the margin shows; for a floor the claim is that the realised value is at least the bound, for the other kinds at most. For a price, bound is the price. The budget is never a claim about the budget: it is the bound the check tests (the Constitution session, CC 2.6.1).",
            "names": {k: names[k] for k in sorted(names)},
            "claims": out}


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    for flag in ("--vectors", "--write", "--check", "--json"):
        ap.add_argument(flag, action="store_true")
    ap.add_argument("--ladder")
    a = ap.parse_args()
    V = json.loads((STD / "vocabulary.json").read_text(encoding="utf-8"))
    assert set(V["reason_needs"]) - {"_"} == set(V["reason"]), "every reason says what a party must hold to check it"
    decls = load_registry(REGISTRY)
    ladder = read_ladder(pathlib.Path(a.ladder).read_text(encoding="utf-8"), V) if a.ladder else None
    answers = compile_all(decls, V, REPO, ladder, register=True, digests=file_digests(REGISTRY))
    say = (lambda *_: None) if a.json else print
    for r in answers:
        if r["answer"] == "fails":
            say(f"  fails    {r['label']}: {r['tokens']}")
            for w in r["why"]:
                say(f"             {w}")
        elif r["answer"] == "pending":
            say(f"  pending  {r['label']}: " + "; ".join(r["waiting"]))
    n = {s: sum(1 for r in answers if r["answer"] == s) for s in ("holds", "pending", "fails")}
    say(f"registry: {len(decls)} declarations; {n['holds']} hold, {n['pending']} pending, {n['fails']} fail"
        + (f"; the engine's {len(ladder)} rungs checked against it" if ladder is not None else ""))
    status = 1 if n["fails"] else 0
    report = {"registry": [{k: r[k] for k in ("label", "id", "answer", "tokens", "why", "waiting")} for r in answers]}

    if a.vectors:
        files, seen, multi, fails, parity = run_vectors(V)
        say(f"vectors: {len(files)} files; {len(seen)} of {len(V['reason'])} reasons expected; {multi} with more than one fault; {len(fails)} failure(s)")
        for x in fails:
            say("  -", x)
        say(f"conversion rule (HSL-DRAFT 7.1): {parity[0]} declarations of ciris/holon-decl/0 converted, {parity[1]} answer as before, {len(parity[2])} differ (not a failure)")
        for x in parity[2]:
            say("  ~", x)
        rfiles, rfails = run_row_vectors()
        say(f"row vectors: {len(rfiles)} files; {len(rfails)} failure(s)")
        for x in rfails:
            say("  -", x)
        fails = fails + rfails
        report["vectors"] = {"files": len(files), "row_files": len(rfiles), "failures": fails}
        status |= 1 if fails else 0

    if a.write or a.check:
        out = STD / "HOLONS.md"
        if n["fails"]:
            say("HOLONS.md is not written while a declaration fails")
            status = 1
        else:
            rows = STD / "rows" / "claims.json"
            made = claims(decls, answers, REPO)
            for r in made["claims"]:
                for token, detail in row_faults(r):
                    say(f"a prototype row of {r['holon']} is refused: {token} ({detail})")
                    status = 1
            for out, text in ((out, table(decls, answers)), (rows, json.dumps(made, indent=1, ensure_ascii=False) + "\n")):
                if a.write:
                    out.parent.mkdir(exist_ok=True)
                    out.write_text(text, encoding="utf-8")
                    say(f"wrote {out.relative_to(REPO)}")
                elif not out.exists() or out.read_text(encoding="utf-8") != text:
                    say(f"{out.relative_to(REPO)} is stale: run holonc.py --write")
                    status = 1
    if a.json:
        print(json.dumps(report, indent=1))
    return status


if __name__ == "__main__":
    sys.exit(main())
