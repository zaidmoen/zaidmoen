"""Check the responsive README assets without a browser or network access."""
from pathlib import Path
import base64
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

    def test_signal_alternatives(self):
        for name in ("hero", "flowguard", "release", "merge", "telecom"):
            for suffix in ("", "-mobile"):
                with self.subTest(name=name, suffix=suffix):
                    folder = "signal" if name == "hero" else "kyoka"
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
                        self.assertEqual(len(images_in_svg), 1 if name == "hero" else 0)
                        for element in images_in_svg:
                            prefix, data = element.attrib["href"].split(",", 1)
                            self.assertEqual(prefix, "data:image/jpeg;base64")
                            self.assertEqual(base64.b64decode(data, validate=True),
                                             (ROOT / "assets/signal/neural.jpg").read_bytes())
