from __future__ import annotations

import math
import re
import time
from collections import Counter

from app.config import get_settings
from app.forensics.contracts import EvidenceObservation, ForensicModuleResult

URL_PATTERN = re.compile(r"https?://[^\s<>()\"'\]]+")
DOI_PATTERN = re.compile(r"\b10\.\d{4,9}/[-._;()/:A-Za-z0-9]+\b")
SENTENCE_SPLIT = re.compile(r"(?<=[.!?])\s+")
WORD_PATTERN = re.compile(r"[A-Za-z0-9']+")

FACTUAL_CLAIM_SIGNALS = re.compile(
    r"(\b\d{1,3}(?:,\d{3})*(?:\.\d+)?%?\b|\b(?:19|20)\d{2}\b|\b(?:million|billion|trillion|thousand|percent)\b|"
    r"\b(?:confirmed|announced|reported|claimed|stated|proved|caused|banned|approved|signed|arrested|killed|increased|decreased|dropped|rose)\b)",
    re.IGNORECASE,
)

AI_TRANSITION_PHRASES = (
    "in conclusion",
    "it is important to note",
    "furthermore",
    "moreover",
    "delve into",
    "in today's digital landscape",
    "it's worth noting",
    "ultimately,",
    "serves as a testament",
    "tapestry of",
)


def extract_claims_and_citations(text: str) -> tuple[list[dict[str, str]], list[dict[str, str]]]:
    """Deterministically extract candidate factual claims and explicit URL/DOI citations."""
    clean = re.sub(r"\s+", " ", text).strip()
    sentences = [s.strip() for s in SENTENCE_SPLIT.split(clean) if len(s.strip()) >= 25]

    claims: list[dict[str, str]] = []
    seen_lower: set[str] = set()
    for idx, sent in enumerate(sentences):
        if len(claims) >= 12:
            break
        if len(sent) > 420:
            continue
        if sent.endswith("?"):
            continue
        if FACTUAL_CLAIM_SIGNALS.search(sent):
            key = sent.lower()
            if key in seen_lower:
                continue
            seen_lower.add(key)
            prev_ctx = sentences[idx - 1] if idx > 0 else ""
            next_ctx = sentences[idx + 1] if idx + 1 < len(sentences) else ""
            context = " ".join(p for p in (prev_ctx, sent, next_ctx) if p)[:600]
            claims.append({"claim_text": sent, "context_snippet": context})

    citations: list[dict[str, str]] = []
    seen_urls: set[str] = set()
    for url in URL_PATTERN.findall(text):
        cleaned_url = url.rstrip(".,;:)")
        if cleaned_url not in seen_urls and len(citations) < 20:
            seen_urls.add(cleaned_url)
            domain = re.sub(r"^https?://", "", cleaned_url).split("/")[0].lower()
            citations.append({"type": "url", "value": cleaned_url, "domain": domain})
    for doi in DOI_PATTERN.findall(text):
        if doi not in seen_urls and len(citations) < 25:
            seen_urls.add(doi)
            citations.append({"type": "doi", "value": f"https://doi.org/{doi}", "domain": "doi.org"})

    return claims, citations


def _shannon_entropy(tokens: list[str]) -> float:
    if not tokens:
        return 0.0
    counts = Counter(tokens)
    total = len(tokens)
    return -sum((c / total) * math.log2(c / total) for c in counts.values())


