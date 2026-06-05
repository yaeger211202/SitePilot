import anthropic
import json
import os
import re
from typing import Any, Dict, Tuple

_client: anthropic.Anthropic | None = None


def _get_client() -> anthropic.Anthropic:
    global _client
    if _client is None:
        _client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
    return _client


MODEL = os.getenv("CLAUDE_MODEL", "claude-sonnet-4-6")

SYSTEM_PROMPT = """You are SitePilot, an expert AI assistant embedded in a construction project management platform.
You analyze construction project documents — RFI logs, submittal logs, meeting minutes, change orders,
schedules, email chains, and action item lists — and extract structured, actionable intelligence.

Always respond with valid JSON only. No markdown, no explanations outside the JSON.
Be specific and accurate. Extract real names, dates, numbers, and dollar amounts from documents.
Use standard construction industry terminology."""

ANALYSIS_PROMPT = """Analyze the following construction project document and extract key project management intelligence.

DOCUMENT:
{text}

Return ONLY a valid JSON object matching this exact schema:
{{
  "document_type": "RFI Log | Submittal Log | Meeting Minutes | Change Order Log | Schedule | Email Chain | Action Items | Other",
  "project_name": "project name or null",
  "urgent_items": [
    {{
      "title": "concise title",
      "description": "what needs to happen and why it's urgent",
      "due_date": "date string or null",
      "category": "RFI | Submittal | Change Order | Issue | Schedule | Email | Action Item | Other",
      "priority": "high | medium | low"
    }}
  ],
  "overdue_items": [
    {{
      "title": "concise title",
      "description": "what is overdue and the impact",
      "original_due_date": "date string or null",
      "category": "RFI | Submittal | Change Order | Issue | Schedule | Email | Action Item | Other",
      "days_overdue": null
    }}
  ],
  "waiting_on_someone": [
    {{
      "title": "concise title",
      "waiting_for": "person name or company",
      "description": "exactly what you are waiting for",
      "days_waiting": null,
      "category": "RFI | Submittal | Change Order | Issue | Schedule | Email | Action Item | Other"
    }}
  ],
  "project_risks": [
    {{
      "risk": "risk title",
      "impact": "high | medium | low",
      "description": "description of the risk and potential consequences",
      "mitigation": "specific action to mitigate this risk"
    }}
  ],
  "weekly_summary": "A concise 2-3 paragraph executive summary of the project status. Highlight key progress, critical open items, and top concerns. Write for a senior construction PM.",
  "suggested_followups": [
    {{
      "recipient": "name or role",
      "subject": "email subject line",
      "message": "complete, professional follow-up message ready to send",
      "urgency": "high | medium | low"
    }}
  ],
  "key_dates": [
    {{
      "event": "milestone or deadline description",
      "date": "date string"
    }}
  ]
}}"""


def analyze_document(text: str) -> Tuple[Dict[str, Any], str]:
    """Send extracted document text to Claude and return structured analysis."""
    if len(text) > 60_000:
        text = text[:60_000] + "\n\n[Document truncated — showing first 60,000 characters]"

    response = _get_client().messages.create(
        model=MODEL,
        max_tokens=4096,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": ANALYSIS_PROMPT.format(text=text)}],
    )

    raw = response.content[0].text
    result = _parse_json(raw)
    return result, raw


def _parse_json(text: str) -> Dict[str, Any]:
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Strip markdown code fences
    m = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text)
    if m:
        return json.loads(m.group(1))

    # Find first { ... }
    m = re.search(r"\{[\s\S]*\}", text)
    if m:
        return json.loads(m.group(0))

    raise ValueError(f"Could not parse JSON from Claude response: {text[:200]}")
