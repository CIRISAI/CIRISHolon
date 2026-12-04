#!/usr/bin/env python3
"""Convert declarations of `ciris/holon-decl/0` into things of `ciris/hsl/0`.

It applies the migration rule of standard/HSL-DRAFT.md, Section 7.1, steps 1 to 8 (with 3a), and no
other step. Every member the rule does not name is copied as it stands, in its place.

    python3 standard/tools/hsl_migrate.py --in A.json --out B.json      one declaration
    python3 standard/tools/hsl_migrate.py --in A.json                   prints the thing
    python3 standard/tools/hsl_migrate.py --registry standard/registry --out-dir standard/registry-hsl

Where the rule's one condition fails (the read ids `<view>/<consumer>` of a declaration are not
distinct, or one is `all`), the conversion of that declaration stops and names it. In the
directory form the others are still written, and the exit status is 1.

The output keeps the registry's layout: two spaces of indent, members in the order read, the
text of every number as it was written (3.0857e22 stays 3.0857e22), one newline at the end.
Standard library only.
"""
import argparse
import json
import pathlib
import sys

FROM, TO = "ciris/holon-decl/0", "ciris/hsl/0"


class Stop(Exception):
    """The rule cannot be applied to this declaration."""


class Num(float):
    """A number that remembers how it was written."""

    def __new__(cls, text):
        o = super().__new__(cls, text)
        o.text = text
        return o


def load(text):
    return json.loads(text, parse_float=Num)


def dump(x, depth=0):
    """json.dumps(x, indent=2, ensure_ascii=False), with numbers as they were written."""
    pad, inner = "  " * depth, "  " * (depth + 1)
    if isinstance(x, dict):
        if not x:
            return "{}"
        body = ",\n".join(f"{inner}{json.dumps(k, ensure_ascii=False)}: {dump(v, depth + 1)}" for k, v in x.items())
        return "{\n" + body + "\n" + pad + "}"
    if isinstance(x, list):
        if not x:
            return "[]"
        return "[\n" + ",\n".join(inner + dump(v, depth + 1) for v in x) + "\n" + pad + "]"
    if isinstance(x, Num):
        return x.text
    if isinstance(x, bool) or x is None:
        return json.dumps(x)
    if isinstance(x, (int, float)):
        return json.dumps(x)
    return json.dumps(x, ensure_ascii=False)


def digests(x):
    """Step 6: every `sha256: h` becomes `digest: {alg, value}`, and so does every bare `digest: h`. In place."""
    if isinstance(x, dict):
        out = {}
        for k, v in x.items():
            if k in ("sha256", "digest") and isinstance(v, str):
                out["digest"] = {"alg": "sha-256", "value": v}
            else:
                out[k] = digests(v)
        return out
    if isinstance(x, list):
        return [digests(v) for v in x]
    return x


def replaced(d, old, new, value):
    """d with the member `old` replaced, in its place, by `new: value`."""
    return {(new if k == old else k): (value if k == old else v) for k, v in d.items()}


def migrate(d):
    if d.get("spec") != FROM:
        raise Stop(f"spec is {d.get('spec')!r}, not {FROM!r}")
    ident = d.get("id", "?")

    def stop(why):
        raise Stop(f"{ident}: {why}")

    views = d.get("views")
    if not isinstance(views, list):
        stop("it has no list of views")

    # steps 2 and 3: the views without their consumers, and one read for each view and consumer
    new_views, reads, seen = [], [], set()
    for v in views:
        new_views.append({k: x for k, x in v.items() if k != "consumers"})
        for c in v.get("consumers", []):
            rid = f"{v['id']}/{c['id']}"
            if rid == "all":
                stop("a read id would be 'all'")
            if rid in seen:
                stop(f"the read id {rid!r} occurs twice")
            seen.add(rid)
            if "reads" in c:
                stop(f"consumer {c['id']} already has a member 'reads'")
            reads.append({"id": rid, "readers": [{**c, "reads": [v["id"]]}], "joint": {"is": "single"}})

    # step 3a: where there are two or more distinct consumer ids, one more read, last
    order, first, shown = [], {}, {}
    for v in views:
        for c in v.get("consumers", []):
            if c["id"] not in first:
                first[c["id"]] = c
                order.append(c["id"])
                shown[c["id"]] = []
            if v["id"] not in shown[c["id"]]:
                shown[c["id"]].append(v["id"])
    if len(order) >= 2:
        reads.append({
            "id": "all",
            "readers": [{**first[i], "reads": shown[i]} for i in order],
            "order": {"among": "not_stated"},
            "joint": {"is": "not_measured"},
        })

    # step 4: certificate becomes certificates
    cert = d.get("certificate")
    if not isinstance(cert, dict):
        stop("it has no certificate")
    if "for" in cert:
        f = cert["for"]
        if not (isinstance(f, dict) and set(f) == {"view", "consumer"}):
            stop("the certificate's 'for' is not { view, consumer }")
        cert = replaced(cert, "for", "for", {"read": f"{f['view']}/{f['consumer']}", "of": "reader", "reader": f["consumer"]})

    # step 5: the price's for
    price = d.get("price")
    if price is not None:
        f = price.get("for")
        if not (isinstance(f, dict) and set(f) == {"view", "consumer"}):
            stop("the price's 'for' is not { view, consumer }")
        price = replaced(price, "for", "for", {"read": f"{f['view']}/{f['consumer']}", "reader": f["consumer"]})

    # steps 1, 7, 8 and the rest: every other member is copied where it stands
    out = {}
    for k, v in d.items():
        if k == "spec":
            out[k] = TO
        elif k == "views":
            out["views"] = new_views
            out["reads"] = reads
        elif k == "certificate":
            out["certificates"] = [cert]
        elif k == "price":
            out[k] = price
        else:
            out[k] = v
    return digests(out)


def convert_text(text):
    return dump(migrate(load(text))) + "\n"


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--in", dest="inp")
    ap.add_argument("--out")
    ap.add_argument("--registry")
    ap.add_argument("--out-dir")
    a = ap.parse_args()
    if a.inp and not a.registry:
        try:
            text = convert_text(pathlib.Path(a.inp).read_text(encoding="utf-8"))
        except Stop as e:
            print(f"stopped: {e}", file=sys.stderr)
            return 1
        if a.out:
            pathlib.Path(a.out).write_text(text, encoding="utf-8")
        else:
            sys.stdout.write(text)
        return 0
    if a.registry and a.out_dir and not a.inp:
        src, dst = pathlib.Path(a.registry), pathlib.Path(a.out_dir)
        dst.mkdir(parents=True, exist_ok=True)
        stopped, done = [], 0
        for f in sorted(src.glob("*.json")):
            raw = f.read_text(encoding="utf-8")
            if json.loads(raw).get("spec") == TO:
                (dst / f.name).write_text(raw, encoding="utf-8")  # a cut, a stake or a thing already in HSL: copied as it stands
                done += 1
                continue
            try:
                text = convert_text(raw)
            except Stop as e:
                stopped.append(f"{f.name}: {e}")
                continue
            (dst / f.name).write_text(text, encoding="utf-8")
            done += 1
        print(f"converted {done} of {done + len(stopped)}")
        for s in stopped:
            print(f"stopped: {s}")
        return 1 if stopped else 0
    ap.error("give --in [--out], or --registry and --out-dir")


if __name__ == "__main__":
    sys.exit(main())
