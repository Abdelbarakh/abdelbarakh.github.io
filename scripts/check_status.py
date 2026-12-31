"""Check public endpoints once from a CI runner, never private endpoints."""
import datetime
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from time import perf_counter
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

BASE = "https://abdelbarakh.github.io/"
ENDPOINTS = [("ZellijCloudDR", "ZellijCloudDR/", "ZellijCloudDR"), ("ZellijFinOps", "ZellijFinOps/", "ZellijFinOps"), ("ZellijCloudSec", "ZellijCloudSec/", "ZellijCloudSec"), ("ZellijServerless", "ZellijServerless/", "ZellijServerless"), ("ZellijKube", "ZellijKube/", "ZellijKube"), ("ZellijCloud", "ZellijCloud/", "ZellijCloud"), ("ZellijNet", "ZellijNet/", "ZellijNet"), ("ZellijNOC", "ZellijNOC/", "ZellijNOC"), ("ZellijPacket", "ZellijPacket/", "ZellijPacket"), ("ZellijNetAuto", "ZellijNetAuto/", "ZellijNetAuto"), ("ZellijMesh", "ZellijMesh/", "ZellijMesh"), ("Zellij Studio", "", "Zellij Studio"), ("Studio Lab", "lab/", "Zellij Studio Lab"), ("RepoCity", "RepoCity/", "RepoCity"), ("ZellijProcess", "ZellijProcess/", "ZellijProcess"), ("ZellijGate", "zellijgate/app/", "ZellijGate"), ("ZellijKnowledge", "ZellijKnowledge/app/", "ZellijKnowledge"), ("ZellijMemory", "ZellijMemory/app/", "ZellijMemory"), ("ZellijGraph", "ZellijGraph/app/", "ZellijGraph"), ("ZellijMonitor", "ZellijMonitor/app/", "ZellijMonitor"), ("AbdOps Core (guide)", "AbdOps-Core/", "AbdOps Core"), ("ZellijDesk", "ZellijDesk/", "ZellijDesk"), ("ZellijOps", "ZellijOps/", "ZellijOps"), ("ZellijInfra", "ZellijInfra/", "ZellijInfra"), ("ZellijSecOps", "ZellijSecOps/", "ZellijSecOps"), ("ZellijDesk (overview)", "ZellijDesk/about/", "ZellijDesk")]

def check(entry):
    name, path, marker = entry
    url = BASE + path
    start = perf_counter()
    row = {"name": name, "url": url, "ok": False, "http": None}
    try:
        req = Request(url, headers={"User-Agent": "ZellijStudio-Availability/1.0", "Cache-Control": "no-cache"})
        with urlopen(req, timeout=15) as response:
            row["http"] = response.status
            prefix = response.read(65536).decode("utf-8", errors="replace")
            row["ok"] = response.status == 200 and response.geturl().startswith(BASE) and marker in prefix
    except HTTPError as exc:
        row["http"] = exc.code
    except (URLError, TimeoutError, OSError):
        pass
    row["ms"] = round((perf_counter() - start) * 1000)
    return row

def main():
    with ThreadPoolExecutor(max_workers=4) as pool:
        rows = list(pool.map(check, ENDPOINTS))
    result = {"checked_at": datetime.datetime.now(datetime.timezone.utc).isoformat(), "scope": "public-static-http-only", "services": rows}
    path = Path("_site/status/status.json")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    main()

