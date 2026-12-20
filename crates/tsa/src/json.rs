pub type Id = usize;

pub enum Value {
    Null,
    Bool(bool),
    Number(f64),
    String(Text),
    Array(Vec<Id>),
    Object(Vec<(String, Id)>),
}

pub enum Text {
    Utf8(String),
    Utf16(Vec<u16>),
}

pub struct Json {
    values: Vec<Value>,
}

impl Json {
    pub fn parse(input: &str) -> Option<(Self, Id)> {
        let mut reader = Reader {
            source: input,
            position: 0,
            json: Json { values: Vec::new() },
        };
        let root = reader.value()?;
        reader.whitespace();
        if reader.position != reader.source.len() {
            return None;
        }
        Some((reader.json, root))
    }

    pub fn value(&self, id: Id) -> &Value {
        &self.values[id]
    }

    pub fn field(&self, id: Id, key: &str) -> Option<Id> {
        self.fields(id)?
            .iter()
            .find(|(name, _)| name == key)
            .map(|&(_, value)| value)
    }

    pub fn string(&self, id: Id) -> Option<&str> {
        match &self.values[id] {
            Value::String(Text::Utf8(text)) => Some(text),
            _ => None,
        }
    }

    pub fn bool(&self, id: Id) -> Option<bool> {
        match self.values[id] {
            Value::Bool(value) => Some(value),
            _ => None,
        }
    }

    pub fn number(&self, id: Id) -> Option<f64> {
        match self.values[id] {
            Value::Number(value) => Some(value),
            _ => None,
        }
    }

    pub fn is_null(&self, id: Id) -> bool {
        matches!(self.values[id], Value::Null)
    }

    pub fn items(&self, id: Id) -> Option<&[Id]> {
        match &self.values[id] {
            Value::Array(items) => Some(items),
            _ => None,
        }
    }

    pub fn fields(&self, id: Id) -> Option<&[(String, Id)]> {
        match &self.values[id] {
            Value::Object(fields) => Some(fields),
            _ => None,
        }
    }

    pub fn string_field(&self, id: Id, key: &str) -> Option<&str> {
        self.field(id, key).and_then(|value| self.string(value))
    }
}

struct Reader<'s> {
    source: &'s str,
    position: usize,
    json: Json,
}

impl Reader<'_> {
    fn peek(&self) -> Option<u8> {
        self.source.as_bytes().get(self.position).copied()
    }

    fn whitespace(&mut self) {
        while let Some(b' ' | b'\t' | b'\n' | b'\r') = self.peek() {
            self.position += 1;
        }
    }

    fn push(&mut self, value: Value) -> Id {
        self.json.values.push(value);
        self.json.values.len() - 1
    }

    fn expect(&mut self, literal: &str) -> Option<()> {
        if self.source[self.position..].starts_with(literal) {
            self.position += literal.len();
            Some(())
        } else {
            None
        }
    }

    fn separated(
        &mut self,
        close: u8,
        mut item: impl FnMut(&mut Self) -> Option<()>,
    ) -> Option<()> {
        self.position += 1;
        self.whitespace();
        if self.peek() == Some(close) {
            self.position += 1;
            return Some(());
        }
        loop {
            item(self)?;
            self.whitespace();
            match self.peek() {
                Some(b',') => self.position += 1,
                Some(byte) if byte == close => {
                    self.position += 1;
                    return Some(());
                }
                _ => return None,
            }
        }
    }

    fn value(&mut self) -> Option<Id> {
        self.whitespace();
        let value = match self.peek()? {
            b'n' => {
                self.expect("null")?;
                Value::Null
            }
            b't' => {
                self.expect("true")?;
                Value::Bool(true)
            }
            b'f' => {
                self.expect("false")?;
                Value::Bool(false)
            }
            b'"' => Value::String(self.string()?),
            b'[' => {
                let mut items = Vec::new();
                self.separated(b']', |reader| {
                    items.push(reader.value()?);
                    Some(())
                })?;
                Value::Array(items)
            }
            b'{' => {
                let mut fields = Vec::new();
                self.separated(b'}', |reader| {
                    reader.whitespace();
                    let Text::Utf8(key) = reader.string()? else {
                        return None;
                    };
                    reader.whitespace();
                    reader.expect(":")?;
                    fields.push((key, reader.value()?));
                    Some(())
                })?;
                Value::Object(fields)
            }
            b'-' | b'0'..=b'9' => {
                let start = self.position;
                while let Some(b'-' | b'+' | b'.' | b'e' | b'E' | b'0'..=b'9') = self.peek() {
                    self.position += 1;
                }
                let text = &self.source[start..self.position];
                Value::Number(text.parse::<f64>().ok()?)
            }
            _ => return None,
        };
        Some(self.push(value))
    }

    fn string(&mut self) -> Option<Text> {
        self.expect("\"")?;
        let mut units = Vec::new();
        loop {
            let start = self.position;
            while let Some(byte) = self.peek() {
                if byte == b'"' || byte == b'\\' {
                    break;
                }
                self.position += 1;
            }
            units.extend(self.source[start..self.position].encode_utf16());
            if self.peek()? == b'"' {
                self.position += 1;
                break;
            }
            self.position += 1;
            let escape = self.peek()?;
            self.position += 1;
            units.push(match escape {
                b'"' => u16::from(b'"'),
                b'\\' => u16::from(b'\\'),
                b'/' => u16::from(b'/'),
                b'b' => 0x08,
                b'f' => 0x0c,
                b'n' => u16::from(b'\n'),
                b'r' => u16::from(b'\r'),
                b't' => u16::from(b'\t'),
                b'u' => {
                    let digits = self.source.get(self.position..self.position + 4)?;
                    self.position += 4;
                    u16::from_str_radix(digits, 16).ok()?
                }
                _ => return None,
            });
        }
        Some(match String::from_utf16(&units) {
            Ok(text) => Text::Utf8(text),
            Err(_) => Text::Utf16(units),
        })
    }
}
