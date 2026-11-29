#!/usr/bin/env python3
"""stabfid45_run.py -- the recorded run of STABFID-45 (conformance/rank/STABFID45_PREREG.md + AMENDMENT_1).

Runs every gate and plant in a fixed order, appending EVERYTHING (command, stdout, stderr, wall time, peak RSS,
exit status) to stabfid45_raw.log, and the staked witnesses to stabfid45_witnesses.jsonl. Section names on the
command line select a subset (default: all). Binaries are compiled from the committed sources into BIN.
Rules (prereg G7): the GPU must be idle before each GPU run; a run over 600 s is stopped and recorded, not cut down.
"""
import json, os, subprocess, sys, time, shlex

HERE = os.path.dirname(os.path.abspath(__file__))
BIN = os.environ.get("STABFID45_BIN", "/tmp/stabfid45_bin")
LOG = os.path.join(HERE, "stabfid45_raw.log")
WIT = os.path.join(HERE, "stabfid45_witnesses.jsonl")
VER = os.path.join(HERE, "stabfid45_verify.py")
os.makedirs(BIN, exist_ok=True)
EVENTS = {}                                              # label -> list of parsed JSON events

def log(s):
    with open(LOG, "a") as f:
        f.write(s + "\n")

def gpu_idle():
    out = subprocess.run(["nvidia-smi", "--query-compute-apps=pid", "--format=csv,noheader"], capture_output=True, text=True).stdout.strip()
    util = subprocess.run(["nvidia-smi", "--query-gpu=utilization.gpu", "--format=csv,noheader,nounits"], capture_output=True, text=True).stdout.strip()
    return out == "" and int(util.split()[0]) < 5

def run(label, cmd, gpu=False, timeout=600):
    if gpu:
        for _ in range(60):
            if gpu_idle():
                break
            time.sleep(5)
        else:
            log("### %s: GPU NOT IDLE, run refused" % label)
            sys.exit("GPU not idle")
    log("### [%s] %s" % (label, " ".join(shlex.quote(c) for c in cmd)))
    t0 = time.time()
    try:
        p = subprocess.run(["/usr/bin/time", "-f", "### peak_rss_kb=%M", "timeout", str(timeout)] + cmd, capture_output=True, text=True)
        out, err, rc = p.stdout, p.stderr, p.returncode
    except Exception as e:                                # pragma: no cover
        out, err, rc = "", repr(e), -1
    dt = time.time() - t0
    log(out.rstrip())
    if err.strip():
        log(err.rstrip())
    log("### [%s] exit=%d wall=%.2fs%s" % (label, rc, dt, "  (TIMEOUT: stopped at %ds, not cut down)" % timeout if rc == 124 else ""))
    evs = []
    for line in out.splitlines():
        line = line.strip()
        if line.startswith("{") and line.endswith("}"):
            try:
                evs.append(json.loads(line))
            except ValueError:
                pass
    EVENTS[label] = evs
    return rc, out, evs

def sector(evs, k):
    for e in evs:
        if e.get("event") == "sector" and e.get("k") == k:
            return e
    return None

