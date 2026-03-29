from __future__ import annotations

import html
import io
import json
import math
import re
import tempfile
import warnings
import zipfile
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from xml.etree import ElementTree as ET

import requests
import shapefile  # provided by the "pyshp" package
from bs4 import BeautifulSoup, MarkupResemblesLocatorWarning

warnings.filterwarnings("ignore", category=MarkupResemblesLocatorWarning)

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "signal-atlas-data.js"
HEADERS = {"User-Agent": "Mozilla/5.0 (SignalAtlasBuilder)"}
MAP_URL = "https://www2.census.gov/geo/tiger/TIGER2023/FACES/tl_2023_22071_faces.zip"
MAP_WIDTH = 680
MAP_HEIGHT = 760
LOCAL_TZ = timezone(timedelta(hours=-5))
NOW = datetime.now(timezone.utc)

SOURCE_CONFIG = [
    {
        "id": "wwoz-livewire",
        "label": "WWOZ Livewire",
        "url": "https://www.wwoz.org/calendar/livewire-music",
        "parser": "wwoz",
        "limit": 8,
        "family": "livewire",
        "category": "music",
        "base_priority": 98,
        "default_place": "citywide",
    },
    {
        "id": "up-all-night",
        "label": "Up All Night NOLA",
        "url": "https://upallnightnola.substack.com/feed",
        "parser": "rss",
        "limit": 2,
        "family": "substack",
        "category": "nightlife",
        "base_priority": 90,
        "default_place": "frenchmen",
    },
    {
        "id": "zen-orleans",
        "label": "Zen Orleans",
        "url": "https://whaleheadking.substack.com/feed",
        "parser": "rss",
        "limit": 2,
        "family": "substack",
        "category": "neighborhood",
        "base_priority": 84,
        "default_place": "bywater",
    },
    {
        "id": "jon-cleary",
        "label": "The Good, The Bad & The Funky",
        "url": "https://joncleary.substack.com/feed",
        "parser": "rss",
        "limit": 2,
        "family": "substack",
        "category": "music",
        "base_priority": 86,
        "default_place": "bywater",
    },
    {
        "id": "the-lens",
        "label": "The Lens",
        "url": "https://thelensnola.org/feed/",
        "parser": "rss",
        "limit": 2,
        "family": "newsroom",
        "category": "civic",
        "base_priority": 76,
        "default_place": "citywide",
    },
    {
        "id": "verite",
        "label": "Verite News",
        "url": "https://veritenews.org/feed/",
        "parser": "rss",
        "limit": 2,
        "family": "newsroom",
        "category": "civic",
        "base_priority": 78,
        "default_place": "cbd",
    },
    {
        "id": "offbeat",
        "label": "OffBeat",
        "url": "https://www.offbeat.com/feed/",
        "parser": "rss",
        "limit": 2,
        "family": "magazine",
        "category": "music",
        "base_priority": 70,
        "default_place": "citywide",
    },
    {
        "id": "eater-nola",
        "label": "Eater Nola",
        "url": "https://nola.eater.com/rss/index.xml",
        "parser": "atom",
        "limit": 2,
        "family": "magazine",
        "category": "food",
        "base_priority": 74,
        "default_place": "citywide",
    },
]

PLACE_ALIASES = {
    "bywater": ["bywater", "bacchanal", "jon cleary", "taxidermy"],
    "frenchmen": ["frenchmen", "apple barrel", "30/90", "spotted cat"],
    "st-claude": ["st. claude", "st claude"],
    "marigny": ["marigny", "after hours e.r. bar", "after hours"],
    "cbd": ["cbd", "city council", "council", "downtown"],
    "riverfront": ["riverfront", "coast", "harbor", "natchez"],
    "warehouse": ["warehouse district"],
    "citywide": [],
}

