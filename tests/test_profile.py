"""Check the responsive README assets without a browser or network access."""
from pathlib import Path
import re
import unittest
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
README = (ROOT / "README.md").read_text(encoding="utf-8")


class ProfileTests(unittest.TestCase):
    def test_all_image_sources_exist(self):
        sources = re.findall(r'(?:src|srcset)="\./([^"]+)"', README)
        self.assertTrue(sources)
        for filename in sources:
            with self.subTest(filename=filename):
                ET.parse(ROOT / filename)

    def test_transcendence_alternatives(self):
        for name in ("hero", "flowguard", "release", "merge", "telecom", "stats", "stack", "footer"):
            for suffix in ("", "-mobile"):
                with self.subTest(name=name, suffix=suffix):
                    folder = "transcendence"
                    stem = f"assets/{folder}/{name}{suffix}"
                    images = []
                    for ending in (".svg", "-still.svg"):
                        self.assertIn(f'"./{stem}{ending}"', README)
                        images.append((ROOT / (stem + ending)).read_text(encoding="utf-8"))
                    moving, still = images
                    self.assertIn("prefers-reduced-motion", moving)
                    self.assertNotIn("animation:", still)
                    self.assertNotIn("<animate", still)
                    self.assertEqual(ET.fromstring(moving).get("viewBox"),
                                     ET.fromstring(still).get("viewBox"))
                    for svg in images:
                        self.assertNotRegex(svg, r'<script|<foreignObject|@import')
                        images_in_svg = ET.fromstring(svg).findall(".//{*}image")
                        self.assertFalse(images_in_svg)
                        self.assertIn("<title>", svg)

    def test_counter_totals(self):
        for suffix in ("", "-mobile"):
            root = ET.parse(ROOT / f"assets/transcendence/stats{suffix}.svg")
            groups = root.findall(".//{*}g[@class='ticks']")
            self.assertEqual([g[0].text for g in groups], ["225", "1,794", "134", "60"])
            for group in groups:
                values = [int(node.text.replace(",", "")) for node in group]
                self.assertEqual(values[-1], 0)
                self.assertEqual(values, sorted(values, reverse=True))
