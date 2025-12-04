"use client";

import { useMemo, useRef, useState } from "react";

type TestStatus = "not-run" | "pass" | "fail" | "blocked";

type TestCase = {
  id: string;
  name: string;
  description: string;
  expected: string;
  status: TestStatus;
  owner: string;
  tags: string[];
  lastRun?: string;
  durationMs?: number;
};

const initialTestCases: TestCase[] = [
  {
    id: "T-101",
    name: "Homepage renders",
    description: "Verify the homepage loads with hero banner and CTA",
    expected: "Hero banner and CTA are visible within 2s",
    status: "pass",
    owner: "Taylor",
    tags: ["smoke", "ui"],
    lastRun: new Date().toISOString(),
    durationMs: 850,
  },
  {
    id: "T-102",
    name: "User can sign up",
    description: "Submit the signup form with valid data",
    expected: "User account is created and welcome email is sent",
    status: "fail",
    owner: "Alex",
    tags: ["critical", "api"],
    lastRun: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    durationMs: 2310,
  },
  {
    id: "T-103",
    name: "Dark mode toggle",
    description: "Switch to dark mode and reload the page",
    expected: "Dark mode preference persists across reloads",
    status: "not-run",
    owner: "Jordan",
    tags: ["ui"],
  },
  {
    id: "T-104",
    name: "Export CSV",
    description: "Export the reports table as CSV with filters applied",
    expected: "CSV downloads with filtered data only",
    status: "blocked",
    owner: "Sam",
    tags: ["reports", "download"],
  },
];

const statusLabels: Record<TestStatus, string> = {
  "not-run": "Not Run",
  pass: "Pass",
  fail: "Fail",
  blocked: "Blocked",
};

const statusColors: Record<TestStatus, string> = {
  "not-run": "bg-gray-100 text-gray-700",
  pass: "bg-emerald-100 text-emerald-700",
  fail: "bg-rose-100 text-rose-700",
  blocked: "bg-amber-100 text-amber-700",
};

