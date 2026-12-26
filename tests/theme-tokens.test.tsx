// @vitest-environment jsdom
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { Badge } from "@particle-academy/react-fancy";
import { CertificateView } from "../src/components/CertificateView";
import { CurriculumOverview } from "../src/components/CurriculumOverview";
import { TestRunner } from "../src/components/TestRunner";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/**
 * Classes are resolved the way Tailwind and the browser do: `/NN` is the alpha, and
 * `var(--token, fallback)` is the token when a host sets it, else the fallback.
 */
type Tokens = Record<string, string>;

function resolveVar(value: string, tokens: Tokens): string {
  const match = /^var\((--fancy-[a-z0-9-]+),(.*)\)$/.exec(value);
  if (!match) return value;
  return tokens[match[1] as string] ?? resolveVar(match[2] as string, tokens);
}

/** `dark:bg-[color:var(--fancy-p-x-500,var(--color-rose-500))]/10` to `dark:bg-rose-500/10`. */
function paint(cls: string, tokens: Tokens = {}): string {
  const match = /^(.*)-\[color:(.*)\](\/\d+)?$/.exec(cls);
  if (!match) return cls;
  const colour = resolveVar(match[2] as string, tokens).replace(/^var\(--color-([a-z]+-\d+)\)$/, "$1");
  return `${match[1]}-${colour}${match[3] ?? ""}`;
}

/** Every class of `el`, painted and sorted, so two elements can be compared whole. */
const classes = (el: Element, tokens?: Tokens) => [...el.classList].map((c) => paint(c, tokens)).sort();
/** The classes that still name a fixed palette colour once every token is set. */
const FIXED = /-(?:zinc|green|violet|indigo|blue)-\d+/;
/** Every token `el` reads, each set to a colour of its own. */
const allTokens = (el: Element): Tokens =>
  Object.fromEntries([...el.className.matchAll(/--fancy-[a-z0-9-]+/g)].map(([t], i) => [t, `#0000${String(i).padStart(2, "0")}`]));

const roots: Root[] = [];
afterEach(() => {
  act(() => roots.splice(0).forEach((r) => r.unmount()));
  document.body.innerHTML = "";
});
function mount(el: ReactElement): HTMLElement {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  roots.push(root);
  act(() => root.render(el));
  return host;
}
const badges = (host: HTMLElement) => [...host.querySelectorAll("[data-react-fancy-badge]")];

const base = { description: null, sort_order: 0, metadata: null };
const curriculum = { ...base, id: 1, slug: "c", title: "C", is_published: false, courses: [{ ...base, id: 2, slug: "d", title: "D", is_published: true, estimated_minutes: 90 }] };
const quiz = {
  id: 1, slug: "t", title: "T", description: null, course_id: 1, module_id: null, lesson_id: null, passing_score: 50, time_limit_seconds: null,
  max_attempts: null, is_final: false, randomize_questions: false,
  questions: [{ id: 1, test_id: 1, prompt: "?", type: "short_answer" as const, points: 2, sort_order: 0 }],
};
const neutral = () => [
  ...badges(mount(<CurriculumOverview curriculum={curriculum} />)),
  ...badges(mount(<TestRunner test={quiz} onSubmit={() => Promise.reject(new Error("unused"))} />)).filter((b) => b.textContent === "2 pts"),
];

describe("grey badges follow the kit's tokens", () => {
  it("with no token set, each is exactly the zinc badge react-fancy paints", () => {
    const [old] = badges(mount(<Badge color="zinc" variant="soft" size="sm">x</Badge>));
    const found = neutral();
    expect(found.map((b) => b.textContent)).toEqual(["Draft", "1 course", "~2h", "90 min", "2 pts"]);
    for (const b of found) expect(classes(b)).toEqual(classes(old!));
  });

  it("setting the tokens repaints every colour, in light and dark", () => {
    for (const b of neutral()) {
      const tokens = allTokens(b);
      expect(Object.keys(tokens)).toHaveLength(4);
      expect(classes(b, tokens).filter((c) => FIXED.test(c))).toEqual([]);
    }
  });
});

describe("the certificate follows the kit's tokens", () => {
  /**
   * Its sheet and headings already read `--fancy-surface` and `--fancy-text`. The
   * body ink, the eyebrow and the frame did not, so a dark theme left brown ink on
   * a dark sheet.
   */
  const colours = (tokens?: Tokens) => {
    const host = mount(
      <CertificateView certificate={{ id: 1, enrollment_id: 1, verification_code: "V", issued_at: "2026-01-01T00:00:00Z", pdf_path: null, metadata: null }} pdfUrl="/c.pdf" />,
    );
    const ink = (text: string) => {
      const el = [...host.querySelectorAll("[data-react-fancy-text]")].find((e) => e.textContent!.includes(text))!;
      return classes(el, tokens).filter((c) => /^!text-/.test(c) && /#/.test(c));
    };
    const frame = [...host.querySelectorAll<HTMLElement>("[style]")].map((e) => e.getAttribute("style")!).find((s) => s.includes("double"))!;
    return {
      eyebrow: ink("Certificate of Completion"),
      body: [ink("This is to certify"), ink("has successfully completed")],
      frame: /border: 8px double (.*?);?$/.exec(frame)![1]!.replace(/^var\(.*\)$/, (v) => resolveVar(v, tokens ?? {})),
    };
  };

  it("with no token set, the ink and frame are the browns they always were", () => {
    expect(colours()).toEqual({ eyebrow: ["!text-#8a6d3b"], body: [["!text-#5b4a33"], ["!text-#5b4a33"]], frame: "#b08d57" });
  });

  it("each follows its token", () => {
    expect(colours({ "--fancy-text-muted": "#000001", "--fancy-text-soft": "#000002", "--fancy-border": "#000003" })).toEqual({
      eyebrow: ["!text-#000001"], body: [["!text-#000002"], ["!text-#000002"]], frame: "#000003",
    });
  });
});
