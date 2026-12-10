from argparse import Namespace
from contextlib import redirect_stdout
from copy import deepcopy
from io import StringIO
import json
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import call, patch
from urllib.error import URLError

import radar


SOURCE = f"{radar.RADAR}/tr_technology_radar_vol_36_pt.pdf"


def pdf_fixture(ring="Adote", quadrant="Técnicas"):
    index_pages = []
    for start in (0, 2):
        rows = [
            f"{radar.QUADRANTS[start]:<40}{radar.QUADRANTS[start + 1]}",
            f"{'Adote':<40}Adote",
            f"{f'{start + 1}. Item {start + 1}':<40}{start + 2}. Item {start + 2}",
            *(f"{title:<40}{title}" for title in radar.RINGS[1:]),
        ]
        index_pages.append("\n".join(rows))
    articles = [
        f"{quadrant if number == 1 else title}\n{number}. Item {number}\n"
        f"{ring if number == 1 else 'Adote'}\n{'Descrição longa do artigo. ' * 3}"
        for number, title in enumerate(radar.QUADRANTS, 1)
    ]
    cover = "Volume 36\nAbril 2027"
    return "\f".join([cover, *articles]), "\f".join([cover, *index_pages])


def html_fixture(slug, number, name, ring="Adopt", volume=36):
    return (f'<a data-event-label="Technology Radar Vol {volume}">Radar</a>'
            f'<input class="blip-link" data-radar-id="{number}" data-display-name="{name}" '
            f'data-quadrant="{slug}" data-ring="{ring}">').encode()


class PDFTests(unittest.TestCase):
    def test_pdf_keeps_names_and_classifies_by_index_and_articles(self):
        path = Path("radar.pdf")
        with patch.object(radar.subprocess, "check_output", side_effect=pdf_fixture()) as extract:
            edition = radar.parse_pdf(path, SOURCE)
        command = ["pdftotext", "-enc", "UTF-8", "-eol", "unix"]
        options = {"text": True, "encoding": "utf-8", "timeout": 60}
        self.assertEqual(extract.call_args_list, [
            call([*command, str(path), "-"], **options),
            call([*command, "-layout", "-l", "1", str(path), "-"], **options),
        ])
        self.assertEqual(edition["volume"], 36)
        self.assertEqual([item["quadrant"] for item in edition["items"]], list(radar.QUADRANTS))
        self.assertEqual(edition["items"][0]["url"], SOURCE + "#page=2")

    def test_pdf_accepts_english_article_headers_found_in_volume_34(self):
        articles, index = pdf_fixture()
        for original, translated in zip(radar.QUADRANTS[1:], ("Platforms", "Tools", "Languages and Frameworks")):
            articles = articles.replace(f"\f{original}\n", f"\f{translated}\n")
        with patch.object(radar, "pdf_text", side_effect=[articles, index]):
            edition = radar.parse_pdf(Path("radar.pdf"), SOURCE)
        self.assertEqual([item["quadrant"] for item in edition["items"]], list(radar.QUADRANTS))

    def test_pdf_rejects_incorrect_ring_or_quadrant_even_when_ids_match(self):
        for field in ({"ring": "Cautela"}, {"quadrant": "Plataformas"}):
            with self.subTest(field=field), patch.object(radar, "pdf_text", side_effect=pdf_fixture(**field)):
                with self.assertRaisesRegex(radar.ParseError, "Item 1 .* diverge no PDF"):
                    radar.parse_pdf(Path("radar.pdf"), SOURCE)


class SourcesTests(unittest.TestCase):
    def test_discovery_keeps_results_if_archive_fails(self):
        with patch.object(radar, "fetch", side_effect=[
            b'<a href="/content/dam/thoughtworks/tr_technology_radar_vol_36_pt.pdf">PDF</a>',
            URLError("offline"),
        ]), redirect_stdout(StringIO()) as output:
            sources = radar.discover()
        self.assertEqual(list(sources), [36])
        self.assertIn("Falha ao consultar", output.getvalue())

    def test_checks_available_html_and_warns_if_other_quadrants_are_unavailable(self):
        with patch.object(radar, "pdf_text", side_effect=pdf_fixture()):
            edition = radar.parse_pdf(Path("radar.pdf"), SOURCE)
        responses = [
            html_fixture("techniques", 1, "Item 1"),
            URLError("offline"),
            html_fixture("tools", 3, "Item 3", volume=35),
            html_fixture("languages-and-frameworks", 4, "Item 4"),
        ]
        with patch.object(radar, "fetch", side_effect=responses), redirect_stdout(StringIO()) as output:
            radar.check_html(edition)
        self.assertIn("HTML oficial indisponível", output.getvalue())
        self.assertIn("2/4 quadrantes", output.getvalue())

    def test_same_volume_html_conflicts_block_even_with_unavailable_quadrants(self):
        with patch.object(radar, "pdf_text", side_effect=pdf_fixture()):
            edition = radar.parse_pdf(Path("radar.pdf"), SOURCE)
        for html in (
            html_fixture("techniques", 1, "Item 1", ring="Caution"),
            html_fixture("techniques", 1, "Outro título"),
            html_fixture("platforms", 1, "Item 1"),
            html_fixture("techniques", 10, "Item desconhecido"),
        ):
            with self.subTest(html=html), redirect_stdout(StringIO()):
                with patch.object(radar, "fetch", side_effect=[html, *[URLError("offline")] * 3]):
                    with self.assertRaisesRegex(radar.ParseError, "PDF e HTML oficial divergem"):
                        radar.check_html(edition)


