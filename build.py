"""Build the self-contained GitHub Pages app and an optional offline archive."""
import argparse
import base64
import json
from pathlib import Path
import re
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
OUTPUT = ROOT / "index.html"


def read(path):
    return (SRC / path).read_text(encoding="utf-8")


def icon_script():
    # The index in this array is persisted in old project files. Append only.
    names = json.loads(read("icons/order.json"))
    if len(names) != len(set(names)):
        raise ValueError("Duplicate icon name")
    data = []
    for name in names:
        svg = (SRC / "icons" / (name + ".svg")).read_bytes()
        uri = "data:image/svg+xml;base64," + base64.b64encode(svg).decode("ascii")
        data.append([name, uri])
    return "const artData=" + json.dumps(data, ensure_ascii=False) + "\n"


def render():
    order = json.loads(read("order.json"))
    def bundle(folder, extension):
        parts = []
        for name in order[folder]:
            if folder == "js" and name == "icons":
                parts.append(icon_script())
            else:
                parts.append(read(f"{folder}/{name}.{extension}").rstrip("\n") + "\n")
        return "".join(parts)

    css = bundle("styles", "css")
    body = bundle("views", "html")
    script = bundle("js", "js")
    notice = read("icons/NOTICE.txt")
    version = re.search(r"<title>导视工坊 (V[\d.]+)</title>", read("head.html"))[1]
    if re.findall(r"version:'(V[\d.]+)'", read("js/releases.js"))[-1] != version:
        raise ValueError("Title and latest release differ")
    html = (read("head.html") + "<style>\n" + css + "</style>\n" + body
            + "<!-- " + notice + "-->\n<script>\n" + script + "</script></html>\n")
    return version, html.encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true", help="Check the committed build")
    mode.add_argument("--release", action="store_true", help="Also package offline files")
    args = parser.parse_args()
    version, content = render()
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_bytes() != content:
            raise SystemExit("index.html is stale. Run python3 build.py")
    else:
        OUTPUT.write_bytes(content)
    print(version, OUTPUT.name, len(content), "bytes")
    if args.release:
        folder = ROOT / "dist"
        folder.mkdir(exist_ok=True)
        target = folder / f"JR-GK-Signmaker-{version}.zip"
        with ZipFile(target, "w", ZIP_DEFLATED) as archive:
            archive.writestr("导视工坊.html", content)
            for name in ("自由排版.html", "README.md"):
                archive.write(ROOT / name, name)
        print(target)


if __name__ == "__main__":
    main()
