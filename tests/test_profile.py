"""Offline checks for the assets shown by the public profile."""
from pathlib import Path
import re
import sys
import unittest
from unittest.mock import patch
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
README = (ROOT / "README.md").read_text(encoding="utf-8")
sys.path.insert(0, str(ROOT / "scripts"))
import transcendence_stats as metrics


class ProfileTests(unittest.TestCase):
    def test_image_sources(self):
        sources = re.findall(r'(?:src|srcset)="([^"]+)"', README)
        self.assertTrue(sources)
        for filename in sources:
            with self.subTest(filename=filename):
                self.assertTrue(filename.startswith("./assets/"))
                path = ROOT / filename
                if path.suffix == ".webp":
                    data = path.read_bytes()
                    self.assertEqual(data[:4], b"RIFF")
                    self.assertEqual(data[8:12], b"WEBP")
                else:
                    svg = path.read_text(encoding="utf-8")
                    root = ET.fromstring(svg)
                    self.assertTrue(root.findtext("{*}title"))
                    self.assertNotRegex(svg, r"<script|<foreignObject|<image|@import")
                    self.assertTrue(all(link.startswith("#") for link in
                                        re.findall(r'href="([^"]+)"', svg)))
        for img in re.findall(r"<img[^>]+>", README):
            self.assertRegex(img, r'alt="[^"]+"')

    def test_responsive_pairs(self):
        for base, ext in [("suigetsu/cover", "webp"), ("suigetsu/account", "svg"),
                          ("suigetsu/offline", "svg"), ("suigetsu/merge", "svg"),
                          ("suigetsu/telecom", "svg")]:
            group = next(block for block in re.findall(r"<picture>.*?</picture>", README, re.S)
                         if f"./assets/{base}.{ext}" in block)
            self.assertIn(f'srcset="./assets/{base}-mobile.{ext}"', group)
            self.assertIn('media="(max-width: 740px)"', group)

    def test_public_pr_scope(self):
        snapshot = dict(user="zaidmoen", public_commits=1350, stars=210)
        with patch.object(metrics, "search_count", side_effect=[120, 90]) as count:
            self.assertEqual(metrics.collect(snapshot), (1350, 120, 90, 210))
            for call in count.call_args_list:
                self.assertIn("author:zaidmoen type:pr is:public", call.args[1])
            self.assertIn("is:merged", count.call_args.args[1])
        with patch.object(metrics, "search_count", side_effect=[12, 13]):
            with self.assertRaises(ValueError):
                metrics.collect(snapshot)

    def test_committed_strips_match_renderer(self):
        for mobile in (False, True):
            filename = "stats-mobile.svg" if mobile else "stats.svg"
            svg = (metrics.OUTPUT / filename).read_text(encoding="utf-8")
            root = ET.fromstring(svg)
            labels = [node.text for node in root.findall(".//{*}text")]
            numbers = [int(s.replace(",", "")) for s in labels[::2]]
            self.assertEqual(len(numbers), 4)
            self.assertEqual(svg, metrics.render(numbers, mobile))
            if not mobile:
                desktop = numbers
            else:
                self.assertEqual(numbers, desktop)

    def test_account_totals_match_readme(self):
        counts = re.search(r'([\d,]+) unique commits, ([\d,]+) pull requests, '
                           r'([\d,]+) merged PRs and ([\d,]+) stars received', README)
        self.assertIsNotNone(counts)
        values = [int(n.replace(",", "")) for n in counts.groups()]
        self.assertLessEqual(values[2], values[1])
        for suffix in ("", "-mobile"):
            path = ROOT / f"assets/suigetsu/account{suffix}.svg"
            self.assertEqual(path.read_text(encoding="utf-8"),
                             metrics.render(values, bool(suffix), account=True))

    def test_zero_and_large_counts(self):
        for mobile in (False, True):
            svg = metrics.render([12000, 0, 0, 42], mobile)
            self.assertIn("12,000", svg)
            ET.fromstring(svg)
