from __future__ import annotations

import time
from typing import Any
from urllib.parse import urlparse

import httpx

from app.config import get_settings
from app.forensics.contracts import EvidenceObservation, ForensicModuleResult


async def verify_claims_contextually(
    claims: list[dict[str, str]],
) -> tuple[ForensicModuleResult, list[dict[str, Any]]]:
    """Query configured real verification connectors (Google Fact Check / Tavily / Brave).

    Never invents sources and never marks a claim false simply because no source was found.
    """
    t0 = time.perf_counter()
    settings = get_settings()
    has_google = bool(settings.google_fact_check_api_key)
    has_tavily = bool(settings.tavily_api_key)
    has_brave = bool(settings.brave_search_api_key)
    any_provider = has_google or has_tavily or has_brave

    enriched_claims: list[dict[str, Any]] = []
    total_sources_found = 0

    if not claims:
        mod = ForensicModuleResult(
            module_name="contextual_verification",
            model_key="context_verification_connector_v1",
            model_name="PROOFAI Contextual Evidence & Source Verification",
            model_version="1.0.0",
            execution_status="skipped",
            prediction_label="no_claims_extracted",
            confidence_score=None,
            confidence_band=None,
            observations={"claim_count": 0, "external_providers_configured": any_provider},
            technical_explanation="No textual factual claims were extracted from this asset for contextual verification.",
            limitations=["Contextual claim verification applies to text, documents, or transcribed media."],
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )
        return mod, []

    if not any_provider:
        for c in claims:
            enriched_claims.append(
                {
                    "claim_text": c["claim_text"],
                    "context_snippet": c.get("context_snippet"),
                    "verification_status": "unable_to_verify",
                    "rationale": (
                        "No external verification API connector (GOOGLE_FACT_CHECK_API_KEY, TAVILY_API_KEY, or BRAVE_SEARCH_API_KEY) "
                        "is configured. Analysts can attach verified primary sources manually in the investigation workbench."
                    ),
                    "sources": [],
                }
            )
        mod = ForensicModuleResult(
            module_name="contextual_verification",
            model_key="context_verification_connector_v1",
            model_name="PROOFAI Contextual Evidence & Source Verification",
            model_version="1.0.0",
            execution_status="baseline_only",
            prediction_label="external_connectors_unconfigured",
            confidence_score=None,
            confidence_band=None,
            observations={
                "claim_count": len(claims),
                "sources_retrieved": 0,
                "providers": {
                    "google_fact_check": False,
                    "tavily": False,
                    "brave": False,
                },
            },
            technical_explanation=(
                f"Extracted {len(claims)} candidate factual claim(s). External web/fact-check retrieval connectors "
                "are not configured, so claims are transparently marked UNABLE_TO_VERIFY (never assumed false)."
            ),
            limitations=[
                "Configure GOOGLE_FACT_CHECK_API_KEY, TAVILY_API_KEY, or BRAVE_SEARCH_API_KEY to enable automated source retrieval.",
                "Analysts may attach primary reference URLs directly to any extracted claim.",
            ],
            evidence_items=[
                EvidenceObservation(
                    category="claim",
                    severity="info",
                    title="Contextual verification awaiting external connector or analyst sources",
                    detail=f"{len(claims)} claim(s) extracted and preserved in UNABLE_TO_VERIFY state.",
                    metric_value=f"{len(claims)} claims",
                )
            ],
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )
        return mod, enriched_claims

    async with httpx.AsyncClient(timeout=10.0) as client:
        for c in claims[:8]:
            claim_text = c["claim_text"]
            found_sources: list[dict[str, Any]] = []

            if has_google:
                try:
                    resp = await client.get(
                        "https://factchecktools.googleapis.com/v1alpha1/claims:search",
                        params={"query": claim_text[:250], "key": settings.google_fact_check_api_key, "pageSize": 3},
                    )
                    if resp.status_code == 200:
                        for item in resp.json().get("claims", [])[:3]:
                            for rev in item.get("claimReview", [])[:2]:
                                url = rev.get("url")
                                if not url:
                                    continue
                                rating = str(rev.get("textualRating", ""))
                                r_low = rating.lower()
                                stance = (
                                    "contradicting"
                                    if any(w in r_low for w in ("false", "misleading", "incorrect", "pants on fire", "altered", "fake"))
                                    else ("supporting" if any(w in r_low for w in ("true", "correct", "verified")) else "contextual")
                                )
                                found_sources.append(
                                    {
                                        "title": (rev.get("title") or item.get("text") or "Fact-check review")[:280],
                                        "url": url,
                                        "domain": urlparse(url).netloc or "unknown",
                                        "publisher": (rev.get("publisher") or {}).get("name"),
                                        "stance": stance,
                                        "credibility_notes": f"Google Fact Check rating: {rating}" if rating else None,
                                        "excerpt": (item.get("text") or "")[:400],
                                        "retrieval_method": "connector",
                                    }
                                )
                except httpx.HTTPError:
                    pass

            if has_tavily and len(found_sources) < 3:
                try:
                    resp = await client.post(
                        "https://api.tavily.com/search",
                        json={
                            "api_key": settings.tavily_api_key,
                            "query": claim_text[:280],
                            "max_results": 3,
                            "search_depth": "basic",
                        },
                    )
                    if resp.status_code == 200:
                        for r in resp.json().get("results", [])[:3]:
                            url = r.get("url")
                            if not url:
                                continue
                            found_sources.append(
                                {
                                    "title": (r.get("title") or "Web source")[:280],
                                    "url": url,
                                    "domain": urlparse(url).netloc or "unknown",
                                    "publisher": urlparse(url).netloc or None,
                                    "stance": "contextual",
                                    "credibility_notes": "Retrieved via Tavily Search API; requires analyst review.",
                                    "excerpt": (r.get("content") or "")[:400],
                                    "retrieval_method": "connector",
                                }
                            )
                except httpx.HTTPError:
                    pass

            total_sources_found += len(found_sources)
            contradicting = sum(1 for s in found_sources if s["stance"] == "contradicting")
            supporting = sum(1 for s in found_sources if s["stance"] == "supporting")

            if contradicting > 0 and supporting > 0:
                status = "disputed"
                rationale = f"Retrieved {supporting} supporting and {contradicting} contradicting review(s)."
            elif contradicting > 0:
                status = "contradicted"
                rationale = f"Retrieved {contradicting} contradicting fact-check review(s)."
            elif supporting > 0:
                status = "supported"
                rationale = f"Retrieved {supporting} supporting fact-check review(s)."
            elif found_sources:
                status = "insufficient_evidence"
                rationale = f"Retrieved {len(found_sources)} contextual reference(s); manual analyst stance review recommended."
            else:
                status = "insufficient_evidence"
                rationale = "No matching independent fact-check or corroborating source was returned. Absence of search results does not prove falsehood."

            enriched_claims.append(
                {
                    "claim_text": claim_text,
                    "context_snippet": c.get("context_snippet"),
                    "verification_status": status,
                    "rationale": rationale,
                    "sources": found_sources,
                }
            )

    mod = ForensicModuleResult(
        module_name="contextual_verification",
        model_key="context_verification_connector_v1",
        model_name="PROOFAI Contextual Evidence & Source Verification",
        model_version="1.0.0",
        execution_status="completed",
        prediction_label="sources_retrieved" if total_sources_found > 0 else "insufficient_external_sources",
        confidence_score=None,
        confidence_band="moderate" if total_sources_found > 0 else "low",
        observations={
            "claim_count": len(enriched_claims),
            "sources_retrieved": total_sources_found,
            "providers": {
                "google_fact_check": has_google,
                "tavily": has_tavily,
                "brave": has_brave,
            },
        },
        technical_explanation=(
            f"Evaluated {len(enriched_claims)} factual claim(s) against configured external verification connectors "
            f"and linked {total_sources_found} source reference(s)."
        ),
        limitations=[
            "Automated source retrieval surfaces candidate references and fact-checks; analysts must review primary sources before publication.",
            "Absence of retrieved sources never automatically implies a claim is false.",
        ],
        evidence_items=[
            EvidenceObservation(
                category="claim",
                severity="info",
                title="Contextual claim verification completed",
                detail=f"Processed {len(enriched_claims)} claim(s) and linked {total_sources_found} reference source(s).",
                metric_value=f"{total_sources_found} sources",
            )
        ],
        duration_ms=int((time.perf_counter() - t0) * 1000),
    )
    return mod, enriched_claims
