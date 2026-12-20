from __future__ import annotations

import re
import time
from typing import Any
from urllib.parse import quote, urlparse

import httpx

from app.config import get_settings
from app.forensics.contracts import EvidenceObservation, ForensicModuleResult

_HTML_TAG_RE = re.compile(r"<[^>]+>")
_URL_STRIP_RE = re.compile(r"https?://\S+")
_STOPWORDS = frozenset(
    {
        "the",
        "and",
        "for",
        "that",
        "with",
        "from",
        "this",
        "were",
        "have",
        "been",
        "into",
        "about",
        "according",
        "reported",
        "stated",
        "claimed",
        "confirmed",
        "announced",
        "their",
        "there",
        "which",
        "would",
        "could",
        "should",
        "after",
        "before",
        "during",
        "across",
    }
)


def _extract_search_query(claim_text: str) -> str:
    """Build a focused keyword query from a factual claim sentence."""
    cleaned = _URL_STRIP_RE.sub(" ", claim_text)
    tokens = re.findall(r"[A-Za-z0-9][A-Za-z0-9._-]{1,}", cleaned)
    keywords = [t for t in tokens if t.lower() not in _STOPWORDS and len(t) >= 3]
    if not keywords:
        return cleaned.strip()[:120]
    return " ".join(keywords[:10])[:140]


async def _query_wikipedia(client: httpx.AsyncClient, query: str) -> list[dict[str, Any]]:
    """Query public Wikipedia MediaWiki Search API (no API key required)."""
    sources: list[dict[str, Any]] = []
    try:
        resp = await client.get(
            "https://en.wikipedia.org/w/api.php",
            params={
                "action": "query",
                "list": "search",
                "srsearch": query,
                "srlimit": 2,
                "utf8": 1,
                "format": "json",
            },
        )
        if resp.status_code == 200:
            hits = (resp.json().get("query") or {}).get("search") or []
            for hit in hits[:2]:
                title = str(hit.get("title") or "").strip()
                if not title:
                    continue
                snippet = _HTML_TAG_RE.sub("", str(hit.get("snippet") or "")).strip()
                url = f"https://en.wikipedia.org/wiki/{quote(title.replace(' ', '_'))}"
                sources.append(
                    {
                        "title": f"{title} — Wikipedia"[:280],
                        "url": url,
                        "domain": "en.wikipedia.org",
                        "publisher": "Wikipedia",
                        "stance": "contextual",
                        "credibility_notes": (
                            "Retrieved via public Wikipedia MediaWiki API as background context; "
                            "verify primary citations before concluding."
                        ),
                        "excerpt": snippet[:400],
                        "retrieval_method": "connector",
                    }
                )
    except (httpx.HTTPError, ValueError, KeyError):
        pass
    return sources


async def _query_crossref(client: httpx.AsyncClient, query: str) -> list[dict[str, Any]]:
    """Query public Crossref scholarly works API (no API key required)."""
    sources: list[dict[str, Any]] = []
    try:
        resp = await client.get(
            "https://api.crossref.org/works",
            params={
                "query.bibliographic": query,
                "rows": 2,
                "select": "DOI,title,URL,publisher",
            },
        )
        if resp.status_code == 200:
            items = ((resp.json().get("message") or {}).get("items")) or []
            for item in items[:2]:
                doi = item.get("DOI")
                url = item.get("URL") or (f"https://doi.org/{doi}" if doi else None)
                titles = item.get("title") or []
                title = str(titles[0]).strip() if titles else (f"DOI {doi}" if doi else "")
                if not url or not title:
                    continue
                publisher = str(item.get("publisher") or "Crossref Scholarly Index")
                sources.append(
                    {
                        "title": title[:280],
                        "url": url,
                        "domain": urlparse(url).netloc or "doi.org",
                        "publisher": publisher[:140],
                        "stance": "contextual",
                        "credibility_notes": (
                            f"Retrieved via Crossref scholarly metadata API (DOI: {doi or 'n/a'}); "
                            "requires analyst stance review."
                        ),
                        "excerpt": f"Scholarly record published by {publisher}."[:400],
                        "retrieval_method": "connector",
                    }
                )
    except (httpx.HTTPError, ValueError, KeyError):
        pass
    return sources