export default function Home() {
  const [testCases, setTestCases] = useState<TestCase[]>(initialTestCases);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TestStatus | "all">("all");
  const [ownerFilter, setOwnerFilter] = useState("all");
  const [newTest, setNewTest] = useState({
    name: "",
    description: "",
    expected: "",
    owner: "",
    tags: "",
  });
  const idSeed = useRef(initialTestCases.length + 1);

  const statusCounts = useMemo(() => {
    return testCases.reduce(
      (acc, test) => {
        acc.total += 1;
        acc[test.status] += 1;
        return acc;
      },
      {
        total: 0,
        pass: 0,
        fail: 0,
        blocked: 0,
        "not-run": 0,
      } as Record<TestStatus | "total", number>
    );
  }, [testCases]);

  const owners = useMemo(() => {
    const values = Array.from(new Set(testCases.map((test) => test.owner)));
    return values.sort((a, b) => a.localeCompare(b));
  }, [testCases]);

  const filteredTests = useMemo(() => {
    return testCases.filter((test) => {
      const matchesSearch =
        search.trim().length === 0 ||
        [test.name, test.description, test.expected, test.id, test.tags.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ? true : test.status === statusFilter;
      const matchesOwner =
        ownerFilter === "all" ? true : test.owner === ownerFilter;
      return matchesSearch && matchesStatus && matchesOwner;
    });
  }, [ownerFilter, search, statusFilter, testCases]);

  const handleStatusChange = (id: string, status: TestStatus) => {
    setTestCases((current) =>
      current.map((test) =>
        test.id === id
          ? {
              ...test,
              status,
              lastRun: status === "not-run" ? test.lastRun : new Date().toISOString(),
            }
          : test
      )
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newTest.name.trim() || !newTest.description.trim()) {
      return;
    }

    const idNumber = idSeed.current;
    idSeed.current += 1;

    setTestCases((current) => [
      {
        id: `T-${String(100 + idNumber).slice(1)}`,
        name: newTest.name.trim(),
        description: newTest.description.trim(),
        expected: newTest.expected.trim() || "Expectation pending",
        owner: newTest.owner.trim() || "Unassigned",
        status: "not-run",
        tags: newTest.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      },
      ...current,
    ]);

    setNewTest({
      name: "",
      description: "",
      expected: "",
      owner: "",
      tags: "",
    });
  };

  const formatLastRun = (iso?: string) => {
    if (!iso) return "—";
    const date = new Date(iso);
    return `${date.toLocaleDateString()} • ${date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  };

  const formatDuration = (ms?: number) => {
    if (!ms && ms !== 0) return "—";
    if (ms < 1000) return `${ms} ms`;
    return `${(ms / 1000).toFixed(2)} s`;
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-16 pt-12 text-slate-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 lg:px-12">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
              Release readiness
            </p>
            <h1 className="text-3xl font-semibold md:text-4xl">
              Test Command Center
            </h1>
            <p className="mt-2 max-w-xl text-base text-slate-300">
              Track validation progress, spotlight blockers, and capture the test cases
              that keep your deployments green.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className="rounded-md border border-slate-700 px-4 py-2 text-sm font-medium text-slate-100 transition hover:border-slate-500 hover:text-white"
            >
              View All
            </button>
            <button
              type="button"
              onClick={() =>
                setTestCases((current) =>
                  current.map((test) =>
                    test.status === "fail"
                      ? { ...test, status: "not-run", lastRun: test.lastRun }
                      : test
                  )
                )
              }
              className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-950 shadow transition hover:bg-emerald-400"
            >
              Reset Failures
            </button>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard label="Total Cases" value={statusCounts.total} />
          <SummaryCard
            label="Passing"
            value={statusCounts.pass}
            accent="bg-emerald-500/10 text-emerald-200"
          />
          <SummaryCard
            label="Failing"
            value={statusCounts.fail}
            accent="bg-rose-500/10 text-rose-200"
          />
          <SummaryCard
            label="Blocked"
            value={statusCounts.blocked}
            accent="bg-amber-500/10 text-amber-200"
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr,0.9fr]">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 shadow-lg shadow-slate-950/40">
            <div className="border-b border-slate-800 px-6 py-5">
              <h2 className="text-lg font-semibold text-white">Test Cases</h2>
              <p className="mt-1 text-sm text-slate-400">
                Use filters to focus on a particular owner or status.
              </p>
            </div>
            <div className="flex flex-col gap-4 px-6 py-5">
              <div className="flex flex-col gap-3 md:flex-row">
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by test name, id, or tags…"
                  className="h-10 w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 text-sm text-slate-100 outline-none transition focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
                />
                <div className="flex gap-3">
                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as TestStatus | "all")
                    }
                    className="h-10 rounded-md border border-slate-800 bg-slate-950/80 px-3 text-sm text-slate-100 outline-none transition focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
                  >
                    <option value="all">All statuses</option>
                    <option value="pass">Passing</option>
                    <option value="fail">Failing</option>
                    <option value="blocked">Blocked</option>
                    <option value="not-run">Not run</option>
                  </select>
                  <select
                    value={ownerFilter}
                    onChange={(event) => setOwnerFilter(event.target.value)}
                    className="h-10 rounded-md border border-slate-800 bg-slate-950/80 px-3 text-sm text-slate-100 outline-none transition focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
                  >
                    <option value="all">All owners</option>
                    {owners.map((owner) => (
                      <option key={owner} value={owner}>
                        {owner}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {filteredTests.length === 0 && (
                  <div className="rounded-xl border border-dashed border-slate-800 px-6 py-12 text-center text-sm text-slate-400">
                    No tests match your filters. Adjust your search or add a new case.
                  </div>
                )}
                {filteredTests.map((test) => (
                  <article
                    key={test.id}
                    className="group rounded-xl border border-slate-800 bg-slate-950/70 px-5 py-4 transition hover:border-slate-600 hover:bg-slate-900/70"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          {test.id}
                        </span>
                        <h3 className="text-lg font-semibold text-white">
                          {test.name}
                        </h3>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[test.status]}`}
                      >
                        {statusLabels[test.status]}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-300">
                      {test.description}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="rounded-full bg-slate-900 px-3 py-1 font-medium text-slate-200">
                        Owner · {test.owner}
                      </span>
                      <span className="rounded-full bg-slate-900 px-3 py-1 font-medium text-slate-200">
                        Expected · {test.expected}
                      </span>
                      <span className="rounded-full bg-slate-900 px-3 py-1 font-medium text-slate-200">
                        Last run · {formatLastRun(test.lastRun)}
                      </span>
                      <span className="rounded-full bg-slate-900 px-3 py-1 font-medium text-slate-200">
                        Duration · {formatDuration(test.durationMs)}
                      </span>
                      {test.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-slate-800 px-3 py-1 text-slate-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {(Object.keys(statusLabels) as TestStatus[]).map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(test.id, status)}
                          className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                            status === test.status
                              ? "bg-slate-100 text-slate-900"
                              : "border border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white"
                          }`}
                        >
                          Mark {statusLabels[status]}
                        </button>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 shadow-lg shadow-slate-950/40">
            <div className="border-b border-slate-800 px-6 py-5">
              <h2 className="text-lg font-semibold text-white">Add Test Case</h2>
              <p className="mt-1 text-sm text-slate-400">
                Capture new manual or automated checks as your scope expands.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-6 py-5">
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-200">
                Test name
                <input
                  value={newTest.name}
                  onChange={(event) =>
                    setNewTest((prev) => ({ ...prev, name: event.target.value }))
                  }
                  placeholder="e.g. Payment flow handles expired cards"
                  className="h-10 rounded-md border border-slate-800 bg-slate-950/80 px-3 text-sm text-slate-100 outline-none transition focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
                  required
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-200">
                Description
                <textarea
                  value={newTest.description}
                  onChange={(event) =>
                    setNewTest((prev) => ({
                      ...prev,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Outline the validation steps for the test"
                  className="min-h-[96px] rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
                  required
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-200">
                Expected result
                <textarea
                  value={newTest.expected}
                  onChange={(event) =>
                    setNewTest((prev) => ({
                      ...prev,
                      expected: event.target.value,
                    }))
                  }
                  placeholder="Describe the expected outcome"
                  className="min-h-[72px] rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-200">
                Owner
                <input
                  value={newTest.owner}
                  onChange={(event) =>
                    setNewTest((prev) => ({ ...prev, owner: event.target.value }))
                  }
                  placeholder="Assign a point of contact"
                  className="h-10 rounded-md border border-slate-800 bg-slate-950/80 px-3 text-sm text-slate-100 outline-none transition focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-200">
                Tags
                <input
                  value={newTest.tags}
                  onChange={(event) =>
                    setNewTest((prev) => ({ ...prev, tags: event.target.value }))
                  }
                  placeholder="Comma separated labels (e.g. regression, smoke)"
                  className="h-10 rounded-md border border-slate-800 bg-slate-950/80 px-3 text-sm text-slate-100 outline-none transition focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
                />
              </label>
              <button
                type="submit"
                className="mt-2 inline-flex h-11 items-center justify-center rounded-md bg-sky-500 text-sm font-semibold text-sky-950 transition hover:bg-sky-400"
              >
                Add test case
              </button>
            </form>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-slate-950/40">
          <h2 className="text-lg font-semibold text-white">Execution Guidance</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <GuidanceCard
              title="Prioritize failures"
              description="Address failing checks before adding new scope to keep confidence high."
            />
            <GuidanceCard
              title="Pair on blockers"
              description="Loop in engineering partners when tests are blocked longer than a sprint."
            />
            <GuidanceCard
              title="Document learnings"
              description="Capture context on what passed, failed, or was deferred for future work."
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-lg shadow-slate-950/40">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
        {label}
      </p>
      <p
        className={`mt-3 text-4xl font-semibold text-white ${
          accent ? accent : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function GuidanceCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-5 transition hover:border-slate-600 hover:bg-slate-900/70">
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-300">{description}</p>
    </div>
  );
}
