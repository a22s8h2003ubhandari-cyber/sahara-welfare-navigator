
"use client";

import { useState } from "react";
import schemesData from "@/lib/schemes.json";

import {
  evaluateScheme,
  type ApplicantProfile,
  type EligibilityResult,
  type Scheme,
} from "@/lib/eligibility";

export default function FindSchemesPage() {
  const [form, setForm] = useState({
    state: "Uttarakhand",
    district: "",
    area: "rural",
    age: "",
    income: "",
    bpl: "unsure",
    widowed: "yes",
    deathCertificate: "unsure",
    gramSabha: "unsure",
  });

  const [results, setResults] = useState<EligibilityResult[]>([]);
  const [submitted, setSubmitted] = useState(false);

  function updateField(field: string, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const profile: ApplicantProfile = {
      state: form.state,
      age: form.age === "" ? null : Number(form.age),
      income: form.income === "" ? null : Number(form.income),
      bpl: form.bpl as ApplicantProfile["bpl"],
      widowed: form.widowed as ApplicantProfile["widowed"],
      deathCertificate:
        form.deathCertificate as ApplicantProfile["deathCertificate"],
      gramSabha: form.gramSabha as ApplicantProfile["gramSabha"],
    };

    const schemes = schemesData as unknown as Scheme[];

    const evaluatedResults = schemes.map((scheme) =>
      evaluateScheme(profile, scheme)
    );

    setResults(evaluatedResults);
    setSubmitted(true);
  }

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none focus:border-green-700";

  return (
    <main className="min-h-screen bg-[#F8F6EF] px-5 py-10">
      <div className="mx-auto max-w-2xl">
        <a href="/" className="text-2xl font-bold text-[#28664F]">
          SAHARA<span className="text-amber-500">.</span>
        </a>

        <div className="mt-10">
          <p className="text-sm font-semibold tracking-widest text-[#43866B]">
            YOUR FIRST STEP
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#123F3A]">
            Let's find the support you may qualify for.
          </h1>

          <p className="mt-3 text-gray-600">
            Answer a few simple questions. Your answers help us
            identify schemes whose published criteria may match.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-3xl bg-white p-6 shadow-sm"
        >
          <div>
            <label className="mb-2 block font-semibold text-[#123F3A]">
              State
            </label>
            <input className={inputClass} value={form.state} readOnly />
          </div>

          <div>
            <label className="mb-2 block font-semibold text-[#123F3A]">
              District
            </label>
            <input
              className={inputClass}
              placeholder="Enter your district"
              required
              value={form.district}
              onChange={(e) => updateField("district", e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold text-[#123F3A]">
              Do you live in a rural or urban area?
            </label>
            <select
              className={inputClass}
              value={form.area}
              onChange={(e) => updateField("area", e.target.value)}
            >
              <option value="rural">Rural</option>
              <option value="urban">Urban</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-semibold text-[#123F3A]">
              What is your age?
            </label>
            <input
              className={inputClass}
              type="number"
              min="18"
              max="120"
              placeholder="Enter your age"
              required
              value={form.age}
              onChange={(e) => updateField("age", e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold text-[#123F3A]">
              What is your approximate monthly household income?
            </label>
            <input
              className={inputClass}
              type="number"
              min="0"
              placeholder="Income in rupees"
              value={form.income}
              onChange={(e) => updateField("income", e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold text-[#123F3A]">
              Do you have a BPL card?
            </label>
            <select
              className={inputClass}
              value={form.bpl}
              onChange={(e) => updateField("bpl", e.target.value)}
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="unsure">Not sure</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-semibold text-[#123F3A]">
              Are you widowed?
            </label>
            <select
              className={inputClass}
              value={form.widowed}
              onChange={(e) => updateField("widowed", e.target.value)}
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="unsure">Not sure</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-semibold text-[#123F3A]">
              Do you have your husband's death certificate?
            </label>
            <select
              className={inputClass}
              value={form.deathCertificate}
              onChange={(e) => updateField("deathCertificate", e.target.value)}
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="unsure">Not sure</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-semibold text-[#123F3A]">
              Have you been selected in an open Gram Sabha meeting?
            </label>
            <select
              className={inputClass}
              value={form.gramSabha}
              onChange={(e) => updateField("gramSabha", e.target.value)}
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="unsure">Not sure</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#28664F] px-6 py-4 font-semibold text-white transition hover:bg-[#123F3A]"
          >
            Check My Potential Schemes →
          </button>

          <p className="text-xs leading-5 text-gray-500">
            Privacy note: This demo does not ask for Aadhaar numbers,
            bank details, or certificate uploads. Results are guidance
            only, not official eligibility approval.
          </p>
        </form>

        {submitted && (
          <section className="mt-8 space-y-4 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-[#123F3A]">
              Your Scheme Results
            </h2>

            {results.length === 0 ? (
              <p>No schemes are currently available in the database.</p>
            ) : (
              results.map((result) => (
                <article
                  key={result.schemeId}
                  className="rounded-xl border border-[#DCE7DC] p-5"
                >
                  <h3 className="font-bold text-[#28664F]">
                    {result.schemeName}
                  </h3>

                  <p className="mt-2 font-semibold">
                    {result.overallStatus.replaceAll("_", " ")}
                  </p>

                  {result.criteria.map((criterion) => (
                    <div key={criterion.criterion} className="mt-3">
                      <p className="font-medium">
                        {criterion.criterion}: {criterion.status}
                      </p>
                      <p className="text-sm text-gray-600">
                        {criterion.explanation}
                      </p>
                    </div>
                  ))}

                  <p className="mt-4 text-xs text-gray-500">
                    {result.disclaimer}
                  </p>
                </article>
              ))
            )}
          </section>
        )}
      </div>
    </main>
  );
}
