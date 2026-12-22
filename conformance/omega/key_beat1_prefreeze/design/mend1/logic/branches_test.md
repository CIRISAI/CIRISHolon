# scratch

```prereview
[
{
"kind": "branches",
"first_match": true,
"outcomes": {
"gates": [
"green",
"red"
],
"POS": [
"PEAK",
"FLAT"
]
},
"branches": [
{
"id": "GATE-RED",
"when": {
"gates": [
"red"
]
}
},
{
"id": "WPE-PERIOD",
"when": {
"POS": [
"PEAK"
]
}
},
{
"id": "WPE-NO-PERIOD",
"when": {
"POS": [
"FLAT"
]
}
}
]
},
{
"kind": "branches",
"first_match": true,
"outcomes": {
"gates": [
"green",
"red"
],
"TXT": [
"PEAK",
"FLAT"
]
},
"branches": [
{
"id": "GATE-RED",
"when": {
"gates": [
"red"
]
}
},
{
"id": "TEXT-PERIOD",
"when": {
"TXT": [
"PEAK"
]
}
},
{
"id": "TEXT-NO-PERIOD",
"when": {
"TXT": [
"FLAT"
]
}
}
]
},
{
"kind": "branches",
"first_match": true,
"outcomes": {
"gates": [
"green",
"red"
],
"K15": [
"none",
"all-shared",
"some-unshared",
"unpaired"
],
"C15": [
"yes",
"no"
],
"UNR": [
"yes",
"no"
],
"REST": [
"other",
"conf",
"none"
]
},
"branches": [
{
"id": "GATE-RED",
"when": {
"gates": [
"red"
]
}
},
{
"id": "ARCHITECTURE-15",
"when": {
"K15": [
"all-shared"
]
}
},
{
"id": "PERIOD-15 or RETURN-15",
"when": {
"K15": [
"some-unshared"
]
}
},
{
"id": "CONFOUNDED(15)",
"when": {
"C15": [
"yes"
]
}
},
{
"id": "UNRESOLVED (a 15 unpaired)",
"when": {
"K15": [
"unpaired"
]
}
},
{
"id": "UNRESOLVED (a key or write)",
"when": {
"UNR": [
"yes"
]
}
},
{
"id": "PERIOD-OTHER or RETURN-OTHER",
"when": {
"REST": [
"other"
]
}
},
{
"id": "CONFOUNDED(p)",
"when": {
"REST": [
"conf"
]
}
},
{
"id": "NO-PERIOD or NO-RETURN",
"when": {
"REST": [
"none"
]
}
}
]
},
{
"kind": "branches",
"first_match": true,
"outcomes": {
"gates": [
"green",
"red"
],
"KEYS": [
"refused",
"read"
],
"PD": [
"2",
"other"
]
},
"branches": [
{
"id": "GATE-RED",
"when": {
"gates": [
"red"
]
}
},
{
"id": "UNRESOLVED",
"when": {
"KEYS": [
"refused"
]
}
},
{
"id": "DEPTH-2",
"when": {
"PD": [
"2"
]
}
},
{
"id": "DEPTH-NOT-2",
"when": {
"PD": [
"other"
]
}
}
]
},
{
"kind": "branches",
"first_match": true,
"outcomes": {
"gates": [
"green",
"red"
],
"S15": [
"none",
"all-shared",
"mirror-unshared",
"period-unshared",
"unpaired"
],
"C15": [
"yes",
"no"
],
"UNR": [
"yes",
"no"
],
"REST": [
"other",
"conf",
"none"
],
"FLOOR": [
"blind",
"seen"
]
},
"branches": [
{
"id": "GATE-RED",
"when": {
"gates": [
"red"
]
}
},
{
"id": "ARCHITECTURE-15",
"when": {
"S15": [
"all-shared"
]
}
},
{
"id": "MIRROR-15",
"when": {
"S15": [
"mirror-unshared"
]
}
},
{
"id": "PERIOD-15",
"when": {
"S15": [
"period-unshared"
]
}
},
{
"id": "CONFOUNDED(15)",
"when": {
"C15": [
"yes"
]
}
},
{
"id": "UNRESOLVED (a 15 unpaired)",
"when": {
"S15": [
"unpaired"
]
}
},
{
"id": "UNRESOLVED (a write)",
"when": {
"UNR": [
"yes"
]
}
},
{
"id": "PERIOD-OTHER",
"when": {
"REST": [
"other"
]
}
},
{
"id": "CONFOUNDED(p)",
"when": {
"REST": [
"conf"
]
}
},
{
"id": "BLIND",
"when": {
"FLOOR": [
"blind"
]
}
},
{
"id": "NO-PERIOD",
"when": {
"FLOOR": [
"seen"
]
}
}
]
},
{
"kind": "branches",
"first_match": true,
"outcomes": {
"gates": [
"green",
"red"
],
"HOLD": [
"some",
"none"
],
"UNR": [
"yes",
"no"
],
"VOIDW": [
"yes",
"no"
]
},
"branches": [
{
"id": "GATE-RED",
"when": {
"gates": [
"red"
]
}
},
{
"id": "CHAIN-HOLDS",
"when": {
"HOLD": [
"some"
]
}
},
{
"id": "UNRESOLVED",
"when": {
"UNR": [
"yes"
]
}
},
{
"id": "VOID",
"when": {
"VOIDW": [
"yes"
]
}
},
{
"id": "CHAIN-BREAKS",
"when": {
"VOIDW": [
"no"
]
}
}
]
},
{
"kind": "branches",
"first_match": true,
"outcomes": {
"gates": [
"green",
"red"
],
"MW": [
"none",
"all-shared",
"held",
"unread",
"split",
"unpaired"
],
"C15": [
"yes",
"no"
],
"UNR": [
"yes",
"no"
],
"FLOOR": [
"blind",
"seen"
]
},
"branches": [
{
"id": "GATE-RED",
"when": {
"gates": [
"red"
]
}
},
{
"id": "ARCHITECTURE-15",
"when": {
"MW": [
"all-shared"
]
}
},
{
"id": "BEAT-HELD",
"when": {
"MW": [
"held"
]
}
},
{
"id": "VOID",
"when": {
"MW": [
"unread"
]
}
},
{
"id": "BEAT-SPLIT",
"when": {
"MW": [
"split"
]
}
},
{
"id": "CONFOUNDED",
"when": {
"C15": [
"yes"
]
}
},
{
"id": "UNRESOLVED (a mirror write unpaired)",
"when": {
"MW": [
"unpaired"
]
}
},
{
"id": "UNRESOLVED (a write)",
"when": {
"UNR": [
"yes"
]
}
},
{
"id": "BLIND",
"when": {
"FLOOR": [
"blind"
]
}
},
{
"id": "NO-BEAT",
"when": {
"FLOOR": [
"seen"
]
}
}
]
}
]
```