MAP_MARKERS = {
    "bywater": {"label": "Bywater", "lon": -90.036, "lat": 29.959},
    "frenchmen": {"label": "Frenchmen", "lon": -90.056, "lat": 29.963},
    "st-claude": {"label": "St. Claude", "lon": -90.045, "lat": 29.958},
    "marigny": {"label": "Marigny", "lon": -90.052, "lat": 29.962},
    "cbd": {"label": "CBD", "lon": -90.072, "lat": 29.951},
    "warehouse": {"label": "Warehouse", "lon": -90.067, "lat": 29.945},
    "riverfront": {"label": "Riverfront", "lon": -90.058, "lat": 29.949},
    "citywide": {"label": "Citywide", "lon": -90.078, "lat": 29.956},
}


def fetch(url: str) -> str:
    response = requests.get(url, headers=HEADERS, timeout=30)
    response.raise_for_status()
    return response.text


def clean_text(value: str | None) -> str:
    if not value:
        return ""
    text = html.unescape(value)
    text = BeautifulSoup(text, "html.parser").get_text(" ", strip=True)
    return re.sub(r"\s+", " ", text).strip()


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "item"


def to_iso(value: datetime) -> str:
    return value.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def parse_rss_items(source: dict) -> list[dict]:
    root = ET.fromstring(fetch(source["url"]))
    items = root.findall("./channel/item")[: source["limit"]]
    parsed = []
    for item in items:
        published = parsedate_to_datetime(item.findtext("pubDate"))
        summary = clean_text(item.findtext("description") or item.findtext("{http://purl.org/rss/1.0/modules/content/}encoded"))
        parsed.append(
            {
                "title": clean_text(item.findtext("title")),
                "url": clean_text(item.findtext("link")),
                "published": published.astimezone(timezone.utc),
                "summary": summary[:240],
            }
        )
    return parsed


def parse_atom_items(source: dict) -> list[dict]:
    namespace = {"a": "http://www.w3.org/2005/Atom"}
    root = ET.fromstring(fetch(source["url"]))
    entries = root.findall("a:entry", namespace)[: source["limit"]]
    parsed = []
    for entry in entries:
        link = ""
        for candidate in entry.findall("a:link", namespace):
            if candidate.attrib.get("rel") == "alternate":
                link = candidate.attrib.get("href", "")
                break
        published_text = entry.findtext("a:published", namespaces=namespace) or entry.findtext("a:updated", namespaces=namespace)
        summary = clean_text(entry.findtext("a:summary", namespaces=namespace))
        published = datetime.fromisoformat(published_text.replace("Z", "+00:00"))
        parsed.append(
            {
                "title": clean_text(entry.findtext("a:title", namespaces=namespace)),
                "url": link,
                "published": published.astimezone(timezone.utc),
                "summary": summary[:240],
            }
        )
    return parsed


def parse_wwoz_items(source: dict) -> list[dict]:
    soup = BeautifulSoup(fetch(source["url"]), "html.parser")
    items = []
    seen = set()
    for info in soup.select(".calendar-info"):
        event_link = info.select_one("p.truncate a")
        if not event_link:
            continue
        title = clean_text(event_link.get_text(" ", strip=True))
        if title in seen:
            continue
        venue = clean_text(info.find_previous(class_="panel-title").get_text(" ", strip=True))
        paragraphs = [clean_text(p.get_text(" ", strip=True)) for p in info.select("p")]
        timing = paragraphs[1] if len(paragraphs) > 1 else ""
        match = re.search(r"([A-Za-z]+),\s+([A-Za-z]+)\s+(\d+)\s+at\s+(\d+:\d+\w+)", timing)
        if not match:
            continue
        weekday, month, day, clock = match.groups()
        scheduled = datetime.strptime(f"{weekday} {month} {day} 2026 {clock}", "%A %B %d %Y %I:%M%p").replace(tzinfo=LOCAL_TZ)
        items.append(
            {
                "title": title,
                "url": f"https://www.wwoz.org{event_link.get('href', '')}",
                "published": scheduled.astimezone(timezone.utc),
                "summary": f"{title} at {venue}. Livewire slot for {timing.lower()}.",
                "venue": venue,
            }
        )
        seen.add(title)
        if len(items) >= source["limit"]:
            break
    return items