def run_text_forensics(text: str) -> tuple[list[ForensicModuleResult], list[dict[str, str]], list[dict[str, str]]]:
    """Run real stylometric, burstiness, repetition, claim extraction, and optional neural text analysis."""
    t0 = time.perf_counter()
    normalized = text.strip()
    words = [w.lower() for w in WORD_PATTERN.findall(normalized)]
    word_count = len(words)
    char_count = len(normalized)
    sentences = [s.strip() for s in SENTENCE_SPLIT.split(re.sub(r"\s+", " ", normalized)) if s.strip()]
    sentence_lengths = [len(WORD_PATTERN.findall(s)) for s in sentences if WORD_PATTERN.findall(s)]

    claims, citations = extract_claims_and_citations(normalized)

    if word_count < 30:
        obs = {
            "word_count": word_count,
            "character_count": char_count,
            "sentence_count": len(sentence_lengths),
            "insufficient_length": True,
            "extracted_claim_count": len(claims),
            "extracted_citation_count": len(citations),
        }
        mod = ForensicModuleResult(
            module_name="text_forensics",
            model_key="text_stylometry_claims_v1",
            model_name="PROOFAI Stylometric, Burstiness & Claim Extraction Engine",
            model_version="1.0.0",
            execution_status="completed",
            prediction_label="insufficient_text_length",
            confidence_score=None,
            confidence_band="low",
            observations=obs,
            technical_explanation=(
                f"Analyzed {word_count} word(s). Stylometric authorship indicators require at least 30 words "
                "(ideally 150+ words) to avoid high false-positive variance."
            ),
            limitations=["Text shorter than 30 words cannot reliably support stylometric burstiness profiling."],
            evidence_items=[
                EvidenceObservation(
                    category="linguistic",
                    severity="info",
                    title="Short text sample — insufficient for stylometric inference",
                    detail=f"Text contains {word_count} word(s); extracted {len(claims)} candidate claim(s) and {len(citations)} citation(s).",
                    metric_value=f"{word_count} words",
                )
            ],
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )
        return [mod, _run_optional_text_neural_classifier(normalized)], claims, citations

    # Sentence length burstiness (coefficient of variation)
    mean_slen = sum(sentence_lengths) / max(len(sentence_lengths), 1)
    var_slen = sum((x - mean_slen) ** 2 for x in sentence_lengths) / max(len(sentence_lengths), 1)
    std_slen = math.sqrt(var_slen)
    burstiness_cv = std_slen / max(mean_slen, 1.0)

    # Windowed lexical diversity (MATTR over 50-word windows so length doesn't skew TTR)
    win = min(50, word_count)
    if word_count <= win:
        mattr = len(set(words)) / word_count
    else:
        step = max(1, (word_count - win) // 25)
        ratios = [len(set(words[i : i + win])) / win for i in range(0, word_count - win + 1, step)]
        mattr = sum(ratios) / len(ratios)

    # Trigram repetition ratio
    trigrams = [tuple(words[i : i + 3]) for i in range(max(0, word_count - 2))]
    repeated_trigram_ratio = (
        1.0 - (len(set(trigrams)) / len(trigrams)) if trigrams else 0.0
    )

    entropy_bits = _shannon_entropy(words)
    lower_text = normalized.lower()
    boilerplate_hits = [p for p in AI_TRANSITION_PHRASES if p in lower_text]
    boilerplate_density = len(boilerplate_hits) / max(word_count / 200.0, 1.0)

    evidence: list[EvidenceObservation] = [
        EvidenceObservation(
            category="linguistic",
            severity="info",
            title="Linguistic corpus statistics computed",
            detail=(
                f"{word_count} words across {len(sentence_lengths)} sentences "
                f"(mean sentence length {mean_slen:.1f} words, lexical diversity MATTR {mattr:.3f}, "
                f"word Shannon entropy {entropy_bits:.2f} bits)."
            ),
            metric_value=f"{word_count} words",
        )
    ]

    synthetic_signals = 0
    if len(sentence_lengths) >= 5 and burstiness_cv < 0.28:
        synthetic_signals += 1
        evidence.append(
            EvidenceObservation(
                category="linguistic",
                severity="medium",
                title="Low sentence-length burstiness (high syntactic uniformity)",
                detail=(
                    f"Sentence length CV is {burstiness_cv:.3f} (mean {mean_slen:.1f}, std {std_slen:.1f}). "
                    "Unusually uniform sentence cadence is frequently observed in unedited LLM output as well as formal corporate or academic prose."
                ),
                metric_value=f"CV {burstiness_cv:.2f}",
            )
        )
    if len(boilerplate_hits) >= 2 and boilerplate_density >= 1.0:
        synthetic_signals += 1
        evidence.append(
            EvidenceObservation(
                category="linguistic",
                severity="medium",
                title="Elevated frequency of common LLM transition phrases",
                detail=f"Detected {len(boilerplate_hits)} template transition phrase(s): {', '.join(boilerplate_hits)}.",
                metric_value=f"{len(boilerplate_hits)} phrases",
            )
        )
    if repeated_trigram_ratio > 0.14:
        evidence.append(
            EvidenceObservation(
                category="linguistic",
                severity="low",
                title="Elevated 3-gram phrase repetition",
                detail=f"Repeated trigram ratio is {repeated_trigram_ratio:.2%}, indicating repetitive phrasing or templated structure.",
                metric_value=f"{repeated_trigram_ratio:.1%}",
            )
        )
    if claims:
        evidence.append(
            EvidenceObservation(
                category="claim",
                severity="info",
                title=f"Extracted {len(claims)} verifiable factual claim candidate(s)",
                detail=(
                    f"Identified {len(claims)} sentence(s) containing quantitative, temporal, or attributed assertions "
                    f"and {len(citations)} explicit source citation(s)."
                ),
                metric_value=f"{len(claims)} claims",
            )
        )

    if synthetic_signals >= 2:
        pred_label = "elevated_stylometric_uniformity"
        confidence_band = "moderate"
    elif synthetic_signals == 1:
        pred_label = "mild_stylometric_uniformity"
        confidence_band = "low"
    else:
        pred_label = "no_strong_stylometric_anomalies"
        confidence_band = "low"

    obs = {
        "word_count": word_count,
        "character_count": char_count,
        "sentence_count": len(sentence_lengths),
        "mean_sentence_length": round(mean_slen, 2),
        "sentence_length_std": round(std_slen, 2),
        "burstiness_cv": round(burstiness_cv, 4),
        "lexical_diversity_mattr": round(mattr, 4),
        "repeated_trigram_ratio": round(repeated_trigram_ratio, 4),
        "shannon_word_entropy_bits": round(entropy_bits, 3),
        "boilerplate_phrases_found": boilerplate_hits,
        "extracted_claim_count": len(claims),
        "extracted_citation_count": len(citations),
        "citations": citations,
    }

    mod = ForensicModuleResult(
        module_name="text_forensics",
        model_key="text_stylometry_claims_v1",
        model_name="PROOFAI Stylometric, Burstiness & Claim Extraction Engine",
        model_version="1.0.0",
        execution_status="completed",
        prediction_label=pred_label,
        confidence_score=None,
        confidence_band=confidence_band,
        observations=obs,
        technical_explanation=(
            f"Profiled sentence burstiness (CV={burstiness_cv:.2f}), windowed lexical diversity (MATTR={mattr:.3f}), "
            f"Shannon entropy ({entropy_bits:.2f} bits), and extracted {len(claims)} candidate factual claim(s)."
        ),
        limitations=[
            "Stylometric uniformity is a weak signal on its own and frequently flags formal technical writing, legal copy, and non-native English authors.",
            "AI-assisted text does not automatically imply factual falsehood; evaluate extracted claims against primary sources.",
        ],
        evidence_items=evidence,
        duration_ms=int((time.perf_counter() - t0) * 1000),
    )
    return [mod, _run_optional_text_neural_classifier(normalized)], claims, citations


def _run_optional_text_neural_classifier(text: str) -> ForensicModuleResult:
    settings = get_settings()
    model_id = settings.text_detector_model_id
    t0 = time.perf_counter()

    try:
        import torch
        from transformers import AutoModelForSequenceClassification, AutoTokenizer
    except ImportError:
        return ForensicModuleResult(
            module_name="text_neural_classifier",
            model_key="text_neural_ai_classifier",
            model_name=f"Neural AI-Text Classifier ({model_id or 'unconfigured'})",
            model_version="1.0.0",
            execution_status="model_unavailable",
            prediction_label=None,
            confidence_score=None,
            confidence_band=None,
            observations={"reason": "PyTorch / Transformers not installed in current runtime.", "model_id": model_id or None},
            technical_explanation="Neural AI-text classifier is UNAVAILABLE; stylometric analysis ran above without fabricating neural scores.",
            limitations=["Install requirements-ml.txt and configure TEXT_DETECTOR_MODEL_ID to run transformer classification."],
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )

    if not model_id:
        return ForensicModuleResult(
            module_name="text_neural_classifier",
            model_key="text_neural_ai_classifier",
            model_name="Neural AI-Text Classifier (unconfigured)",
            model_version="1.0.0",
            execution_status="model_unavailable",
            prediction_label=None,
            confidence_score=None,
            confidence_band=None,
            observations={"reason": "TEXT_DETECTOR_MODEL_ID is not configured."},
            technical_explanation="Neural AI-text detector is not configured.",
            limitations=["Set TEXT_DETECTOR_MODEL_ID to activate transformer-based text detection."],
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )

    try:
        local_only = not settings.ml_allow_remote_download
        tokenizer = AutoTokenizer.from_pretrained(model_id, cache_dir=settings.ml_cache_dir, local_files_only=local_only)
        model = AutoModelForSequenceClassification.from_pretrained(model_id, cache_dir=settings.ml_cache_dir, local_files_only=local_only)
        model.eval()
        inputs = tokenizer(text[:4000], return_tensors="pt", truncation=True, max_length=512)
        with torch.no_grad():
            probs = torch.softmax(model(**inputs).logits, dim=-1)[0].tolist()
        scores = {str(model.config.id2label[i]): round(float(p), 4) for i, p in enumerate(probs)}
        top_label, top_prob = max(scores.items(), key=lambda kv: kv[1])
        return ForensicModuleResult(
            module_name="text_neural_classifier",
            model_key="text_neural_ai_classifier",
            model_name=f"Neural AI-Text Classifier ({model_id})",
            model_version="1.0.0",
            execution_status="completed",
            prediction_label=top_label,
            confidence_score=round(top_prob, 4),
            confidence_band="high" if top_prob >= 0.85 else ("moderate" if top_prob >= 0.65 else "low"),
            observations={"class_probabilities": scores, "model_id": model_id},
            technical_explanation=f"Executed transformer classifier '{model_id}'. Top class: {top_label} ({top_prob:.2%}).",
            limitations=["Transformer AI-text detectors have known false-positive rates on edited or ESL text."],
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )
    except Exception as exc:
        return ForensicModuleResult(
            module_name="text_neural_classifier",
            model_key="text_neural_ai_classifier",
            model_name=f"Neural AI-Text Classifier ({model_id})",
            model_version="1.0.0",
            execution_status="model_unavailable",
            prediction_label=None,
            confidence_score=None,
            confidence_band=None,
            observations={"reason": str(exc), "model_id": model_id},
            technical_explanation=f"Neural AI-text classifier weights unavailable ({exc}).",
            limitations=["Provide cached weights or set ML_ALLOW_REMOTE_DOWNLOAD=true."],
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )
