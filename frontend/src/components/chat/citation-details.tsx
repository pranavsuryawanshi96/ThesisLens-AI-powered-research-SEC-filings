import { type Citation, filedOn, pagesLabel } from "@/lib/citations"

// The filing behind a citation, as shown in tooltips and the source panel header.
export function CitationDetails({ citation }: { citation: Citation }) {
  const pages = pagesLabel(citation)
  return (
    <span className="grid gap-0.5 text-left">
      <span className="font-medium">
        {citation.companyName ?? citation.ticker} · {citation.filingType} FY{citation.fiscalYear}
      </span>
      <span className="opacity-80">
        Filed {filedOn(citation)}
        {pages && ` · ${pages}`}
      </span>
      {citation.section && <span className="opacity-80">{citation.section}</span>}
    </span>
  )
}