def infer_place(item: dict, source: dict) -> str:
    corpus = " ".join(
        [
            item.get("title", ""),
            item.get("summary", ""),
            item.get("venue", ""),
            source["label"],
        ]
    ).lower()
    for place_key, needles in PLACE_ALIASES.items():
        if any(needle in corpus for needle in needles):
            return place_key
    return source["default_place"]


def classify_window(published: datetime) -> str:
    delta_hours = (NOW - published).total_seconds() / 3600
    if delta_hours <= 24:
        return "live"
    if delta_hours <= 72:
        return "72h"
    if delta_hours <= 168:
        return "week"
    return "archive"


def classify_state(window: str) -> str:
    return {
        "live": "live",
        "72h": "fresh",
        "week": "tracked",
        "archive": "stale",
    }[window]


def confidence_for_family(family: str, window: str) -> int:
    base = {
        "livewire": 94,
        "newsroom": 88,
        "magazine": 80,
        "substack": 74,
    }[family]
    modifier = {
        "live": 2,
        "72h": 0,
        "week": -4,
        "archive": -10,
    }[window]
    return max(56, min(98, base + modifier))


def priority_for_item(source: dict, item: dict, window: str) -> int:
    bonus = {
        "music": 8,
        "nightlife": 7,
        "food": 5,
        "neighborhood": 4,
        "civic": 2,
    }[source["category"]]
    freshness = {
        "live": 8,
        "72h": 4,
        "week": 0,
        "archive": -10,
    }[window]
    return max(40, source["base_priority"] + bonus + freshness)


def why_local(source: dict, item: dict, place_key: str, window: str) -> str:
    place_label = MAP_MARKERS[place_key]["label"]
    if source["family"] == "livewire":
        return f"Livewire keeps tonight's cultural field anchored around {place_label} before national headlines can crowd it out."
    if source["id"] == "up-all-night":
        return f"Nightlife curation is treated as a primary local signal because it changes where the evening actually happens around {place_label}."
    if source["id"] == "zen-orleans":
        return f"Hyperlocal writing shifts the feed toward neighborhood texture in {place_label}, not just event listings."
    if source["id"] == "jon-cleary":
        return f"A working musician's own dispatch adds scene-native context that broad local news would miss around {place_label}."
    if source["category"] == "food":
        return f"Food movement is part of the same local graph as venues, friends, and after-work routing in {place_label}."
    return f"This matters locally because it changes how a New Orleans day feels on the ground, with {place_label} taking priority over world-news abstraction."


def build_feed() -> list[dict]:
    parsers = {
        "rss": parse_rss_items,
        "atom": parse_atom_items,
        "wwoz": parse_wwoz_items,
    }
    items: list[dict] = []
    for source in SOURCE_CONFIG:
        for raw_item in parsers[source["parser"]](source):
            place_key = infer_place(raw_item, source)
            window = classify_window(raw_item["published"])
            normalized = {
                "id": f"{source['id']}-{slugify(raw_item['title'])}",
                "title": raw_item["title"],
                "url": raw_item["url"],
                "publishedAt": to_iso(raw_item["published"]),
                "summary": raw_item["summary"],
                "source": source["label"],
                "sourceId": source["id"],
                "sourceFamily": source["family"],
                "category": source["category"],
                "placeKey": place_key,
                "place": MAP_MARKERS[place_key]["label"],
                "window": window,
                "state": classify_state(window),
                "confidence": confidence_for_family(source["family"], window),
                "priority": priority_for_item(source, raw_item, window),
                "whyLocal": why_local(source, raw_item, place_key, window),
            }
            items.append(normalized)
    items.sort(key=lambda item: (-item["priority"], item["publishedAt"]), reverse=False)
    # Priority descending, then most recent first.
    items = sorted(items, key=lambda item: (-item["priority"], item["publishedAt"]), reverse=False)
    return items[:20]


