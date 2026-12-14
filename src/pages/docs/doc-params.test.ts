import {
  applyDocParams,
  isInteractive,
  parseDocParams,
  stripDocParams,
} from "./doc-params";

const PAGE = `# Title

<!-- blutils:param label="Database directory" default="blutils_db" -->
<!--   blutils:param   label="SRA run"   default="SRR20752596"   -->

Text with blutils_db in it.
`;

const text = (segments: { text: string }[]) => segments.map((segment) => segment.text).join("");

describe("parseDocParams", () => {
  test("returns the declared parameters in order", () => {
    expect(parseDocParams(PAGE)).toEqual([
      { label: "Database directory", default: "blutils_db" },
      { label: "SRA run", default: "SRR20752596" },
    ]);
  });

  test("a page without declarations has no parameters", () => {
    expect(parseDocParams("# Title\n\n<!-- a plain comment -->\n")).toEqual([]);
  });

  test("a default declared twice is kept once, with the first label", () => {
    const page =
      '<!-- blutils:param label="First" default="out" -->\n<!-- blutils:param label="Second" default="out" -->\n';
    expect(parseDocParams(page)).toEqual([{ label: "First", default: "out" }]);
  });

  test("parsing twice gives the same result (no regex state leaks)", () => {
    expect(parseDocParams(PAGE)).toEqual(parseDocParams(PAGE));
  });
});

describe("stripDocParams", () => {
  test("removes the declarations and their lines, keeping everything else", () => {
    expect(stripDocParams(PAGE)).toBe("# Title\n\n\nText with blutils_db in it.\n");
  });

  test("keeps ordinary comments", () => {
    expect(stripDocParams("<!-- a plain comment -->\n")).toBe("<!-- a plain comment -->\n");
  });
});

describe("isInteractive", () => {
  test.each(["interactive", "copy interactive", "  interactive  "])("%p opts in", (meta) => {
    expect(isInteractive(meta)).toBe(true);
  });

  test.each([undefined, null, "", "noninteractive", "interactive-ish"])("%p does not opt in", (meta) => {
    expect(isInteractive(meta)).toBe(false);
  });
});

describe("applyDocParams", () => {
  const params = parseDocParams(PAGE);

  test("without typed values the command is unchanged and the defaults are marked", () => {
    const segments = applyDocParams("blu build-db download ncbi-16s -o blutils_db", params, {});
    expect(segments).toEqual([
      { text: "blu build-db download ncbi-16s -o ", param: false },
      { text: "blutils_db", param: true },
    ]);
  });

  test("every occurrence of a default is replaced by the typed value", () => {
    const segments = applyDocParams("-d blutils_db/a -t blutils_db/b", params, {
      blutils_db: "/data/refs",
    });
    expect(text(segments)).toBe("-d /data/refs/a -t /data/refs/b");
    expect(segments.filter((segment) => segment.param)).toHaveLength(2);
  });

  test("several parameters are replaced independently", () => {
    const segments = applyDocParams("qc/SRR20752596 blutils_db", params, {
      blutils_db: "db",
      SRR20752596: "ERR1",
    });
    expect(text(segments)).toBe("qc/ERR1 db");
  });

  test("an empty or blank value falls back to the default", () => {
    expect(text(applyDocParams("-o blutils_db", params, { blutils_db: "   " }))).toBe("-o blutils_db");
  });

  test("the typed value is trimmed", () => {
    expect(text(applyDocParams("-o blutils_db", params, { blutils_db: " out " }))).toBe("-o out");
  });

  test("a typed value containing another default is not replaced again", () => {
    const segments = applyDocParams("-o blutils_db", params, { blutils_db: "SRR20752596" });
    expect(text(applyDocParams(text(segments), [], {}))).toBe("-o SRR20752596");
    expect(
      text(applyDocParams("-o blutils_db", params, { blutils_db: "SRR20752596", SRR20752596: "X" }))
    ).toBe("-o SRR20752596");
  });

  test("the longer default wins when one contains the other", () => {
    const nested = [
      { label: "Short", default: "out" },
      { label: "Long", default: "out_dir" },
    ];
    expect(text(applyDocParams("cd out_dir && ls out", nested, { out: "A", out_dir: "B" }))).toBe(
      "cd B && ls A"
    );
  });

  test("defaults with regex metacharacters are matched literally", () => {
    const dotted = [{ label: "File", default: "a.b" }];
    expect(text(applyDocParams("a.b axb", dotted, { "a.b": "Z" }))).toBe("Z axb");
  });

  test("a page without parameters returns the text as one fixed segment", () => {
    expect(applyDocParams("ls", [], {})).toEqual([{ text: "ls", param: false }]);
  });
});
