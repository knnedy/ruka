import { describe, expect, it } from "vitest";
import { csvLine, parseCsv } from "@/lib/csv/csv";

describe("parseCsv", () => {
  it("reads quoted fields, doubled quotes, commas and line breaks inside quotes", () => {
    const text = '\ufeffDestination,Title\r\n"https://a.com/?x=1,2","Say ""hi""\nthere"\r\nhttps://b.com,\r\n\r\n';
    expect(parseCsv(text)).toEqual([
      ["Destination", "Title"],
      ["https://a.com/?x=1,2", 'Say "hi"\nthere'],
      ["https://b.com", ""],
    ]);
  });

  it("reads a last line without a line break, and skips blank lines", () => {
    expect(parseCsv("a,b\n\n1,2")).toEqual([["a", "b"], ["1", "2"]]);
  });
});

describe("csvLine", () => {
  it("quotes what needs it and ends with CRLF", () => {
    expect(csvLine(["a,b", 'say "x"', 3, null, true])).toBe('"a,b","say ""x""",3,,true\r\n');
  });

  it("stops spreadsheets running a cell as a formula", () => {
    expect(csvLine(["=HYPERLINK(\"x\")", "+1", "-2", "@cmd", "fine"])).toBe(`"'=HYPERLINK(""x"")",'+1,'-2,'@cmd,fine\r\n`);
  });

  it("round-trips through parseCsv", () => {
    const values = ["https://x.com/a?b=1,2", 'He said "go"', "two\nlines"];
    expect(parseCsv(csvLine(values))).toEqual([values]);
  });
});