def main():
    want = set(sys.argv[1:]) or {"py", "g6", "build", "g3half", "g3cs", "g3sym", "main", "witness", "plants", "p1", "p2", "p4"}
    rev = subprocess.run(["git", "-C", HERE, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    log("=" * 100)
    log("### STABFID-45 recorded run, instrument commit %s, %s" % (rev, time.strftime("%Y-%m-%d %H:%M:%S")))
    log("### nvidia-smi: " + subprocess.run(["nvidia-smi", "--query-gpu=name,driver_version,memory.used", "--format=csv,noheader"], capture_output=True, text=True).stdout.strip())

    n9, n10, k5 = BIN + "/n9w", BIN + "/n10w", BIN + "/stab_align_k5"
    if "build" in want:
        for src, exe in (("stabfid4_n9_witness_cuda.cu", n9), ("stabfid5_n10_witness_cuda.cu", n10)):
            rc, _, _ = run("build " + src, ["nvcc", "-O3", "-arch=sm_89", "-std=c++17", os.path.join(HERE, src), "-o", exe], timeout=900)
            assert rc == 0
        rc, _, _ = run("build g6", ["g++", "-O3", "-march=native", "-fopenmp", "-std=c++17", os.path.join(HERE, "stab_align_k5_driver.cpp"), "-o", k5], timeout=900)
        assert rc == 0
    py = lambda *a: [sys.executable, VER] + list(a)

    if "py" in want:
        run("selftest", py("selftest"))
        rc, out, _ = run("G2 brute5", py("brute5"), timeout=900)
        run("G3-real", py("real-reduction"), timeout=900)
        run("G4 arithmetic", py("coverage"))
        for line in out.splitlines():                       # the n = 5 witness for the witness file
            if line.startswith("{") and '"F_A"' in line:
                d = json.loads(line)
                w = d["witness"]
                rec = {"name": "k5-brute5", "target": "k5", "n": 5, "k": w["k"], "x0": w["x0"], "basis": w["basis"],
                       "q_pairs": w["q_pairs"], "b": w["b"], "c": w["c"], "claimed": d["F_A"]}
                with open(WIT, "a") as f:
                    f.write(json.dumps(rec) + "\n")

    if "g6" in want:
        run("G6 alignment K5", [k5], timeout=1800)

    if "g3half" in want:
        run("G3-half n6", [n9, "--target", "ccz2", "--kmin", "6", "--kmax", "6", "--both"], gpu=True)
        run("G3-half n7", [n9, "--target", "ccz_k4", "--kmin", "6", "--kmax", "7", "--both"], gpu=True)
        run("G3-half n8", [n9, "--target", "k4x2", "--kmin", "7", "--kmax", "8", "--both"], gpu=True)
        for name, exe, tgt, pr in (("n9", n9, "ccz3", 64), ("n10", n10, "k5x2", 64)):
            pf = os.path.join(BIN, "probe_%s.json" % name)
            run("G3-half probe %s" % name, [exe, "--target", tgt, "--probe", str(pr), "--seed", "45", "--probe-out", pf], gpu=True)
            run("G3-half probe-check %s" % name, py("probe-check", pf), timeout=900)

    if "g3cs" in want:
        run("G3-CS n6 all k", [n9, "--target", "ccz2", "--kmin", "0", "--kmax", "6"], gpu=True)
        run("G3-CS n7 all k", [n9, "--target", "ccz_k4", "--kmin", "0", "--kmax", "7"], gpu=True)
        run("G3-CS n9 k=6", [n9, "--target", "ccz3", "--kmin", "6", "--kmax", "6"], gpu=True)
        run("G3-CS n10 k=7 sample", [n10, "--target", "k5x2", "--sample-sector", "7", "--sample", "2000", "--seed", "45"], gpu=True)

    if "g3sym" in want:
        for tgt, ks in (("ccz2", (5, 4)), ("ccz_k4", (6, 5)), ("k4x2", (7, 6)), ("ccz3", (8, 7))):
            for k in ks:
                rc, _, ev = run("G3-sym %s k=%d" % (tgt, k), [n9, "--target", tgt, "--kmin", str(k), "--kmax", str(k), "--symcheck", str(k)], gpu=True)
                run("G3-sym %s k=%d identity group" % (tgt, k), [n9, "--target", tgt, "--group", "none", "--kmin", str(k), "--kmax", str(k)], gpu=True)
        for k in (8, 9):
            run("G3-sym k5x2 k=%d sampled" % k, [n10, "--target", "k5x2", "--kmin", str(k), "--kmax", str(k), "--symcheck", str(k), "--sample", "32", "--seed", "45"], gpu=True)
        run("G3-sym k5x2 k=10 pairs", [n10, "--target", "k5x2", "--kmin", "10", "--kmax", "10", "--pairs-check", "32", "--seed", "45"], gpu=True)

    if "main" in want:
        if os.path.exists(WIT):
            pass
        rc, out, ev9 = run("G4 T9 clean", [n9, "--target", "ccz3", "--kmin", "7", "--kmax", "9", "--witness-out", WIT], gpu=True)
        rc, out, ev10 = run("G4 T10 clean", [n10, "--target", "k5x2", "--kmin", "8", "--kmax", "10", "--witness-out", WIT], gpu=True)
        v9 = sector(ev9, 9)["max_tot"]
        v10 = sector(ev10, 10)["max_tot"]
        run("tie count T9 k=9 clean", [n9, "--target", "ccz3", "--kmin", "9", "--kmax", "9", "--tie-target", str(v9)], gpu=True)
        run("tie count T10 k=10 clean", [n10, "--target", "k5x2", "--kmin", "10", "--kmax", "10", "--tie-target", str(v10)], gpu=True)
        with open(os.path.join(BIN, "clean_tots.json"), "w") as f:
            json.dump({"v9": v9, "v10": v10}, f)

    if "witness" in want:
        run("G1 verify-witness", py("verify-witness", WIT), timeout=900)
        run("G4 orbits-check", py("orbits-check", LOG))

    if "plants" in want:
        run("P2a/P3 plants", py("plants", WIT), timeout=900)

    ct = json.load(open(os.path.join(BIN, "clean_tots.json"))) if os.path.exists(os.path.join(BIN, "clean_tots.json")) else {}
    if "p1" in want:
        run("P1 n6", [n9, "--target", "ccz2", "--kmin", "6", "--kmax", "6", "--fault"], gpu=True)
        run("P1 n9", [n9, "--target", "ccz3", "--kmin", "9", "--kmax", "9", "--fault"], gpu=True)
        run("P1 n10", [n10, "--target", "k5x2", "--kmin", "10", "--kmax", "10", "--fault"], gpu=True)
    if "p2" in want:
        run("P2b n9", [n9, "--target", "ccz3", "--kmin", "9", "--kmax", "9", "--flip", "1", "--no-invariance-check", "--tie-target", str(ct["v9"])], gpu=True)
        run("P2b n10", [n10, "--target", "k5x2", "--kmin", "10", "--kmax", "10", "--flip", ",".join(str(1 << j) for j in range(10)), "--tie-target", str(ct["v10"])], gpu=True)
    if "p4" in want:
        for which in ("last", "largest"):
            run("P4 n9 %s" % which, [n9, "--target", "ccz3", "--kmin", "8", "--kmax", "8", "--drop-rep", which], gpu=True)
            run("P4 n10 %s" % which, [n10, "--target", "k5x2", "--kmin", "9", "--kmax", "9", "--drop-rep", which], gpu=True)
    log("### run complete %s" % time.strftime("%Y-%m-%d %H:%M:%S"))

if __name__ == "__main__":
    main()
