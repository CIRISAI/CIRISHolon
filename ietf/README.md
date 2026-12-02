# The Holon Internet-Draft

`draft-moore-ciris-holon-decl` is the holon declaration (`standard/HOLON-DECL.md`,
format `ciris/holon-decl/0`) in Internet-Draft form. It is NOT submitted, the format is NOT
frozen, and nothing is signed.

- Source: `draft-moore-ciris-holon-decl.md` (kramdown-rfc; edit this).
- Released revision: the row of `SUITE.tsv`; its stamped source, `.xml`, `.txt` and `.html` are beside it.
- Build: `python3 tools/build_ietf_draft.py draft-moore-ciris-holon-decl` (stamps the revision,
  parses the CDDL block, runs kramdown-rfc and xml2rfc, fails on any warning).
  `--check` rebuilds the stamped copy and compares byte for byte.
  Needs `gem install --user-install kramdown-rfc cddl` and `xml2rfc` from pip.
- The build tool is the CIRIS Constitution's `tools/build_ietf_companion.py`, unchanged.
- It cites `draft-moore-scitt-ciris-ceg` for the signed row; that draft does not cite this one.

Submitting is the author's step.