class HistoryTests(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        (self.root / "data").mkdir()
        for volume in (34, 35):
            name = f"volume-{volume}.json"
            shutil.copy2(radar.ROOT / "data" / name, self.root / "data" / name)
        (self.root / "web").mkdir()
        root = patch.object(radar, "ROOT", self.root)
        root.start()
        self.addCleanup(root.stop)
        self.catalog = self.root / "web" / "radar.json"
        self.args = Namespace(pdf=None, rebuild=False, offline=False, source=None)

    def run_update(self):
        with redirect_stdout(StringIO()):
            radar.update(self.args)

    def test_rebuild_restores_history_on_a_clean_checkout_without_network(self):
        self.args.rebuild = True
        with patch.object(radar, "fetch", side_effect=AssertionError("Unexpected network call")):
            self.run_update()
            rebuilt = self.catalog.read_bytes()
            self.run_update()
        self.assertEqual(self.catalog.read_bytes(), rebuilt)
        catalog = json.loads(rebuilt)
        self.assertEqual([(item["volume"], len(item["items"])) for item in catalog["editions"]],
                         [(34, 118), (35, 117)])
        self.assertTrue(catalog["reports"]["35"]["comparable"])
        self.assertEqual(len(catalog["reports"]["35"]["events"]), 212)
        self.assertFalse((self.root / "radar.sqlite3").exists())

    def test_import_recovers_all_discovered_gaps_and_keeps_versioned_history(self):
        sources = {volume: SOURCE.replace("36", str(volume)) for volume in (33, 35, 36, 37, 38)}
        template = radar.load_editions()[35]

        def parse(_path, source):
            volume = radar.volume_from_url(source)
            edition = deepcopy(template)
            edition.update(volume=volume, source=source)
            for item in edition["items"]:
                item["url"] = source + "#" + item["url"].split("#")[1]
            return edition

        with patch.object(radar, "discover", return_value=sources), patch.object(radar, "fetch", return_value=b"pdf"):
            with patch.object(radar, "parse_pdf", side_effect=parse), patch.object(radar, "check_html"):
                self.run_update()
        catalog = json.loads(self.catalog.read_bytes())
        self.assertEqual([item["volume"] for item in catalog["editions"]], [34, 35, 36, 37, 38])
        self.assertTrue(catalog["reports"]["38"]["comparable"])
        self.assertTrue((self.root / "data" / "volume-36.json").is_file())

    def test_source_conflict_preserves_public_artifacts_and_history(self):
        self.args.rebuild = True
        self.run_update()
        self.args.rebuild = False
        before = self.catalog.read_bytes()
        with patch.object(radar, "discover", return_value={36: SOURCE}), redirect_stdout(StringIO()):
            with patch.object(radar, "pdf_text", side_effect=pdf_fixture()):
                responses = [b"pdf", html_fixture("techniques", 1, "Outro título"), *[URLError("offline")] * 3]
                with patch.object(radar, "fetch", side_effect=responses):
                    with self.assertRaises(radar.ParseError):
                        radar.update(self.args)
        self.assertEqual(self.catalog.read_bytes(), before)
        self.assertFalse((self.root / "data" / "volume-36.json").exists())

    def test_new_pdf_is_published_with_warnings_when_html_is_unavailable(self):
        responses = [b"pdf", *[URLError("offline")] * 4]
        with patch.object(radar, "discover", return_value={36: SOURCE}):
            with patch.object(radar, "pdf_text", side_effect=pdf_fixture()):
                with patch.object(radar, "fetch", side_effect=responses), redirect_stdout(StringIO()) as output:
                    radar.update(self.args)
        catalog = json.loads(self.catalog.read_bytes())
        self.assertEqual([edition["volume"] for edition in catalog["editions"]], [34, 35, 36])
        self.assertTrue(catalog["reports"]["36"]["comparable"])
        self.assertIn("HTML oficial indisponível", output.getvalue())

    def test_ai_summary_is_optional_and_reused_for_identical_events(self):
        with patch.dict(radar.os.environ, {"RADAR_AI_URL": "https://example.com", "RADAR_AI_MODEL": "configured"}):
            with patch.object(radar, "collect_editions", return_value={}):
                with patch.object(radar, "summarize", return_value="Resumo") as summarize:
                    self.run_update()
                    self.run_update()
        summarize.assert_called_once()
        self.assertEqual(json.loads(self.catalog.read_bytes())["reports"]["35"]["summary"], "Resumo")