def simplify_points(points: list[tuple[float, float]], tolerance: float = 0.0007) -> list[tuple[float, float]]:
    if len(points) <= 3:
        return points
    simplified = [points[0]]
    last_x, last_y = points[0]
    for x, y in points[1:]:
        if math.hypot(x - last_x, y - last_y) >= tolerance:
            simplified.append((x, y))
            last_x, last_y = x, y
    if simplified[-1] != points[-1]:
        simplified.append(points[-1])
    return simplified


def transform_point(lon: float, lat: float, bounds: tuple[float, float, float, float]) -> tuple[float, float]:
    minx, miny, maxx, maxy = bounds
    x = (lon - minx) / (maxx - minx) * MAP_WIDTH
    y = MAP_HEIGHT - ((lat - miny) / (maxy - miny) * MAP_HEIGHT)
    return round(x, 1), round(y, 1)


def build_map() -> dict:
    with tempfile.TemporaryDirectory() as temp_dir:
        workdir = Path(temp_dir)
        content = requests.get(MAP_URL, headers=HEADERS, timeout=60).content
        archive = zipfile.ZipFile(io.BytesIO(content))
        archive.extractall(workdir)
        reader = shapefile.Reader(str(next(workdir.glob("*.shp"))))
        fields = [field.name for field in reader.fields[1:]]
        lw_index = fields.index("LWFLAG")
        area_index = fields.index("ATOTAL")
        selected = []
        for shape_record in reader.iterShapeRecords():
            if shape_record.record[lw_index] != "L":
                continue
            selected.append((shape_record.record[area_index], shape_record.shape))
        selected.sort(key=lambda item: item[0], reverse=True)
        chosen = selected[:350]
        bounds = reader.bbox
        paths = []
        for _, shape in chosen:
            parts = list(shape.parts) + [len(shape.points)]
            for start, end in zip(parts, parts[1:]):
                segment = simplify_points(shape.points[start:end])
                if len(segment) < 3:
                    continue
                commands = []
                for index, (lon, lat) in enumerate(segment):
                    x, y = transform_point(lon, lat, bounds)
                    commands.append(("M" if index == 0 else "L") + f"{x} {y}")
                commands.append("Z")
                paths.append(" ".join(commands))
        markers = {}
        for key, marker in MAP_MARKERS.items():
            x, y = transform_point(marker["lon"], marker["lat"], bounds)
            markers[key] = {"label": marker["label"], "x": x, "y": y}
        reader.close()
        return {
            "viewBox": f"0 0 {MAP_WIDTH} {MAP_HEIGHT}",
            "paths": paths,
            "markers": markers,
            "sourceUrl": "https://catalog.data.gov/dataset/tiger-line-shapefile-2023-county-orleans-parish-la-topological-faces-polygons-with-all-geocodes",
        }


def write_module(atlas_map: dict, atlas_feed: list[dict]) -> None:
    culture_count = sum(1 for item in atlas_feed if item["category"] in {"music", "nightlife", "food", "neighborhood"})
    atlas_build = {
        "generatedAt": to_iso(NOW),
        "inputCount": len(atlas_feed),
        "publicationCount": len({item["source"] for item in atlas_feed}),
        "familyCount": len({item["sourceFamily"] for item in atlas_feed}),
        "cultureShare": round((culture_count / max(1, len(atlas_feed))) * 100),
        "mapSource": atlas_map["sourceUrl"],
    }
    module = (
        "// Generated by scripts/build_signal_atlas_assets.py\n"
        f"export const atlasBuild = {json.dumps(atlas_build, indent=2)};\n\n"
        f"export const atlasMap = {json.dumps(atlas_map, indent=2)};\n\n"
        f"export const atlasFeed = {json.dumps(atlas_feed, indent=2)};\n"
    )
    OUTPUT.write_text(module, encoding="utf-8")


def main() -> None:
    atlas_map = build_map()
    atlas_feed = build_feed()
    write_module(atlas_map, atlas_feed)
    print(f"Wrote {OUTPUT.name} with {len(atlas_feed)} feed items and {len(atlas_map['paths'])} map paths.")


if __name__ == "__main__":
    main()
