"""Copy the database and stored files to a backup folder: python -m mediqora.backup /path/to/backups

The copy is safe to take while the server runs. Records and uploads stay encrypted in it.
The storage key is deliberately NOT copied: keep it separately, because without it a backup cannot be read.
Restore by stopping the server, putting `mediqora.db` and `files/` back in the data folder, and starting it.
"""

import os
import shutil
import sqlite3
import sys
import time
from pathlib import Path


def backup(data: Path, destination: Path) -> Path:
    target = destination / time.strftime("mediqora-%Y%m%d-%H%M%S")
    target.mkdir(mode=0o700, parents=True)
    source = sqlite3.connect(data / "mediqora.db")
    copy = sqlite3.connect(target / "mediqora.db")
    with source, copy:
        source.backup(copy)  # consistent even while the server is writing
    source.close()
    copy.close()
    shutil.copytree(data / "files", target / "files")
    os.chmod(target / "mediqora.db", 0o600)
    return target


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("usage: python -m mediqora.backup DESTINATION_FOLDER")
    root = Path(os.environ.get("MEDIQORA_DATA", Path(__file__).parent.parent / "var"))
    print(f"Backup written to {backup(root, Path(sys.argv[1]))}")