async def verify_claims_contextually(
    claims: list[dict[str, str]],
) -> tuple[ForensicModuleResult, list[dict[str, Any]]]:
    """Query active public (Wikipedia + Crossref) and configured external connectors.

    Supported connectors:
    - Always-on public knowledge APIs: Wikipedia MediaWiki + Crossref Scholarly Works
    - Optional API-key connectors: Google Fact Check Tools, Tavily Search, Brave Search

    Never invents sources and never marks a claim false simply because no source was found.
    """
    t0 = time.perf_counter()
    settings = get_settings()
    has_google = bool(settings.google_fact_check_api_key)
    has_tavily = bool(settings.tavily_api_key)
    has_brave = bool(settings.brave_search_api_key)
    live_public_enabled = settings.app_env != "test"

    enriched_claims: list[dict[str, Any]] = []
    total_sources_found = 0

    if not claims:
        mod = ForensicModuleResult(
            module_name="contextual_verification",
            model_key="context_verification_connector_v1",
            model_name="PROOFAI Contextual Evidence & Source Verification",
            model_version="1.1.0",
            execution_status="skipped",
            prediction_label="no_claims_extracted",
            confidence_score=None,
            confidence_band=None,
            observations={
                "claim_count": 0,
                "providers": {
                    "wikipedia_public": True,
                    "crossref_public": True,
                    "google_fact_check": has_google,
                    "tavily": has_tavily,
                    "brave": has_brave,
                },
            },
            technical_explanation="No textual factual claims were extracted from this asset for contextual verification.",
            limitations=["Contextual claim verification applies to text, documents, or transcribed media."],
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )
        return mod, []

    headers = {"User-Agent": "PROOFAI-Forensics/1.1 (https://proofai-web.onrender.com; digital-trust-research)"}
    async with httpx.AsyncClient(timeout=5.5, headers=headers, follow_redirects=True) as client:
        for c in claims[:6]:
            claim_text = c["claim_text"]
            query = _extract_search_query(claim_text)
            found_sources: list[dict[str, Any]] = []
            seen_urls: set[str] = set()

            def _add_source(
                src: dict[str, Any],
                *,
                _seen: set[str] = seen_urls,
                _found: list[dict[str, Any]] = found_sources,
            ) -> None:
                u = src.get("url")
                if u and u not in _seen:
                    _seen.add(u)
                    _found.append(src)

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
                                _add_source(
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
                            _add_source(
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

            if has_brave and len(found_sources) < 3:
                try:
                    resp = await client.get(
                        "https://api.search.brave.com/res/v1/web/search",
                        headers={"X-Subscription-Token": settings.brave_search_api_key, "Accept": "application/json"},
                        params={"q": query, "count": 3},
                    )
                    if resp.status_code == 200:
                        for r in ((resp.json().get("web") or {}).get("results") or [])[:3]:
                            url = r.get("url")
                            if not url:
                                continue
                            _add_source(
                                {
                                    "title": (r.get("title") or "Web source")[:280],
                                    "url": url,
                                    "domain": urlparse(url).netloc or "unknown",
                                    "publisher": urlparse(url).netloc or None,
                                    "stance": "contextual",
                                    "credibility_notes": "Retrieved via Brave Search API; requires analyst review.",
                                    "excerpt": (r.get("description") or "")[:400],
                                    "retrieval_method": "connector",
                                }
                            )
                except httpx.HTTPError:
                    pass

            # Always-on free public reference connectors (Wikipedia + Crossref scholarly works)
            if live_public_enabled and len(found_sources) < 3 and len(query) >= 4:
                for src in await _query_wikipedia(client, query):
                    _add_source(src)
                if len(found_sources) < 3:
                    for src in await _query_crossref(client, query):
                        _add_source(src)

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
                rationale = (
                    f"Retrieved {len(found_sources)} public contextual reference(s) (Wikipedia/Crossref/Web); "
                    "manual analyst stance review recommended."
                )
            else:
                status = "insufficient_evidence"
                rationale = (
                    "No matching independent fact-check or corroborating source was returned. "
                    "Absence of search results does not prove falsehood."
                )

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
        model_version="1.1.0",
        execution_status="completed",
        prediction_label="sources_retrieved" if total_sources_found > 0 else "insufficient_external_sources",
        confidence_score=None,
        confidence_band="moderate" if total_sources_found > 0 else "low",
        observations={
            "claim_count": len(enriched_claims),
            "sources_retrieved": total_sources_found,
            "providers": {
                "wikipedia_public": live_public_enabled,
                "crossref_public": live_public_enabled,
                "google_fact_check": has_google,
                "tavily": has_tavily,
                "brave": has_brave,
            },
        },
        technical_explanation=(
            f"Evaluated {len(enriched_claims)} factual claim(s) against active public reference connectors "
            f"(Wikipedia MediaWiki, Crossref Scholarly API) and configured fact-check APIs; "
            f"linked {total_sources_found} source reference(s)."
        ),
        limitations=[
            "Public reference connectors (Wikipedia, Crossref) provide contextual background links and never auto-assert truth or falsehood.",
            "Configure optional GOOGLE_FACT_CHECK_API_KEY, TAVILY_API_KEY, or BRAVE_SEARCH_API_KEY for rated fact-check and broad web retrieval.",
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
