//! A minimal JSON reader (std only) for the OVERSHOOT-1 files: objects, arrays, numbers (also the tokens
//! `NaN`, `Infinity`, `-Infinity` that Python's `json` writes), strings, booleans, null.

#[derive(Clone, Debug, PartialEq)]
pub enum Json {
    Null,
    Bool(bool),
    Num(f64),
    Str(String),
    Arr(Vec<Json>),
    Obj(Vec<(String, Json)>),
}

impl Json {
    /// Object member by key.
    pub fn get(&self, key: &str) -> Option<&Json> {
        match self {
            Json::Obj(v) => v.iter().find(|(k, _)| k == key).map(|(_, x)| x),
            _ => None,
        }
    }
    pub fn num(&self) -> Option<f64> {
        match self {
            Json::Num(x) => Some(*x),
            _ => None,
        }
    }
    pub fn str(&self) -> Option<&str> {
        match self {
            Json::Str(s) => Some(s),
            _ => None,
        }
    }
    pub fn arr(&self) -> Option<&Vec<Json>> {
        match self {
            Json::Arr(v) => Some(v),
            _ => None,
        }
    }
    pub fn bool(&self) -> Option<bool> {
        match self {
            Json::Bool(b) => Some(*b),
            _ => None,
        }
    }
    /// `self[key]` as a number, panicking with the key named (the files are the record's own).
    pub fn n(&self, key: &str) -> f64 {
        self.get(key).and_then(|x| x.num()).unwrap_or_else(|| panic!("json: no number at key {}", key))
    }
}

struct P<'a> {
    s: &'a [u8],
    i: usize,
}

impl<'a> P<'a> {
    fn ws(&mut self) {
        while self.i < self.s.len() && (self.s[self.i] as char).is_ascii_whitespace() {
            self.i += 1;
        }
    }
    fn lit(&mut self, t: &str) -> bool {
        if self.s[self.i..].starts_with(t.as_bytes()) {
            self.i += t.len();
            true
        } else {
            false
        }
    }
    fn value(&mut self) -> Result<Json, String> {
        self.ws();
        if self.i >= self.s.len() {
            return Err("unexpected end".to_string());
        }
        let c = self.s[self.i] as char;
        match c {
            '{' => {
                self.i += 1;
                let mut v: Vec<(String, Json)> = Vec::new();
                loop {
                    self.ws();
                    if self.s[self.i] as char == '}' {
                        self.i += 1;
                        break;
                    }
                    let k = match self.value()? {
                        Json::Str(k) => k,
                        _ => return Err("object key is not a string".to_string()),
                    };
                    self.ws();
                    if self.s[self.i] as char != ':' {
                        return Err(format!("expected ':' at {}", self.i));
                    }
                    self.i += 1;
                    let x = self.value()?;
                    v.push((k, x));
                    self.ws();
                    if self.s[self.i] as char == ',' {
                        self.i += 1;
                    }
                }
                Ok(Json::Obj(v))
            }
            '[' => {
                self.i += 1;
                let mut v: Vec<Json> = Vec::new();
                loop {
                    self.ws();
                    if self.s[self.i] as char == ']' {
                        self.i += 1;
                        break;
                    }
                    v.push(self.value()?);
                    self.ws();
                    if self.s[self.i] as char == ',' {
                        self.i += 1;
                    }
                }
                Ok(Json::Arr(v))
            }
            '"' => {
                self.i += 1;
                let mut out = String::new();
                while self.s[self.i] as char != '"' {
                    if self.s[self.i] as char == '\\' {
                        self.i += 1;
                        let e = self.s[self.i] as char;
                        out.push(match e {
                            'n' => '\n',
                            't' => '\t',
                            other => other,
                        });
                    } else {
                        out.push(self.s[self.i] as char);
                    }
                    self.i += 1;
                }
                self.i += 1;
                Ok(Json::Str(out))
            }
            _ => {
                if self.lit("true") {
                    return Ok(Json::Bool(true));
                }
                if self.lit("false") {
                    return Ok(Json::Bool(false));
                }
                if self.lit("null") {
                    return Ok(Json::Null);
                }
                if self.lit("NaN") {
                    return Ok(Json::Num(f64::NAN));
                }
                if self.lit("-Infinity") {
                    return Ok(Json::Num(f64::NEG_INFINITY));
                }
                if self.lit("Infinity") {
                    return Ok(Json::Num(f64::INFINITY));
                }
                let st = self.i;
                while self.i < self.s.len() && matches!(self.s[self.i] as char, '0'..='9' | '-' | '+' | '.' | 'e' | 'E') {
                    self.i += 1;
                }
                std::str::from_utf8(&self.s[st..self.i])
                    .map_err(|e| e.to_string())?
                    .parse::<f64>()
                    .map(Json::Num)
                    .map_err(|e| format!("number at {}: {}", st, e))
            }
        }
    }
}

/// Parse one JSON value from `text`.
pub fn parse(text: &str) -> Result<Json, String> {
    let mut p = P { s: text.as_bytes(), i: 0 };
    p.value()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_nested_values_and_python_tokens() {
        let j = parse("{\"a\": [1, 2.5e-3, {\"b\": true}], \"c\": \"x\", \"d\": NaN, \"e\": -1e+2, \"f\": null}").unwrap();
        assert_eq!(j.get("a").unwrap().arr().unwrap().len(), 3);
        assert_eq!(j.get("a").unwrap().arr().unwrap()[1].num().unwrap(), 2.5e-3);
        assert_eq!(j.get("a").unwrap().arr().unwrap()[2].get("b").unwrap().bool(), Some(true));
        assert_eq!(j.get("c").unwrap().str(), Some("x"));
        assert!(j.get("d").unwrap().num().unwrap().is_nan());
        assert_eq!(j.n("e"), -100.0);
        assert_eq!(j.get("f"), Some(&Json::Null));
    }

    #[test]
    fn round_trips_a_float_exactly() {
        let x: f64 = 0.1 + 0.2;
        let j = parse(&format!("[{:e}]", x)).unwrap();
        assert_eq!(j.arr().unwrap()[0].num().unwrap(), x);
    }
}
