# The Holon Situation Language Internet-Draft

`draft-moore-ciris-hsl` is the Holon Situation Language (HSL, `standard/HSL-DRAFT.md`,
format `ciris/hsl/0`) in Internet-Draft form. It is NOT submitted, the format is NOT
frozen, and nothing is signed.

It replaces `draft-moore-ciris-holon-decl` (the holon declaration, `standard/HOLON-DECL.md`,
format `ciris/holon-decl/0`). That draft was never submitted and is superseded by this one;
this is a renamed and extended draft, not a revision of it, and a first submission is -00.
Its section "Changes from the Unsubmitted Holon Declaration Draft" lists what changed.

- Source: `draft-moore-ciris-hsl.md` (kramdown-rfc; edit this).
- Released revision: the row of `SUITE.tsv`; its stamped source, `.xml`, `.txt` and `.html` are beside it.
- Build: `python3 tools/build_ietf_draft.py draft-moore-ciris-hsl` (stamps the revision,
  parses the CDDL block, runs kramdown-rfc and xml2rfc, fails on any warning).
  `--check` rebuilds the stamped copy and compares byte for byte.
  Needs `gem install --user-install kramdown-rfc cddl` and `xml2rfc` from pip.
- The build tool is the CIRIS Constitution's `tools/build_ietf_companion.py`, unchanged.
- The CDDL block of the appendix is the schema `standard/hsl.cddl`, pasted in and re-wrapped,
  as the earlier draft carried `standard/holon_decl.cddl`.
- It cites `draft-moore-scitt-ciris-ceg` for the signed row; that draft does not cite this one.

Submitting is the author's step.
